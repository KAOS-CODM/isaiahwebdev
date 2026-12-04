export default function SectionLabel({ index, children }) {
    return (
        <div className="mb-8 flex items-center gap-3">
            <span className="h-1.5 w-1.5 bg-amber" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-amber">{index}</span>
            <span className="h-px w-8 bg-line" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-ink-soft">
                {children}
            </span>
        </div>
    );
}