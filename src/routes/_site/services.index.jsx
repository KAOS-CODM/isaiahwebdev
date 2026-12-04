import { createFileRoute, useRouter } from "@tanstack/react-router";
import { listServices } from "@/api/content";
import ContactCTA from "@/components/site/ContactCTA";
import DataUnavailable from "@/components/site/DataUnavailable";
import PageHeader from "@/components/site/PageHeader";
import Reveal from "@/components/site/Reveal";
import ServiceCard from "@/components/site/ServiceCard";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/services/")({
    loader: async () => {
        try {
            return { items: await listServices(), error: null };
        } catch (error) {
            return { items: [], error: error?.message ?? "unavailable" };
        }
    },
    head: () =>
        pageMeta({
            title: "Services — Isaiah Yemi Adelowo",
            description:
                "Published services from the portfolio content API, each with its own page covering what it includes, how it runs and what you get.",
            path: "/services",
        }),
    component: ServicesPage,
});

function ServicesPage() {
    const { items, error } = Route.useLoaderData();
    const router = useRouter();

    return (
        <>
            <PageHeader
                index="04"
                label="Services"
                title="What I can help you build."
                lead="Frontend first, with the rest of the stack when the job needs it. Each published service below has its own page covering what it includes, how it runs and what you get."
            />

            <section className="py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x">
                    {error ? (
                        <DataUnavailable
                            title="Services aren’t loading right now."
                            description="The portfolio content service didn’t respond. Nothing is substituted for published services — try again in a moment."
                            onRetry={() => router.invalidate()}
                        />
                    ) : items.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-line bg-surface/30 p-10 text-center text-sm text-ink-soft">
                            No services are published yet.
                        </p>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {items.map((service, index) => (
                                <Reveal key={service.slug} delay={(index % 3) * 60} className="h-full">
                                    <ServiceCard service={service} />
                                </Reveal>
                            ))}
                        </div>
                    )}

                    <p className="mt-10 border-t border-line pt-6 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-soft/60">
                        Service pages are rendered from the structured sections stored in the content API, so
                        their sections, length and order differ per service.
                    </p>
                </div>
            </section>

            <ContactCTA />
        </>
    );
}