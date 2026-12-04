import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";

export default function ProjectsBrowser({ projects }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((project) => project.category)))],
    [projects]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      const inCategory = category === "All" || project.category === category;
      if (!inCategory) return false;
      if (!needle) return true;
      const haystack = [
        project.name,
        project.category,
        project.description,
        ...(project.technologies ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [projects, query, category]);

  const reset = () => {
    setQuery("");
    setCategory("All");
  };

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="relative">
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/60"
            aria-hidden="true"
          />
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, technology or category"
            className="w-full rounded-full border border-line bg-obsidian py-3 pl-10 pr-10 text-sm text-ink placeholder:text-ink-soft/50 transition-colors focus:border-amber/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:text-gold"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <p aria-live="polite" className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/70 md:text-right">
          {filtered.length} of {projects.length} projects
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {categories.map((item) => {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={active}
              className={`inline-flex min-h-[36px] items-center rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-300 ${
                active
                  ? "border-amber bg-amber text-obsidian"
                  : "border-line text-ink-soft hover:border-amber/50 hover:text-gold"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-line bg-surface/30 p-10 text-center">
          <p className="font-display text-lg font-semibold text-ink">No projects match that yet.</p>
          <p className="mx-auto mt-2 max-w-[42ch] text-sm leading-relaxed text-ink-soft">
            Try a different technology, or clear the filters to see everything.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full border border-amber/40 bg-amber/[0.06] px-5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold transition-colors hover:bg-amber hover:text-obsidian"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project, index) => (
            <Reveal key={project.slug} delay={(index % 3) * 60} className="h-full">
              <ProjectCard project={project} index={index + 1} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}