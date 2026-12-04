import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Home } from "lucide-react";

export default function NotFoundPanel({ title = "Page not found", description }) {
    return (
        <section className="relative overflow-hidden pb-24 pt-32 md:pt-40">
            <div className="blueprint pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="amber-glow pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

            <div className="container-x relative">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-amber">404</p>
                <h1 className="mt-5 max-w-[20ch] font-display text-[clamp(2.2rem,5.4vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink">
                    {title}
                </h1>
                <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-ink-soft">
                    {description ??
                        "That address doesn't match a page on this site. It may have moved, or the link may be mistyped."}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-3">
                    <Link
                        to="/"
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                    >
                        <Home className="h-4 w-4" aria-hidden="true" />
                        Back home
                    </Link>
                    <Link
                        to="/projects"
                        className="group inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                    >
                        Browse projects
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                    <Link
                        to="/contact"
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
                    >
                        Get in touch
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </section>
    );
}