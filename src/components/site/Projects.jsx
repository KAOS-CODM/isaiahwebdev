import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { profile } from "@/data/portfolio";
import DataUnavailable from "./DataUnavailable";
import FeaturedProject from "./FeaturedProject";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";

/** Home page work section: the featured case study plus the next two. */
export default function Projects({ projects = [], error = null, onRetry }) {
    const featured = projects.find((project) => project.featured) ?? projects[0] ?? null;
    const rest = projects.filter((project) => project !== featured).slice(0, 2);

    return (
        <section
            aria-labelledby="work-title"
            className="relative border-t border-line py-[clamp(4.5rem,10vh,8rem)]"
        >
            <div className="container-x">
                <div className="grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:items-end">
                    <div>
                        <SectionLabel index="03">Selected work</SectionLabel>
                        <h2
                            id="work-title"
                            className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink"
                        >
                            Projects, shown as they are.
                        </h2>
                    </div>
                    <p className="max-w-[46ch] text-sm leading-relaxed text-ink-soft md:justify-self-end md:pb-2">
                        Each one started with a problem worth solving. What follows is what it does, the
                        technologies behind it, and the links to see it running.
                    </p>
                </div>

                {error ? (
                    <DataUnavailable
                        className="mt-12"
                        title="Selected work isn’t loading right now."
                        description="The portfolio content service didn’t respond, so no projects are shown rather than showing stand-in ones. Try again in a moment."
                        onRetry={onRetry}
                    />
                ) : !featured ? (
                    <p className="mt-12 rounded-xl border border-dashed border-line bg-surface/30 p-8 text-center text-sm text-ink-soft">
                        No projects are published yet.
                    </p>
                ) : (
                    <>
                        <div className="mt-12">
                            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-soft/70">
                                Featured
                            </p>
                            <FeaturedProject project={featured} />
                        </div>

                        {rest.length > 0 && (
                            <div className="mt-6 grid gap-5 md:grid-cols-2">
                                {rest.map((project, index) => (
                                    <Reveal key={project.slug} delay={index * 60} className="h-full">
                                        <ProjectCard project={project} index={index + 2} />
                                    </Reveal>
                                ))}
                            </div>
                        )}
                    </>
                )}

                <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        to="/projects"
                        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                    >
                        All projects
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                    <a
                        href={profile.github}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                    >
                        More work on GitHub
                        <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </a>
                </div>
            </div>
        </section>
    );
}