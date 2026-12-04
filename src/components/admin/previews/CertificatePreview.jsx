import { ExternalLink } from "lucide-react";
import { Image } from "@/components/ui/image";

const CHIP =
    "rounded-[4px] border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft";

function formatDate(value) {
    if (!value) return "";
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

export default function CertificatePreview({ draft }) {
    const skills = draft.skills.filter(Boolean);
    const issueDate = formatDate(draft.issueDate);
    const expiryDate = formatDate(draft.expiryDate);

    return (
        <article className="bg-obsidian px-5 py-8 sm:px-8 sm:py-10">
            <div className="flex flex-wrap gap-6">
                <div className="min-w-[220px] flex-1 basis-[300px]">
                    {draft.image.src.trim() ? (
                        <Image
                            src={draft.image.src.trim()}
                            alt={draft.image.alt.trim() || draft.title}
                            className="aspect-[4/3] w-full rounded-xl border border-line object-cover"
                        />
                    ) : (
                        <div className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-line">
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/60">
                                No certificate image
                            </span>
                        </div>
                    )}
                </div>

                <div className="min-w-[240px] flex-1 basis-[320px]">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                        {draft.category.trim() || "Certificate"}
                    </p>
                    <h1 className="mt-3 font-display text-[clamp(1.4rem,3.8vw,2.1rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
                        {draft.title.trim() || "Untitled certificate"}
                    </h1>
                    {draft.issuer.trim() && (
                        <p className="mt-2 text-sm text-ink-soft">Issued by {draft.issuer}</p>
                    )}

                    {draft.description.trim() && (
                        <p className="mt-4 text-sm leading-relaxed text-ink-soft">{draft.description}</p>
                    )}

                    {(issueDate || expiryDate || draft.credentialId.trim()) && (
                        <dl className="mt-5 space-y-2 border-t border-line pt-4">
                            {issueDate && (
                                <div className="flex flex-wrap gap-2">
                                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft/60">
                                        Issued
                                    </dt>
                                    <dd className="text-xs text-ink">{issueDate}</dd>
                                </div>
                            )}
                            {expiryDate && (
                                <div className="flex flex-wrap gap-2">
                                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft/60">
                                        Expires
                                    </dt>
                                    <dd className="text-xs text-ink">{expiryDate}</dd>
                                </div>
                            )}
                            {draft.credentialId.trim() && (
                                <div className="flex flex-wrap gap-2">
                                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft/60">
                                        Credential
                                    </dt>
                                    <dd className="break-all font-mono text-xs text-ink">{draft.credentialId}</dd>
                                </div>
                            )}
                        </dl>
                    )}

                    {skills.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-2">
                            {skills.map((skill, index) => (
                                <li key={`${skill}-${index}`} className={CHIP}>
                                    {skill}
                                </li>
                            ))}
                        </ul>
                    )}

                    {draft.verificationUrl.trim() && (
                        <span className="mt-5 inline-flex items-center gap-1.5 border-b border-amber/30 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                            Verify credential
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}