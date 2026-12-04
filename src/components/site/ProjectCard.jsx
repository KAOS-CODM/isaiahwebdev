import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function ProjectCard({ project, index }) {
    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface/40 transition-colors duration-500 hover:border-amber/35">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-obsidian">
                {project.image ? (
                    <Image
                        src={project.image}
                        alt={project.alt ?? project.name}
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
                    />
                ) : (
                    <div className="grid h-full place-items-center">
                        <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-soft/30">
                            {project.name}
                        </span>
                    </div>
                )}
                <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent"
                    aria-hidden="true"
                />
                <span className="absolute left-4 top-4 rounded-full border border-line bg-obsidian/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-soft backdrop-blur-sm">
                    {String(index).padStart(2, "0")}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5 md:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/90">
                    {project.category}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                    <Link
                        to="/projects/$slug"
                        params={{ slug: project.slug }}
                        className="transition-colors duration-300 hover:text-gold"
                    >
                        {project.name}
                    </Link>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{project.description}</p>

                <ul className="mt-5 flex flex-wrap gap-1.5">
                    {(project.technologies ?? []).map((technology) => (
                        <li
                            key={technology}
                            className="rounded-[3px] border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft"
                        >
                            {technology}
                        </li>
                    ))}
                </ul>

                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line pt-3">
                    <Link
                        to="/projects/$slug"
                        params={{ slug: project.slug }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-gold transition-colors hover:text-amber"
                    >
                        Case study
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    {project.site && (
                        <a
                            href={project.site}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
                        >
                            Live site
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    )}
                    {project.github && (
                        <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-ink"
                        >
                            Source
                            <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}