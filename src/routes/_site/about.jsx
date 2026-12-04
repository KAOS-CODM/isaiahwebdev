import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import ContactCTA from "@/components/site/ContactCTA";
import PageHeader from "@/components/site/PageHeader";
import Reveal from "@/components/site/Reveal";
import SectionLabel from "@/components/site/SectionLabel";
import Skills from "@/components/site/Skills";
import { about } from "@/data/about";
import { aboutFacts, images, profile } from "@/data/portfolio";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/about")({
    head: () =>
        pageMeta({
            title: "About — Isaiah Yemi Adelowo",
            description:
                "Frontend web developer in Abuja, Nigeria. Background, development philosophy and how I approach technical problems, with the tools I actually use.",
            path: "/about",
        }),
    component: AboutPage,
});

function AboutPage() {
    return (
        <>
            <PageHeader
                index="01"
                label="About"
                title="A developer who starts with the problem."
                lead={`${profile.role} in ${profile.location}. Frontend first, with the rest of the stack when a project needs it.`}
                actions={
                    <>
                        <Link
                            to="/projects"
                            className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                        >
                            See the work
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                                aria-hidden="true"
                            />
                        </Link>
                        <Link
                            to="/resume"
                            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                        >
                            View résumé
                        </Link>
                    </>
                }
            />

            <section className="relative border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
                    <Reveal className="lg:sticky lg:top-28 lg:self-start">
                        <div className="overflow-hidden rounded-xl border border-line bg-surface/50">
                            <Image
                                src={images.about}
                                alt="Close-up of burnished brass and steel clockwork gears"
                                className="aspect-[4/5] w-full object-cover"
                            />
                            <p className="border-t border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                                Build in small, maintainable pieces.
                            </p>
                        </div>
                    </Reveal>

                    <div>
                        <SectionLabel index="02">Introduction</SectionLabel>
                        <div className="space-y-5 text-[15px] leading-[1.75] text-ink-soft md:text-base">
                            {about.intro.map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>

                        <dl className="mt-10 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
                            {aboutFacts.map((fact) => (
                                <div key={fact.label} className="bg-obsidian px-5 py-5">
                                    <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft/70">
                                        {fact.label}
                                    </dt>
                                    <dd className="mt-2 text-sm leading-snug text-ink">{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </section>

            <section aria-labelledby="journey-title" className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x">
                    <SectionLabel index="03">Background</SectionLabel>
                    <h2
                        id="journey-title"
                        className="max-w-[20ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                    >
                        The journey so far.
                    </h2>

                    <ol className="mt-10 grid gap-4 md:grid-cols-2">
                        {about.journey.map((step, index) => (
                            <Reveal as="li" key={step.title} delay={index * 50}>
                                <div className="h-full rounded-xl border border-line bg-surface/40 p-6">
                                    <span className="font-mono text-[10px] tracking-[0.22em] text-amber/80">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
                                </div>
                            </Reveal>
                        ))}
                    </ol>
                </div>
            </section>

            <section aria-labelledby="philosophy-title" className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x">
                    <SectionLabel index="04">Philosophy</SectionLabel>
                    <h2
                        id="philosophy-title"
                        className="max-w-[22ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                    >
                        How I think about building.
                    </h2>

                    <div className="mt-10 grid gap-4 md:grid-cols-3">
                        {about.philosophy.map((item, index) => (
                            <Reveal key={item.title} delay={index * 60}>
                                <div className="h-full rounded-xl border border-line bg-surface/40 p-6">
                                    <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.body}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="approach-title" className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
                    <div>
                        <SectionLabel index="05">Problem solving</SectionLabel>
                        <h2
                            id="approach-title"
                            className="max-w-[16ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                        >
                            How I work through a problem.
                        </h2>
                    </div>

                    <ol className="border-t border-line">
                        {about.approach.map((step, index) => (
                            <li
                                key={step.title}
                                className="grid gap-2 border-b border-line py-5 sm:grid-cols-[auto_1fr] sm:items-baseline sm:gap-6"
                            >
                                <span className="font-mono text-[11px] tracking-[0.2em] text-amber/80">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <div>
                                    <p className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                                        {step.title}
                                    </p>
                                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>

                    <Link
                        to="/process"
                        className="group mt-8 inline-flex min-h-[44px] items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors duration-300 hover:text-ink"
                    >
                        How a project runs, start to finish
                        <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                </div>
            </section>

            <Skills />

            <section aria-labelledby="interests-title" className="border-t border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
                    <div>
                        <SectionLabel index="06">Interests</SectionLabel>
                        <h2
                            id="interests-title"
                            className="max-w-[16ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                        >
                            What keeps me interested.
                        </h2>
                    </div>

                    <ul className="flex flex-wrap gap-2">
                        {about.interests.map((interest) => (
                            <li
                                key={interest}
                                className="rounded-full border border-line bg-surface/40 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-soft"
                            >
                                {interest}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <ContactCTA />
        </>
    );
}