import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color: "violet" | "blue" | "green" | "amber";
  trend?: string;
}

// Color maps let us drive Tailwind classes from a prop.
// We write the full class names out (not template-string them) because Tailwind
// scans source files for class names at build time — partial names get missed.
const colorMap = {
  violet: {
    bg: "bg-violet-50 dark:bg-violet-900/20",
    icon: "bg-violet-600",
    text: "text-violet-600 dark:text-violet-400",
  },
  blue: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    icon: "bg-blue-600",
    text: "text-blue-600 dark:text-blue-400",
  },
  green: {
    bg: "bg-green-50 dark:bg-green-900/20",
    icon: "bg-green-600",
    text: "text-green-600 dark:text-green-400",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    icon: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
  },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  color,
  trend,
}: StatCardProps) {
  const c = colorMap[color];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-start justify-between shadow-sm">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        {trend && (
          <p className={`text-xs mt-1 ${c.text}`}>{trend}</p>
        )}
      </div>
      <div className={`${c.bg} p-3 rounded-xl`}>
        <div className={`${c.icon} p-2 rounded-lg`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </div>
  );
}
