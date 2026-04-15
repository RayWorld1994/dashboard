import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { boardApi } from "../services/board";
import { tasksApi } from "../services/tasks";
import { usersApi } from "../services/users";
import type { Task, TaskStatus, Profile, BoardData } from "../types";
import KanbanBoard from "../components/board/KanbanBoard";
import TaskDetailPanel from "../components/task/TaskDetailPanel";

export default function BoardPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [board, setBoard] = useState<BoardData | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const [boardData, allUsers] = await Promise.all([
        boardApi.getBoard(Number(projectId)),
        usersApi.getAll(),
      ]);
      setBoard(boardData);
      setTasks(boardData.tasks);
      setUsers(allUsers);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load board.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  // Optimistic status update with rollback on failure.
  const handleStatusChange = useCallback(
    async (taskId: number, newStatus: TaskStatus) => {
      setUpdateError(null);

      // Optimistically update the local state.
      const previous = tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      );
      setTasks(previous);
      if (selectedTask?.id === taskId) {
        setSelectedTask((prev) => (prev ? { ...prev, status: newStatus } : prev));
      }

      try {
        await tasksApi.update(taskId, { status: newStatus });
      } catch (err: unknown) {
        // Rollback.
        setTasks(tasks);
        setSelectedTask((prev) => {
          if (!prev || prev.id !== taskId) return prev;
          const orig = tasks.find((t) => t.id === taskId);
          return orig ? { ...prev, status: orig.status } : prev;
        });
        setUpdateError(
          err instanceof Error ? err.message : "Failed to update task status. Change reverted."
        );
      }
    },
    [tasks, selectedTask]
  );

  // After editing in the panel, merge the update into local state.
  const handleTaskUpdate = useCallback((updated: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedTask(updated);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        Loading board…
      </div>
    );
  }

  if (error || !board) {
    return (
      <div className="flex flex-col items-center gap-4 h-64 justify-center text-center">
        <p className="text-red-500">{error ?? "Project not found."}</p>
        <Link
          to="/projects"
          className="text-sm text-violet-600 hover:underline flex items-center gap-1"
        >
          <ArrowLeft size={14} /> Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center gap-4 flex-wrap">
        <Link
          to="/projects"
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
        >
          <ArrowLeft size={15} />
          Projects
        </Link>

        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">
            {board.project.name}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {tasks.length} tasks ·{" "}
            <span className="capitalize">{board.project.status}</span>
          </p>
        </div>

        <button
          onClick={load}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          title="Refresh board"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Kanban board */}
      <KanbanBoard
        tasks={tasks}
        users={users}
        onStatusChange={handleStatusChange}
        onTaskClick={setSelectedTask}
        updateError={updateError}
      />

      {/* Task detail side panel */}
      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          users={users}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdate}
        />
      )}
    </div>
  );
}
