import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { listProjects } from "@/api/content";
import ContactCTA from "@/components/site/ContactCTA";
import DataUnavailable from "@/components/site/DataUnavailable";
import PageHeader from "@/components/site/PageHeader";
import ProjectsBrowser from "@/components/site/ProjectsBrowser";
import { profile } from "@/data/portfolio";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/projects/")({
    loader: async () => {
        try {
            return { items: await listProjects(), error: null };
        } catch (error) {
            return { items: [], error: error?.message ?? "unavailable" };
        }
    },
    head: () =>
        pageMeta({
            title: "Projects — Isaiah Yemi Adelowo",
            description:
                "Published frontend and full-stack projects from the portfolio content API, with the technologies used, live demos and source code.",
            path: "/projects",
        }),
    component: ProjectsPage,
});

function ProjectsPage() {
    const { items, error } = Route.useLoaderData();
    const router = useRouter();

    return (
        <>
            <PageHeader
                index="03"
                label="Projects"
                title="Work, with the links to check it."
                lead="Every project below is published from the content API. Search by technology, filter by category, then open a case study for the detail."
                actions={
                    <a
                        href={profile.github}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                    >
                        More on GitHub
                        <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </a>
                }
            />

            <section className="py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x">
                    {error ? (
                        <DataUnavailable
                            title="Projects aren’t loading right now."
                            description="The portfolio content service didn’t respond. Nothing is substituted for published projects — try again in a moment."
                            onRetry={() => router.invalidate()}
                        />
                    ) : items.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-line bg-surface/30 p-10 text-center text-sm text-ink-soft">
                            No projects are published yet.
                        </p>
                    ) : (
                        <ProjectsBrowser projects={items} />
                    )}

                    <p className="mt-10 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/60">
                        Case studies are rendered from the content API.{" "}
                        <Link to="/contact" className="text-gold transition-colors hover:text-amber">
                            Get in touch
                        </Link>{" "}
                        for a walkthrough of any project.
                    </p>
                </div>
            </section>

            <ContactCTA />
        </>
    );
}