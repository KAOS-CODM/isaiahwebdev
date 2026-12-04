import { useEffect, useState } from "react";
import { Award, ExternalLink, Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { getCertificate } from "@/api/content";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

/**
 * Certificate card. The list record renders immediately; opening the viewer
 * fetches the individual certificate endpoint for the full record.
 */
export default function CertificateCard({ certificate }) {
    const [open, setOpen] = useState(false);
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!open || detail) return;

        let active = true;
        setLoading(true);
        setFailed(false);

        getCertificate(certificate.slug)
            .then((record) => {
                if (!active) return;
                setDetail(record ?? certificate);
            })
            .catch(() => {
                if (active) setFailed(true);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [open, detail, certificate]);

    const view = detail ?? certificate;

    return (
        <article className="flex h-full flex-col rounded-xl border border-line bg-surface/40 p-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-dashed border-line bg-obsidian">
                {certificate.image ? (
                    <Image
                        src={certificate.image}
                        alt={certificate.alt || certificate.title}
                        fittingType="fit"
                        className="h-full w-full object-contain p-3"
                    />
                ) : (
                    <div className="grid h-full place-items-center text-center">
                        <div>
                            <Award className="mx-auto h-7 w-7 text-ink-soft/50" aria-hidden="true" />
                            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-soft/50">
                                No image supplied
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-amber/90">
                {certificate.issuer}
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                {certificate.title}
            </h3>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/70">
                {certificate.date}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{certificate.description}</p>

            <div className="mt-auto flex flex-wrap items-center gap-x-5 border-t border-line pt-3">
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber">
                        View certificate
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl border-line bg-surface text-ink">
                        <DialogHeader>
                            <DialogTitle className="font-display text-xl font-semibold tracking-[-0.02em]">
                                {view.title}
                            </DialogTitle>
                            <DialogDescription className="text-sm text-ink-soft">
                                {[view.issuer, view.date].filter(Boolean).join(" · ")}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="overflow-hidden rounded-lg border border-dashed border-line bg-obsidian">
                            {view.image ? (
                                <Image
                                    src={view.image}
                                    alt={view.alt || view.title}
                                    fittingType="fit"
                                    className="max-h-[60vh] w-full object-contain"
                                />
                            ) : (
                                <div className="grid min-h-[180px] place-items-center p-6 text-center">
                                    <div>
                                        <Award className="mx-auto h-8 w-8 text-ink-soft/50" aria-hidden="true" />
                                        <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-ink-soft">
                                            No certificate image has been supplied for this credential.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {loading && (
                            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/70">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                Loading full record
                            </p>
                        )}

                        {failed && !loading && (
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft/70">
                                The full record couldn’t be loaded — showing the published summary.
                            </p>
                        )}

                        <p className="text-sm leading-relaxed text-ink-soft">{view.description}</p>

                        {view.skills.length > 0 && (
                            <ul className="flex flex-wrap gap-1.5">
                                {view.skills.map((skill) => (
                                    <li
                                        key={skill}
                                        className="rounded-[3px] border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft"
                                    >
                                        {skill}
                                    </li>
                                ))}
                            </ul>
                        )}

                        <dl className="grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
                            {view.credentialId && (
                                <div>
                                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/70">
                                        Credential ID
                                    </dt>
                                    <dd className="mt-1 break-words text-ink">{view.credentialId}</dd>
                                </div>
                            )}
                            {view.expires && (
                                <div>
                                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/70">
                                        Expires
                                    </dt>
                                    <dd className="mt-1 text-ink">{view.expires}</dd>
                                </div>
                            )}
                        </dl>

                        {view.verificationUrl && (
                            <a
                                href={view.verificationUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:text-amber"
                            >
                                Verify credential
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        )}
                    </DialogContent>
                </Dialog>

                {certificate.verificationUrl && (
                    <a
                        href={certificate.verificationUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-ink"
                    >
                        Verify
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                )}
            </div>
        </article>
    );
}