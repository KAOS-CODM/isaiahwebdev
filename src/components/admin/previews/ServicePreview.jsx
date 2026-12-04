import { ExternalLink } from "lucide-react";
import { Image } from "@/components/ui/image";
import ServiceSections from "@/components/site/ServiceSections";

const CHIP =
    "rounded-[4px] border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft";

export default function ServicePreview({ draft }) {
    const technologies = draft.technologies.filter(Boolean);
    const deliverables = draft.deliverables.filter(Boolean);
    const listings = draft.listings.filter((listing) => listing.url.trim());

    return (
        <article className="bg-obsidian">
            {draft.image.src.trim() && (
                <Image
                    src={draft.image.src.trim()}
                    alt={draft.image.alt.trim()}
                    className="aspect-[16/9] w-full object-cover"
                />
            )}

            <div className="px-5 py-8 sm:px-8 sm:py-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                    {draft.category.trim() || "Service"}
                </p>

                <h1 className="mt-3 font-display text-[clamp(1.55rem,4.4vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                    {draft.title.trim() || "Untitled service"}
                </h1>

                {draft.shortDescription.trim() && (
                    <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-ink-soft">
                        {draft.shortDescription}
                    </p>
                )}

                {listings.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-4">
                        {listings.map((listing, index) => (
                            <span
                                key={`${listing.id}-${index}`}
                                className="inline-flex items-center gap-1.5 border-b border-amber/30 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold"
                            >
                                {listing.preferred ? "Preferred — " : ""}
                                {listing.platform}
                                {listing.label ? ` · ${listing.label}` : ""}
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </span>
                        ))}
                    </div>
                )}

                {(technologies.length > 0 || deliverables.length > 0) && (
                    <div className="mt-7 flex flex-wrap gap-6">
                        {technologies.length > 0 && (
                            <div className="min-w-[220px] flex-1 basis-[280px]">
                                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                                    Technologies
                                </h2>
                                <ul className="mt-2 flex flex-wrap gap-2">
                                    {technologies.map((item, index) => (
                                        <li key={`${item}-${index}`} className={CHIP}>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {deliverables.length > 0 && (
                            <div className="min-w-[220px] flex-1 basis-[280px]">
                                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                                    Deliverables
                                </h2>
                                <ul className="mt-2 space-y-1.5">
                                    {deliverables.map((item, index) => (
                                        <li key={`${item}-${index}`} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                                            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {draft.description.trim() && (
                    <div className="mt-8 space-y-3">
                        {draft.description
                            .split(/\n{2,}/)
                            .map((block) => block.trim())
                            .filter(Boolean)
                            .map((block, index) => (
                                <p key={index} className="max-w-[64ch] text-sm leading-relaxed text-ink-soft">
                                    {block}
                                </p>
                            ))}
                    </div>
                )}

                <ServiceSections
                    sections={draft.sections}
                    technologies={technologies}
                    deliverables={deliverables}
                    className="mt-10"
                />

                {draft.sections.filter((section) => section.enabled !== false).length === 0 && (
                    <p className="mt-8 rounded-lg border border-dashed border-line px-4 py-6 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/60">
                        No enabled sections yet
                    </p>
                )}
            </div>
        </article>
    );
}