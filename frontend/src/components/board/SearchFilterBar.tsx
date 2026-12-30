import { Filter, Search, X } from "lucide-react";
import type { BoardList } from "../../types";

type SearchFilterBarProps = {
  searchQuery: string;
  selectedListId: string;
  lists: BoardList[];
  isFilterActive: boolean;
  onSearchChange: (value: string) => void;
  onListChange: (value: string) => void;
  onClear: () => void;
};

export function SearchFilterBar({
  searchQuery,
  selectedListId,
  lists,
  isFilterActive,
  onSearchChange,
  onListChange,
  onClear,
}: SearchFilterBarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1 sm:w-60 sm:flex-initial">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search cards..."
          aria-label="Search cards by title or description"
          className="min-h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
        />
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:flex-initial">
          <Filter
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <select
            value={selectedListId}
            onChange={(event) => onListChange(event.target.value)}
            aria-label="Filter cards by list"
            className="min-h-10 w-full appearance-none rounded-xl border border-slate-300 bg-white pl-9 pr-8 text-sm font-medium text-slate-700 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:w-auto"
          >
            <option value="all">All lists</option>
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.title}
              </option>
            ))}
          </select>
        </div>

        {isFilterActive ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
