import { Plus } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: string;
  onAction?: () => void;
}

export default function PageHeader({
  title,
  description,
  action,
  onAction,
}: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
        {description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
        )}
      </div>
      {action && onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          {action}
        </button>
      )}
    </div>
  );
}
