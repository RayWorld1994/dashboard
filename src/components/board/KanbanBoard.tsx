import { useState, useMemo, useCallback } from "react";
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import type { Task, TaskStatus } from "../../types";
import { COLUMNS } from "./KanbanColumn";
import KanbanColumn from "./KanbanColumn";
import KanbanCard from "./KanbanCard";
import BoardFilters, { type BoardFilterState } from "./BoardFilters";
import type { Profile } from "../../types";

interface KanbanBoardProps {
  tasks: Task[];
  users: Profile[];
  onStatusChange: (taskId: number, newStatus: TaskStatus) => Promise<void>;
  onTaskClick: (task: Task) => void;
  updateError: string | null;
}

export default function KanbanBoard({
  tasks,
  users,
  onStatusChange,
  onTaskClick,
  updateError,
}: KanbanBoardProps) {
  const [filters, setFilters] = useState<BoardFilterState>({
    search: "",
    assigneeId: null,
    priority: "",
  });

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // PointerSensor with a small activation distance to distinguish click from drag.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase()))
        return false;
      if (filters.assigneeId && t.assignee.id !== filters.assigneeId) return false;
      if (filters.priority && t.priority !== filters.priority) return false;
      return true;
    });
  }, [tasks, filters]);

  const tasksByStatus = useMemo(() => {
    const map = new Map<TaskStatus, Task[]>();
    COLUMNS.forEach((c) => map.set(c.id, []));
    filteredTasks.forEach((t) => {
      const col = map.get(t.status as TaskStatus);
      if (col) col.push(t);
    });
    return map;
  }, [filteredTasks]);

  const handleDragStart = useCallback(
    ({ active }: { active: { id: number | string } }) => {
      const t = tasks.find((t) => t.id === Number(active.id));
      if (t) setActiveTask(t);
    },
    [tasks]
  );

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      setActiveTask(null);
      if (!over) return;

      const taskId = Number(active.id);
      const newStatus = String(over.id) as TaskStatus;
      const task = tasks.find((t) => t.id === taskId);

      if (task && task.status !== newStatus) {
        onStatusChange(taskId, newStatus);
      }
    },
    [tasks, onStatusChange]
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4">
      {/* Filters */}
      <BoardFilters filters={filters} users={users} onChange={setFilters} />

      {/* Drag-drop error */}
      {updateError && (
        <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800 px-4 py-2 rounded-lg">
          {updateError}
        </div>
      )}

      {/* Board — fills remaining height, scrolls horizontally */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Grid distributes columns across full width; min 200px per column before scrolling */}
        <div
          className="flex-1 min-h-0 overflow-x-auto overflow-y-hidden pb-2"
          style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(200px, 1fr))", gap: "1rem" }}
        >
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              tasks={tasksByStatus.get(col.id) ?? []}
              onTaskClick={onTaskClick}
            />
          ))}
        </div>

        {/* Ghost card while dragging */}
        <DragOverlay>
          {activeTask ? (
            <div className="rotate-2 scale-105">
              <KanbanCard task={activeTask} onClick={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
