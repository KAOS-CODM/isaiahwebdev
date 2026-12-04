import { createFileRoute, useRouter } from "@tanstack/react-router";
import { listProjects, listServices } from "@/api/content";
import ContactCTA from "@/components/site/ContactCTA";
import Hero from "@/components/site/Hero";
import Projects from "@/components/site/Projects";
import Services from "@/components/site/Services";
import Skills from "@/components/site/Skills";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/")({
    loader: async () => {
        const [projects, services] = await Promise.allSettled([listProjects(), listServices()]);

        return {
            projects: projects.status === "fulfilled" ? projects.value : [],
            projectsError:
                projects.status === "rejected" ? projects.reason?.message ?? "unavailable" : null,
            services: services.status === "fulfilled" ? services.value : [],
            servicesError:
                services.status === "rejected" ? services.reason?.message ?? "unavailable" : null,
        };
    },
    head: () =>
        pageMeta({
            title: "Isaiah Yemi Adelowo — Frontend Web Developer",
            description:
                "Isaiah Yemi Adelowo is a frontend web developer in Abuja, Nigeria, building responsive, accessible web interfaces with HTML, CSS, JavaScript and React. Open to new projects.",
            path: "/",
        }),
    component: HomePage,
});

function HomePage() {
    const { projects, projectsError, services, servicesError } = Route.useLoaderData();
    const router = useRouter();

    return (
        <>
            <Hero />
            <Projects projects={projects} error={projectsError} onRetry={() => router.invalidate()} />
            <Services services={services} error={servicesError} onRetry={() => router.invalidate()} />
            <Skills />
            <ContactCTA />
        </>
    );
}