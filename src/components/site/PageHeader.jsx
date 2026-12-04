import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import SectionLabel from "./SectionLabel";

export default function PageHeader({ index, label, title, lead, actions, breadcrumbs }) {
    return (
        <section className="relative overflow-hidden border-b border-line pb-12 pt-28 md:pb-16 md:pt-36">
            <div className="blueprint pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="amber-glow pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

            <div className="container-x relative">
                {breadcrumbs && (
                    <nav aria-label="Breadcrumb" className="mb-8">
                        <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft/70">
                            {breadcrumbs.map((crumb, position) => {
                                const last = position === breadcrumbs.length - 1;
                                return (
                                    <li key={`${crumb.label}-${position}`} className="flex items-center gap-2">
                                        {crumb.to && !last ? (
                                            <Link to={crumb.to} className="transition-colors hover:text-gold">
                                                {crumb.label}
                                            </Link>
                                        ) : (
                                            <span aria-current={last ? "page" : undefined} className={last ? "text-ink" : ""}>
                                                {crumb.label}
                                            </span>
                                        )}
                                        {!last && <ChevronRight className="h-3 w-3 text-ink-soft/40" aria-hidden="true" />}
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>
                )}

                {index && label && <SectionLabel index={index}>{label}</SectionLabel>}

                <div className="grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-end">
                    <h1 className="max-w-[22ch] font-display text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink">
                        {title}
                    </h1>
                    {lead && (
                        <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink-soft md:justify-self-end md:pb-2">
                            {lead}
                        </p>
                    )}
                </div>

                {actions && <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
        </section>
    );
}