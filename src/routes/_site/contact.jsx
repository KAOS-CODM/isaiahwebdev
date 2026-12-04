import { createFileRoute } from "@tanstack/react-router";
import ContactChannels from "@/components/site/ContactChannels";
import ContactForm from "@/components/site/ContactForm";
import PageHeader from "@/components/site/PageHeader";
import { profile } from "@/data/portfolio";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/contact")({
    head: () =>
        pageMeta({
            title: "Contact — Isaiah Yemi Adelowo",
            description:
                "Get in touch about a project, a collaboration or a role. Email, WhatsApp and social links for Isaiah Yemi Adelowo, frontend web developer in Abuja.",
            path: "/contact",
        }),
    component: ContactPage,
});

function ContactPage() {
    return (
        <>
            <PageHeader
                index="07"
                label="Contact"
                title="Let's build something worth using."
                lead={`If you have a project in mind, a collaboration idea, or a role you think I'd be a good fit for, I'd like to hear about it. Based in ${profile.location}, working remotely.`}
            />

            <section className="py-[clamp(3rem,7vh,5rem)]">
                <div className="container-x grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
                    <div>
                        <h2 className="font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em] text-ink">
                            Send a message
                        </h2>
                        <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft">
                            The more you can say about what you&rsquo;re building and what you need help with, the
                            more useful the first reply will be.
                        </p>

                        <div className="mt-8">
                            <ContactForm />
                        </div>
                    </div>

                    <div className="lg:border-l lg:border-line lg:pl-12">
                        <h2 className="font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em] text-ink">
                            Direct lines
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                            Email is the quickest way to reach me. WhatsApp works too.
                        </p>

                        <div className="mt-8">
                            <ContactChannels />
                        </div>

                        <p className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                            {profile.availability} · {profile.location}
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}