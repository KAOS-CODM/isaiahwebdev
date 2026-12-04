import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { heroSpecs, images, profile, socials } from "@/data/portfolio";
import SocialIcon from "./SocialIcon";

export default function Hero() {
    return (
        <section
            id="top"
            aria-labelledby="hero-title"
            className="relative overflow-hidden pb-14 pt-28 md:pb-20 md:pt-36"
        >
            <div className="blueprint pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="amber-glow pointer-events-none absolute inset-0" aria-hidden="true" />

            <div className="container-x relative">
                <div className="grid items-center gap-14 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
                    <div>
                        <div
                            className="hero-rise flex flex-wrap items-center gap-3"
                            style={{ animationDelay: "60ms" }}
                        >
                            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1.5">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-amber motion-safe:animate-pulse"
                                    aria-hidden="true"
                                />
                                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                                    {profile.availability}
                                </span>
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft/70">
                                {profile.role} · {profile.location}
                            </span>
                        </div>

                        <h1
                            id="hero-title"
                            className="hero-rise mt-7 font-display text-[clamp(2.7rem,7vw,4.9rem)] font-semibold leading-[0.94] tracking-[-0.035em] text-ink"
                            style={{ animationDelay: "130ms" }}
                        >
                            Isaiah Yemi
                            <br />
                            Adelowo<span className="text-amber">.</span>
                        </h1>

                        <p
                            className="hero-rise mt-6 max-w-[44ch] font-display text-[clamp(1.05rem,2.1vw,1.45rem)] font-semibold leading-snug tracking-[-0.015em] text-gold/90"
                            style={{ animationDelay: "200ms" }}
                        >
                            I build responsive web interfaces — from the first layout to the last edge case.
                        </p>

                        <p
                            className="hero-rise mt-5 max-w-[56ch] text-[15px] leading-relaxed text-ink-soft md:text-base"
                            style={{ animationDelay: "260ms" }}
                        >
                            A frontend-focused developer working in HTML, CSS, JavaScript and React, with enough
                            backend to finish the product. I care how a page behaves on a slow connection, at
                            320px, and under a keyboard — not only how it looks in a screenshot.
                        </p>

                        <div
                            className="hero-rise mt-9 flex flex-wrap items-center gap-3"
                            style={{ animationDelay: "320ms" }}
                        >
                            <Link
                                to="/projects"
                                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                            >
                                View selected work
                                <ArrowDownRight
                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                                    aria-hidden="true"
                                />
                            </Link>
                            <Link
                                to="/contact"
                                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                            >
                                Get in touch
                                <ArrowUpRight
                                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>

                        <ul
                            className="hero-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-1"
                            style={{ animationDelay: "380ms" }}
                        >
                            {socials.map((social) => (
                                <li key={social.label}>
                                    <a
                                        href={social.href}
                                        target={social.href.startsWith("http") ? "_blank" : undefined}
                                        rel="noreferrer noopener"
                                        className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors duration-300 hover:text-gold"
                                    >
                                        <SocialIcon name={social.icon} className="h-3.5 w-3.5" />
                                        {social.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="hero-rise relative mx-auto w-full max-w-[400px]" style={{ animationDelay: "220ms" }}>
                        <div
                            className="absolute -left-4 -top-4 h-20 w-20 border-l border-t border-amber/30"
                            aria-hidden="true"
                        />
                        <div
                            className="absolute -bottom-4 -right-4 h-20 w-20 border-b border-r border-amber/30"
                            aria-hidden="true"
                        />

                        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
                            <div className="relative aspect-[4/5] w-full overflow-hidden">
                                <Image
                                    src={images.hero}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-full w-full object-cover"
                                />
                                <div
                                    className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/35 to-transparent"
                                    aria-hidden="true"
                                />
                                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-obsidian/70 px-3 py-1.5 backdrop-blur-sm">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
                                        Open to work
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 border-t border-line p-4">
                                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-amber/40">
                                    <Image
                                        src={profile.photo}
                                        alt="Isaiah Yemi Adelowo"
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber">
                                        Based in
                                    </p>
                                    <p className="truncate font-display text-base font-semibold text-ink">
                                        {profile.location}
                                    </p>
                                    <p className="font-mono text-[10px] tracking-[0.12em] text-ink-soft">
                                        WAT · GMT+1
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:mt-20 md:grid-cols-4">
                    {heroSpecs.map((spec) => (
                        <div key={spec.label} className="bg-obsidian/90 px-4 py-4">
                            <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-ink-soft/70">
                                {spec.label}
                            </dt>
                            <dd className="mt-1.5 font-mono text-[11px] leading-relaxed text-ink">
                                {spec.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}