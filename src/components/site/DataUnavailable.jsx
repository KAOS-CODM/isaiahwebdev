import { RefreshCw } from "lucide-react";

/**
 * Honest failure/empty state for content that comes from the live backend.
 * It never substitutes placeholder records — it says what happened and offers
 * a retry that re-runs the route loader.
 */
export default function DataUnavailable({
    title = "This content isn’t loading right now.",
    description = "The portfolio content service didn’t respond. Nothing here is cached or replaced with sample data — try again in a moment.",
    onRetry,
    className = "",
}) {
    return (
        <div
            className={`rounded-xl border border-dashed border-line bg-surface/30 p-8 text-center md:p-10 ${className}`}
        >
            <p className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">{title}</p>
            <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft">{description}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-amber/40 bg-amber/[0.06] px-5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold transition-colors hover:bg-amber hover:text-obsidian"
                >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Try again
                </button>
            )}
        </div>
    );
}