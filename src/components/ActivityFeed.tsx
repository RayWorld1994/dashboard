import type { ActivityEntry } from "../features/dashboardSlice";

interface Props {
  items: ActivityEntry[];
}

// Converts an ISO date string to a human-readable "X minutes ago" string.
function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Action badge colors
const actionColor: Record<string, string> = {
  created: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  updated: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  archived: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  assigned: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  "commented on": "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
};

export default function ActivityFeed({ items }: Props) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center">
        No recent activity.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {items.slice(0, 12).map((entry) => (
        <li
          key={entry.id}
          className="flex items-start gap-3"
        >
          {/* Avatar with initials */}
          <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {entry.user.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-800 dark:text-gray-200">
              <span className="font-medium">{entry.user.name}</span>{" "}
              <span
                className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium ${
                  actionColor[entry.action] ?? actionColor.updated
                }`}
              >
                {entry.action}
              </span>{" "}
              <span className="text-gray-500 dark:text-gray-400">
                a {entry.entityType}
              </span>
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {timeAgo(entry.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
