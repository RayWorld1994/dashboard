import { useDroppable } from "@dnd-kit/core";
import type { Task, TaskStatus } from "../../types";
import KanbanCard from "./KanbanCard";

interface ColumnConfig {
  id: TaskStatus;
  label: string;
  color: string;   // dot color class
  border: string;  // top-border accent class
}

export const COLUMNS: ColumnConfig[] = [
  { id: "todo",        label: "To Do",       color: "bg-gray-400",    border: "border-gray-300 dark:border-gray-600" },
  { id: "in_progress", label: "In Progress", color: "bg-violet-500",  border: "border-violet-400" },
  { id: "review",      label: "Review",      color: "bg-amber-500",   border: "border-amber-400" },
  { id: "blocked",     label: "Blocked",     color: "bg-red-500",     border: "border-red-400" },
  { id: "done",        label: "Done",        color: "bg-green-500",   border: "border-green-400" },
];

interface KanbanColumnProps {
  column: ColumnConfig;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export default function KanbanColumn({ column, tasks, onTaskClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3 px-1 flex-shrink-0">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${column.color}`} />
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {column.label}
        </span>
        <span className="ml-auto text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {/* Drop zone — fills remaining height, scrolls vertically when cards overflow */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 min-h-0 overflow-y-auto rounded-xl p-2
          border-2 transition-colors
          ${
            isOver
              ? "border-violet-400 bg-violet-50/50 dark:bg-violet-900/10"
              : `border-dashed ${column.border} bg-gray-50/50 dark:bg-gray-800/30`
          }
        `}
      >
        {tasks.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-xs text-gray-400 dark:text-gray-600">
            No tasks
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <KanbanCard key={task.id} task={task} onClick={onTaskClick} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
