import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { MessageSquare, Calendar, AlertCircle } from "lucide-react";
import type { Task } from "../../types";

const priorityStyles: Record<string, string> = {
  low: "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  urgent: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

const priorityDot: Record<string, string> = {
  low: "bg-gray-400",
  medium: "bg-amber-500",
  high: "bg-red-500",
  urgent: "bg-purple-600",
};

function isOverdue(dueDate: string | null) {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date();
}

interface KanbanCardProps {
  task: Task;
  onClick: (task: Task) => void;
}

export default function KanbanCard({ task, onClick }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    cursor: isDragging ? "grabbing" : "grab",
  };

  const overdue = isOverdue(task.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      // Stop drag listeners from firing on click — handled separately
      onClick={(e) => {
        // Only trigger click if it wasn't a drag
        if (!isDragging) {
          e.stopPropagation();
          onClick(task);
        }
      }}
      className="
        group bg-white dark:bg-gray-800 rounded-xl p-3.5
        border border-gray-200 dark:border-gray-700
        shadow-sm hover:shadow-md hover:border-violet-300 dark:hover:border-violet-600
        transition-all select-none
      "
    >
      {/* Priority dot + label */}
      <div className="flex items-center justify-between mb-2">
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${priorityStyles[task.priority]}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${priorityDot[task.priority]}`} />
          {task.priority}
        </span>

        {task._count && task._count.comments > 0 && (
          <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
            <MessageSquare size={12} />
            {task._count.comments}
          </span>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-medium text-gray-900 dark:text-white leading-snug line-clamp-2 mb-3">
        {task.title}
      </p>

      {/* Footer: assignee + due date */}
      <div className="flex items-center justify-between">
        {/* Assignee avatar */}
        <div className="flex items-center gap-1.5">
          {task.assignee.avatarUrl ? (
            <img
              src={task.assignee.avatarUrl}
              alt={task.assignee.name}
              className="w-6 h-6 rounded-full object-cover"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center text-white text-[10px] font-semibold">
              {task.assignee.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[80px]">
            {task.assignee.name.split(" ")[0]}
          </span>
        </div>

        {/* Due date */}
        {task.dueDate && (
          <span
            className={`flex items-center gap-1 text-xs ${
              overdue
                ? "text-red-600 dark:text-red-400"
                : "text-gray-400 dark:text-gray-500"
            }`}
          >
            {overdue && <AlertCircle size={11} />}
            <Calendar size={11} />
            {new Date(task.dueDate).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
      </div>
    </div>
  );
}
