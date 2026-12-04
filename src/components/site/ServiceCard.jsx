import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { serviceIcon } from "./serviceIcons";

export default function ServiceCard({ service }) {
    const Icon = serviceIcon(service.icon);

    return (
        <article className="group flex h-full flex-col rounded-xl border border-line bg-surface/40 p-6 transition-colors duration-500 hover:border-amber/35">
            <div className="flex items-center justify-between gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-[6px] border border-line bg-obsidian text-amber transition-colors duration-500 group-hover:border-amber/40">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] tracking-[0.22em] text-ink-soft/60">
                    {service.index}
                </span>
            </div>

            <h3 className="mt-5 font-display text-lg font-semibold tracking-[-0.02em] text-ink transition-colors duration-500 group-hover:text-gold">
                <Link to="/services/$slug" params={{ slug: service.slug }}>
                    {service.title}
                </Link>
            </h3>

            {service.tagline && (
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-amber/80">
                    {service.tagline}
                </p>
            )}

            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{service.description}</p>

            <Link
                to="/services/$slug"
                params={{ slug: service.slug }}
                className="mt-auto inline-flex min-h-[44px] items-center gap-1.5 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber"
            >
                View service
                <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                />
            </Link>
        </article>
    );
}