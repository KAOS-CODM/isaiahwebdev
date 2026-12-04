import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ContactCTA from "@/components/site/ContactCTA";
import PageHeader from "@/components/site/PageHeader";
import Reveal from "@/components/site/Reveal";
import SectionLabel from "@/components/site/SectionLabel";
import { processExpectations, processIntro, processSteps, processTools } from "@/data/process";
import { profile } from "@/data/portfolio";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/process")({
    head: () =>
        pageMeta({
            title: "Process — How a Frontend Project Runs | Isaiah Yemi Adelowo",
            description:
                "How a frontend project runs from first message to launch: scoping, staged builds, testing on real devices, and handover. The tools used at each stage.",
            path: "/process",
        }),
    component: ProcessPage,
});

function ProcessPage() {
    return (
        <>
            <PageHeader
                index="01"
                label="Process"
                title="How a project runs, start to finish."
                lead={`The method behind the work of a ${profile.role.toLowerCase()} in ${profile.location} — what happens at each stage, and what you get at the end.`}
                actions={
                    <Link
                        to="/contact"
                        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                    >
                        Start a conversation
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                }
            />

            <section className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x">
                    <SectionLabel index="02">Why it starts here</SectionLabel>
                    <div className="mt-6 grid gap-5 text-[15px] leading-[1.75] text-ink-soft md:max-w-[68ch] md:text-base">
                        {processIntro.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="stages-title" className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                        <SectionLabel index="03">The stages</SectionLabel>
                        <h2
                            id="stages-title"
                            className="max-w-[16ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                        >
                            Five stages, in order.
                        </h2>
                    </div>

                    <ol className="border-t border-line">
                        {processSteps.map((step, index) => (
                            <li
                                key={step.title}
                                className="grid gap-2 border-b border-line py-6 sm:grid-cols-[auto_1fr] sm:items-baseline sm:gap-6"
                            >
                                <span className="font-mono text-[11px] tracking-[0.2em] text-amber/80">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <div>
                                    <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section aria-labelledby="tools-title" className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x">
                    <SectionLabel index="04">The kit</SectionLabel>
                    <h2
                        id="tools-title"
                        className="max-w-[20ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                    >
                        What the work is built with.
                    </h2>
                    <ul className="mt-8 flex flex-wrap gap-2">
                        {processTools.map((tool) => (
                            <li
                                key={tool}
                                className="rounded-full border border-line bg-surface/40 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-soft"
                            >
                                {tool}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section aria-labelledby="expectations-title" className="border-b border-line py-[clamp(3.5rem,8vh,6rem)]">
                <div className="container-x">
                    <SectionLabel index="05">Expectations</SectionLabel>
                    <h2
                        id="expectations-title"
                        className="max-w-[20ch] font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink"
                    >
                        Set before the build starts.
                    </h2>

                    <div className="mt-10 grid gap-4 md:grid-cols-3">
                        {processExpectations.map((item, index) => (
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

            <ContactCTA />
        </>
    );
}