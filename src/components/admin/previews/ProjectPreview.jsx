import { useMemo } from "react";
import { ExternalLink, Github } from "lucide-react";
import ProjectGallery from "@/components/site/ProjectGallery";

const STATUS_LABELS = {
    "in-progress": "In progress",
    completed: "Completed",
    archived: "Archived",
};

const CHIP =
    "rounded-[4px] border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft";

export default function ProjectPreview({ draft }) {
    const images = useMemo(
        () =>
            draft.images
                .filter((image) => image.src.trim())
                .map((image) => ({ src: image.src.trim(), alt: image.alt.trim() })),
        [JSON.stringify(draft.images)]
    );

    const technologies = draft.technologies.filter(Boolean);
    const features = draft.keyFeatures.filter(Boolean);
    const status = STATUS_LABELS[draft.developmentStatus] || "";
    const eyebrow = [draft.category, status].filter(Boolean).join(" · ");

    return (
        <article className="bg-obsidian px-5 py-8 sm:px-8 sm:py-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                {eyebrow || "Project"}
            </p>

            <h1 className="mt-3 font-display text-[clamp(1.55rem,4.4vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                {draft.title.trim() || "Untitled project"}
            </h1>

            {draft.shortDescription.trim() && (
                <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-ink-soft">
                    {draft.shortDescription}
                </p>
            )}

            {(draft.liveUrl.trim() || draft.githubUrl.trim()) && (
                <div className="mt-5 flex flex-wrap gap-4">
                    {draft.liveUrl.trim() && (
                        <span className="inline-flex items-center gap-1.5 border-b border-amber/30 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                            Live site
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </span>
                    )}
                    {draft.githubUrl.trim() && (
                        <span className="inline-flex items-center gap-1.5 border-b border-amber/30 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                            Source
                            <Github className="h-3 w-3" aria-hidden="true" />
                        </span>
                    )}
                </div>
            )}

            {technologies.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                    {technologies.map((item, index) => (
                        <li key={`${item}-${index}`} className={CHIP}>
                            {item}
                        </li>
                    ))}
                </ul>
            )}

            <div className="mt-6">
                {images.length > 0 ? (
                    <ProjectGallery images={images} title={draft.title || "Project"} />
                ) : (
                    <div className="grid aspect-[16/9] place-items-center rounded-xl border border-dashed border-line">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/60">
                            No project images yet
                        </span>
                    </div>
                )}
            </div>

            {(draft.problemStatement.trim() || draft.solution.trim()) && (
                <div className="mt-8 flex flex-wrap gap-6">
                    {draft.problemStatement.trim() && (
                        <section className="min-w-[220px] flex-1 basis-[280px]">
                            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                                The problem
                            </h2>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                                {draft.problemStatement}
                            </p>
                        </section>
                    )}
                    {draft.solution.trim() && (
                        <section className="min-w-[220px] flex-1 basis-[280px]">
                            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                                The solution
                            </h2>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                                {draft.solution}
                            </p>
                        </section>
                    )}
                </div>
            )}

            {features.length > 0 && (
                <section className="mt-8">
                    <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                        Key features
                    </h2>
                    <ul className="mt-3 flex flex-wrap gap-3">
                        {features.map((feature, index) => (
                            <li
                                key={`${feature}-${index}`}
                                className="min-w-[220px] flex-1 basis-[260px] rounded-lg border border-line bg-surface/40 p-3.5 text-sm leading-relaxed text-ink-soft"
                            >
                                {feature}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {draft.role.trim() && (
                <p className="mt-8 border-t border-line pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/70">
                    Role — {draft.role}
                </p>
            )}
        </article>
    );
}