import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Download } from "lucide-react";
import { listProjects } from "@/api/content";
import ContactCTA from "@/components/site/ContactCTA";
import PageHeader from "@/components/site/PageHeader";
import SectionLabel from "@/components/site/SectionLabel";
import { skillGroups } from "@/data/portfolio";
import { resume } from "@/data/resume";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/resume")({
    loader: async () => {
        try {
            return { projects: await listProjects(), projectsError: null };
        } catch (error) {
            return { projects: [], projectsError: error?.message ?? "unavailable" };
        }
    },
    head: () =>
        pageMeta({
            title: "Résumé — Isaiah Yemi Adelowo",
            description:
                "Online résumé for Isaiah Yemi Adelowo: professional summary, education, skills, selected projects and certifications.",
            path: "/resume",
        }),
    component: ResumePage,
});

function ResumePage() {
    const { projects, projectsError } = Route.useLoaderData();
    const download = resume.download;

    return (
        <>
            <PageHeader
                index="06"
                label="Résumé"
                title="Isaiah Yemi Adelowo"
                lead="Frontend web developer · Abuja, Nigeria · Open to new projects. Everything below is verifiable from the projects and profiles linked on this site."
                actions={
                    <>
                        {download?.href && (
                            <a
                                href={download.href}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                            >
                                <Download className="h-4 w-4" aria-hidden="true" />
                                {download.label ?? "Download résumé"}
                            </a>
                        )}
                        <Link
                            to="/contact"
                            className="group inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                        >
                            Get in touch
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                                aria-hidden="true"
                            />
                        </Link>
                    </>
                }
            />

            <section className="border-b border-line py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <div>
                        <SectionLabel index="01">Summary</SectionLabel>
                    </div>
                    <div>
                        <p className="max-w-[62ch] text-[15px] leading-[1.75] text-ink-soft md:text-base">
                            {resume.summary}
                        </p>
                        {download?.note && (
                            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/60">
                                {download.note}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <section className="border-b border-line py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <div>
                        <SectionLabel index="02">Experience</SectionLabel>
                    </div>
                    <div className="space-y-8">
                        {(resume.experience ?? []).map((entry, index) => (
                            <div key={index} className="border-l border-line pl-6">
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-amber/90">
                                    {entry.period}
                                </p>
                                <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                                    {entry.role}
                                </h3>
                                <p className="mt-1 text-sm text-ink-soft">{entry.org}</p>
                                {entry.points?.length > 0 && (
                                    <ul className="mt-4 space-y-2">
                                        {entry.points.map((point, position) => (
                                            <li key={position} className="flex items-start gap-3 text-sm leading-relaxed text-ink-soft">
                                                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber/70" aria-hidden="true" />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-b border-line py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <div>
                        <SectionLabel index="03">Education</SectionLabel>
                    </div>
                    <div className="space-y-6">
                        {(resume.education ?? []).map((entry, index) => (
                            <div key={index} className="rounded-xl border border-line bg-surface/40 p-5">
                                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-amber/90">
                                    {entry.period}
                                </p>
                                <h3 className="mt-2 font-display text-base font-semibold tracking-[-0.01em] text-ink">
                                    {entry.qualification}
                                </h3>
                                <p className="mt-1 text-sm text-ink-soft">
                                    {entry.institution}
                                    {entry.location ? ` · ${entry.location}` : ""}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-b border-line py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <div>
                        <SectionLabel index="04">Skills</SectionLabel>
                    </div>
                    <div className="space-y-6">
                        {skillGroups.map((group) => (
                            <div key={group.id}>
                                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft/70">
                                    {group.title}
                                </p>
                                <ul className="mt-3 flex flex-wrap gap-2">
                                    {group.items.map((item) => (
                                        <li
                                            key={item}
                                            className="rounded-[4px] border border-line px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-soft"
                                        >
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-b border-line py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <div>
                        <SectionLabel index="05">Selected projects</SectionLabel>
                    </div>
                    {projectsError ? (
                        <p className="text-sm leading-relaxed text-ink-soft">
                            The published project list couldn’t be loaded right now — the rest of this résumé is
                            unaffected.
                        </p>
                    ) : projects.length === 0 ? (
                        <p className="text-sm leading-relaxed text-ink-soft">No projects are published yet.</p>
                    ) : (
                        <ul className="divide-y divide-line border-y border-line">
                            {projects.map((project) => (
                                <li key={project.slug}>
                                    <Link
                                        to="/projects/$slug"
                                        params={{ slug: project.slug }}
                                        className="group flex min-h-[64px] items-center justify-between gap-4 py-4"
                                    >
                                        <span>
                                            <span className="block font-display text-base font-semibold tracking-[-0.01em] text-ink transition-colors group-hover:text-gold">
                                                {project.name}
                                            </span>
                                            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/70">
                                                {project.category}
                                            </span>
                                        </span>
                                        <ArrowRight
                                            className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            <section className="py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
                    <div>
                        <SectionLabel index="06">Certifications</SectionLabel>
                    </div>
                    <div>
                        <p className="max-w-[58ch] text-sm leading-relaxed text-ink-soft">
                            {resume.certifications?.note ??
                                "Certificate entries are placeholders until real credentials are supplied."}
                        </p>
                        <Link
                            to="/certificates"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber"
                        >
                            View certificates
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            <ContactCTA />
        </>
    );
}