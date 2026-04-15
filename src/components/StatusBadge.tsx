const variants: Record<string, string> = {
  // Project status
  active:      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  completed:   "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  pending:     "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  // Task status
  todo:        "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
  in_progress: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  review:      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  blocked:     "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  done:        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  // Priority
  low:         "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
  medium:      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  high:        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  urgent:      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

const labels: Record<string, string> = {
  in_progress: "In Progress",
};

interface StatusBadgeProps {
  value: string;
  type?: "status" | "priority";
}

export default function StatusBadge({ value }: StatusBadgeProps) {
  const cls = variants[value] ?? "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
  const label = labels[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
