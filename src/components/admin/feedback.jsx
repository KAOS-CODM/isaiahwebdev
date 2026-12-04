import { Loader2, AlertTriangle, Inbox } from "lucide-react";

export function Spinner({ label = "Loading…", className = "" }) {
    return (
        <div className={`flex items-center gap-3 text-ink-soft ${className}`} role="status">
            <Loader2 className="h-4 w-4 animate-spin text-amber" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">{label}</span>
        </div>
    );
}

export function StatusPill({ status }) {
    const published = status === "published";
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] ${published
                    ? "border-amber/40 bg-amber/10 text-gold"
                    : "border-line bg-surface text-ink-soft"
                }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${published ? "bg-amber" : "bg-ink-soft/60"}`}
                aria-hidden="true"
            />
            {published ? "Published" : "Draft"}
        </span>
    );
}

export function Panel({ title, description, children, aside, className = "" }) {
    return (
        <section className={`rounded-xl border border-line bg-surface/30 ${className}`}>
            {(title || aside) && (
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
                    <div className="min-w-0">
                        {title && (
                            <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="mt-1 max-w-[62ch] text-xs leading-relaxed text-ink-soft">{description}</p>
                        )}
                    </div>
                    {aside}
                </header>
            )}
            <div className="px-4 py-4 sm:px-5 sm:py-5">{children}</div>
        </section>
    );
}

export function EmptyState({ title, description, action }) {
    return (
        <div className="grid place-items-center rounded-xl border border-dashed border-line px-6 py-14 text-center">
            <Inbox className="h-6 w-6 text-ink-soft/50" aria-hidden="true" />
            <p className="mt-4 font-display text-base font-semibold text-ink">{title}</p>
            {description && (
                <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-soft">{description}</p>
            )}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function ErrorState({ title = "Something went wrong", message, onRetry }) {
    return (
        <div
            role="alert"
            className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-5 py-6 text-center"
        >
            <AlertTriangle className="mx-auto h-5 w-5 text-red-300" aria-hidden="true" />
            <p className="mt-3 font-display text-[15px] font-semibold text-ink">{title}</p>
            {message && <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft">{message}</p>}
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex min-h-[40px] items-center rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold"
                >
                    Try again
                </button>
            )}
        </div>
    );
}

export function InlineNotice({ tone = "info", children }) {
    const classes =
        tone === "success"
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
            : tone === "error"
                ? "border-red-500/30 bg-red-500/10 text-red-200"
                : "border-line bg-obsidian text-ink-soft";
    return (
        <p role="status" className={`rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed ${classes}`}>
            {children}
        </p>
    );
}