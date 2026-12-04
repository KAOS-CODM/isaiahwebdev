import { Link } from "@tanstack/react-router";
import { ArrowRight, Code2 } from "lucide-react";
import DataUnavailable from "./DataUnavailable";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";
import { SERVICE_ICONS } from "./serviceIcons";

/** Home page services section: the first four, linking to their detail pages. */
export default function Services({ services = [], error = null, onRetry }) {
    return (
        <section
            aria-labelledby="services-title"
            className="relative border-t border-line py-[clamp(4.5rem,10vh,8rem)]"
        >
            <div className="container-x">
                <div className="grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:items-end">
                    <div>
                        <SectionLabel index="04">Services</SectionLabel>
                        <h2
                            id="services-title"
                            className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink"
                        >
                            What I can help you build.
                        </h2>
                    </div>
                    <p className="max-w-[42ch] text-sm leading-relaxed text-ink-soft md:justify-self-end md:pb-2">
                        Frontend first, with the rest of the stack when the job needs it. No package deals —
                        just the part of the work you actually need.
                    </p>
                </div>

                {error ? (
                    <DataUnavailable
                        className="mt-12"
                        title="Services aren’t loading right now."
                        description="The portfolio content service didn’t respond. Nothing is shown rather than listing services that aren’t published."
                        onRetry={onRetry}
                    />
                ) : services.length === 0 ? (
                    <p className="mt-12 rounded-xl border border-dashed border-line bg-surface/30 p-8 text-center text-sm text-ink-soft">
                        No services are published yet.
                    </p>
                ) : (
                    <ul className="mt-12 border-t border-line">
                        {services.slice(0, 4).map((service, index) => {
                            const Icon = SERVICE_ICONS[service.icon] ?? Code2;
                            return (
                                <Reveal as="li" key={service.slug} delay={index * 50}>
                                    <div className="group grid items-start gap-4 border-b border-line py-7 transition-colors duration-500 md:grid-cols-[auto_1fr_1.15fr_auto] md:items-center md:gap-8 md:py-8">
                                        <div className="flex items-center gap-4">
                                            <span className="grid h-10 w-10 place-items-center rounded-[6px] border border-line bg-surface/60 text-amber transition-colors duration-500 group-hover:border-amber/40">
                                                <Icon className="h-4 w-4" aria-hidden="true" />
                                            </span>
                                            <span className="font-mono text-[10px] tracking-[0.22em] text-ink-soft/60">
                                                {service.index}
                                            </span>
                                        </div>

                                        <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink transition-colors duration-500 group-hover:text-gold">
                                            <Link to="/services/$slug" params={{ slug: service.slug }}>
                                                {service.title}
                                            </Link>
                                        </h3>

                                        <p className="max-w-[52ch] text-sm leading-relaxed text-ink-soft">
                                            {service.description}
                                        </p>

                                        <Link
                                            to="/services/$slug"
                                            params={{ slug: service.slug }}
                                            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
                                        >
                                            Details
                                            <ArrowRight
                                                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </ul>
                )}

                <div className="mt-10 flex justify-center">
                    <Link
                        to="/services"
                        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                    >
                        All services
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                </div>
            </div>
        </section>
    );
}