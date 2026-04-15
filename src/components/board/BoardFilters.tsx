import { Search, X } from "lucide-react";
import type { Profile } from "../../types";

export interface BoardFilterState {
  search: string;
  assigneeId: number | null;
  priority: string;
}

interface BoardFiltersProps {
  filters: BoardFilterState;
  users: Profile[];
  onChange: (f: BoardFilterState) => void;
}

export default function BoardFilters({ filters, users, onChange }: BoardFiltersProps) {
  function set(partial: Partial<BoardFilterState>) {
    onChange({ ...filters, ...partial });
  }

  const hasActive =
    filters.search !== "" || filters.assigneeId !== null || filters.priority !== "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Text search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => set({ search: e.target.value })}
          placeholder="Search tasks…"
          className="pl-8 pr-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 w-44"
        />
      </div>

      {/* Assignee filter */}
      <select
        value={filters.assigneeId ?? ""}
        onChange={(e) =>
          set({ assigneeId: e.target.value ? Number(e.target.value) : null })
        }
        className="py-1.5 px-3 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
      >
        <option value="">All members</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>

      {/* Priority filter */}
      <select
        value={filters.priority}
        onChange={(e) => set({ priority: e.target.value })}
        className="py-1.5 px-3 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
      >
        <option value="">All priorities</option>
        <option value="urgent">Urgent</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      {/* Clear filters button */}
      {hasActive && (
        <button
          onClick={() => onChange({ search: "", assigneeId: null, priority: "" })}
          className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors"
        >
          <X size={13} />
          Clear
        </button>
      )}
    </div>
  );
}
