import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { listProjects } from "@/api/content";
import ContactCTA from "@/components/site/ContactCTA";
import DataUnavailable from "@/components/site/DataUnavailable";
import PageHeader from "@/components/site/PageHeader";
import ProjectCard from "@/components/site/ProjectCard";
import ProjectGallery from "@/components/site/ProjectGallery";
import Reveal from "@/components/site/Reveal";
import SectionLabel from "@/components/site/SectionLabel";
import { canonicalUrl, pageMeta, PERSON } from "@/lib/seo";

const STATUS_LABELS = {
    "in-progress": "In progress",
    completed: "Completed",
    planned: "Planned",
    archived: "Archived",
};

function statusLabel(value) {
    return STATUS_LABELS[value] ?? value;
}

export const Route = createFileRoute("/_site/projects/$slug")({
    loader: async ({ params }) => {
        let all;
        try {
            all = await listProjects();
        } catch (error) {
            return { error: error?.message ?? "unavailable", project: null, related: [] };
        }

        const project = all.find((item) => item.slug === params.slug);
        if (!project) throw notFound();

        const related = [
            ...all.filter((item) => item.slug !== project.slug && item.category === project.category),
            ...all.filter((item) => item.slug !== project.slug && item.category !== project.category),
        ].slice(0, 3);

        return { error: null, project, related };
    },
    head: ({ loaderData }) => {
        const project = loaderData?.project;
        if (!project) {
            return pageMeta({
                title: "Projects — Isaiah Yemi Adelowo",
                description: "Published project case studies from Isaiah Yemi Adelowo.",
                path: "/projects",
            });
        }

        return pageMeta({
            title: `${project.name} — Isaiah Yemi Adelowo`,
            description: project.description || `${project.name}, a project by Isaiah Yemi Adelowo.`,
            path: `/projects/${project.slug}`,
            image: project.image || undefined,
            type: "article",
            jsonLd: {
                "@context": "https://schema.org",
                "@type": "CreativeWork",
                name: project.name,
                description: project.description,
                url: canonicalUrl(`/projects/${project.slug}`),
                ...(project.image ? { image: project.image } : {}),
                ...(project.technologies.length ? { keywords: project.technologies.join(", ") } : {}),
                author: PERSON,
            },
        });
    },
    component: ProjectDetailPage,
});

function ProjectDetailPage() {
    const { error, project, related } = Route.useLoaderData();
    const router = useRouter();

    if (error || !project) {
        return (
            <section className="py-[clamp(4rem,10vh,7rem)]">
                <div className="container-x">
                    <DataUnavailable
                        title="This case study isn’t loading right now."
                        description="The portfolio content service didn’t respond. Nothing is substituted for published content — try again in a moment."
                        onRetry={() => router.invalidate()}
                    />
                    <div className="mt-8 text-center">
                        <Link
                            to="/projects"
                            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            All projects
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    const overview = project.longDescription
        ? project.longDescription.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean)
        : project.description
            ? [project.description]
            : [];

    const hasWriteUp =
        overview.length > 0 || project.problemStatement || project.solution || project.keyFeatures.length > 0;

    return (
        <>
            <PageHeader
                breadcrumbs={[
                    { label: "Home", to: "/" },
                    { label: "Projects", to: "/projects" },
                    { label: project.name },
                ]}
                index="03"
                label="Case study"
                title={project.name}
                lead={project.description}
                actions={
                    <>
                        {project.site && (
                            <a
                                href={project.site}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                            >
                                View live site
                                <ArrowUpRight
                                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </a>
                        )}
                        {project.github && (
                            <a
                                href={project.github}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                            >
                                <Github className="h-4 w-4" aria-hidden="true" />
                                Source code
                            </a>
                        )}
                        <Link
                            to="/projects"
                            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            All projects
                        </Link>
                    </>
                }
            />

            {project.images.length > 0 && (
                <section
                    aria-label="Project images"
                    className="border-b border-line py-[clamp(2rem,5vh,3.5rem)]"
                >
                    <div className="container-x">
                        <ProjectGallery images={project.images} title={project.name} projectKey={project.slug} />
                    </div>
                </section>
            )}

            <section className="py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                Category
                            </p>
                            <p className="mt-2 text-sm text-ink">{project.category}</p>
                        </div>

                        {project.role && (
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                    Role
                                </p>
                                <p className="mt-2 text-sm text-ink">{project.role}</p>
                            </div>
                        )}

                        {project.developmentStatus && (
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                    Status
                                </p>
                                <p className="mt-2 inline-flex items-center gap-2 text-sm text-ink">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                                    {statusLabel(project.developmentStatus)}
                                </p>
                            </div>
                        )}

                        {project.technologies.length > 0 && (
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                    Technologies
                                </p>
                                <ul className="mt-3 flex flex-wrap gap-1.5">
                                    {project.technologies.map((technology) => (
                                        <li
                                            key={technology}
                                            className="rounded-[3px] border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft"
                                        >
                                            {technology}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {(project.site || project.github) && (
                            <div className="space-y-2 border-t border-line pt-6">
                                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                    Links
                                </p>
                                {project.site && (
                                    <a
                                        href={project.site}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="flex min-h-[36px] items-center gap-1.5 text-sm text-gold transition-colors hover:text-amber"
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
                                        className="flex min-h-[36px] items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
                                    >
                                        Source code
                                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                )}
                            </div>
                        )}
                    </aside>

                    <div>
                        {!hasWriteUp ? (
                            <p className="rounded-xl border border-dashed border-line bg-surface/30 p-6 text-sm leading-relaxed text-ink-soft">
                                The written case study for this project hasn’t been published yet. The links and
                                technologies above come from the live project record.
                            </p>
                        ) : (
                            <>
                                {overview.length > 0 && (
                                    <>
                                        <SectionLabel index="01">Overview</SectionLabel>
                                        <div className="space-y-4 text-[15px] leading-[1.75] text-ink-soft md:text-base">
                                            {overview.map((paragraph, index) => (
                                                <p key={index}>{paragraph}</p>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {project.problemStatement && (
                                    <div className="mt-10">
                                        <SectionLabel index="02">The problem</SectionLabel>
                                        <p className="text-[15px] leading-[1.75] text-ink-soft md:text-base">
                                            {project.problemStatement}
                                        </p>
                                    </div>
                                )}

                                {project.solution && (
                                    <div className="mt-10">
                                        <SectionLabel index="03">The solution</SectionLabel>
                                        <p className="text-[15px] leading-[1.75] text-ink-soft md:text-base">
                                            {project.solution}
                                        </p>
                                    </div>
                                )}

                                {project.keyFeatures.length > 0 && (
                                    <div className="mt-10">
                                        <SectionLabel index="04">Key features</SectionLabel>
                                        <ul className="grid gap-3 sm:grid-cols-2">
                                            {project.keyFeatures.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-3 rounded-lg border border-line bg-surface/40 p-4"
                                                >
                                                    <span
                                                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-sm leading-relaxed text-ink-soft">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </section>

            {related.length > 0 && (
                <section
                    aria-labelledby="related-projects"
                    className="border-t border-line py-[clamp(3rem,7vh,5rem)]"
                >
                    <div className="container-x">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <SectionLabel index="05">Related</SectionLabel>
                                <h2
                                    id="related-projects"
                                    className="font-display text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                                >
                                    Other projects.
                                </h2>
                            </div>
                            <Link
                                to="/projects"
                                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
                            >
                                All projects
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {related.map((item, index) => (
                                <Reveal key={item.slug} delay={index * 60} className="h-full">
                                    <ProjectCard project={item} index={index + 1} />
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <ContactCTA />
        </>
    );
}