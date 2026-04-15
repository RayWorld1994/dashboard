import type { TaskHistoryEntry } from "../../types";

const actionLabels: Record<string, string> = {
  task_created: "Task created",
  status_changed: "Status changed",
  priority_changed: "Priority changed",
  description_updated: "Description updated",
  assignee_changed: "Assignee changed",
  comment_added: "Comment added",
};

const actionColors: Record<string, string> = {
  task_created: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  status_changed: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  priority_changed: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  description_updated: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  assignee_changed: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  comment_added: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

interface Props {
  entries: TaskHistoryEntry[];
  loading?: boolean;
}

export default function TaskHistoryList({ entries, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800 rounded-lg" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
        No activity yet.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <div key={entry.id} className="flex gap-3 text-sm">
          {/* Actor avatar */}
          {entry.user?.avatarUrl ? (
            <img
              src={entry.user.avatarUrl}
              alt={entry.actorName}
              className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[10px] font-semibold text-gray-500 dark:text-gray-400 shrink-0 mt-0.5">
              {entry.actorName.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-gray-800 dark:text-gray-200 text-xs">
                {entry.actorName}
              </span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${actionColors[entry.action] ?? "bg-gray-100 text-gray-600"}`}
              >
                {actionLabels[entry.action] ?? entry.action}
              </span>
            </div>
            {(entry.oldValue !== null || entry.newValue !== null) && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                {entry.oldValue && (
                  <span className="line-through mr-1">{entry.oldValue}</span>
                )}
                {entry.newValue && <span className="text-gray-700 dark:text-gray-300">{entry.newValue}</span>}
              </p>
            )}
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
              {new Date(entry.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
