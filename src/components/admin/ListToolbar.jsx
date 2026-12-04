import { Search, SlidersHorizontal } from "lucide-react";

const selectClass =
    "h-auto rounded-lg border border-line bg-obsidian px-3 py-2 text-xs text-ink focus-visible:border-amber/60 focus-visible:outline-none";

export default function ListToolbar({
    query,
    onQueryChange,
    status,
    onStatusChange,
    count,
    noun,
    placeholder = "Search by title, slug or category",
}) {
    return (
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface/30 p-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
                <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft/60"
                    aria-hidden="true"
                />
                <input
                    type="search"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                    placeholder={placeholder}
                    aria-label={placeholder}
                    className="h-auto w-full rounded-lg border border-line bg-obsidian py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-soft/40 focus-visible:border-amber/60 focus-visible:outline-none"
                />
            </div>

            <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-ink-soft/60" aria-hidden="true" />
                <label htmlFor="list-status-filter" className="sr-only">
                    Filter by publication status
                </label>
                <select
                    id="list-status-filter"
                    value={status}
                    onChange={(event) => onStatusChange(event.target.value)}
                    className={selectClass}
                >
                    <option value="all">All statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                </select>
                <span className="whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-soft/60">
                    {count} {noun}
                </span>
            </div>
        </div>
    );
}