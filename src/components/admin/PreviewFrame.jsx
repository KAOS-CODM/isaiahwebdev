import { Monitor, Smartphone, Tablet } from "lucide-react";

const DEVICES = [
    { id: "desktop", label: "Desktop", icon: Monitor, maxWidth: null },
    { id: "tablet", label: "Tablet", icon: Tablet, maxWidth: 820 },
    { id: "mobile", label: "Mobile", icon: Smartphone, maxWidth: 390 },
];

/**
 * The one preview surface shared by all three editors: it renders the live
 * editor state, flags unsaved changes and switches simulated widths.
 */
export default function PreviewFrame({ device, onDeviceChange, dirty, children }) {
    const active = DEVICES.find((entry) => entry.id === device) || DEVICES[0];

    return (
        <section className="overflow-hidden rounded-xl border border-line bg-surface/30">
            <header className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                    Public page preview
                </p>
                {dirty && (
                    <span className="rounded-full border border-amber/40 bg-amber/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-gold">
                        Unsaved changes
                    </span>
                )}
                <div
                    className="ml-auto flex items-center gap-1 rounded-lg border border-line p-0.5"
                    role="group"
                    aria-label="Preview width"
                >
                    {DEVICES.map((entry) => {
                        const Icon = entry.icon;
                        const selected = entry.id === active.id;
                        return (
                            <button
                                key={entry.id}
                                type="button"
                                onClick={() => onDeviceChange(entry.id)}
                                aria-pressed={selected}
                                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors ${selected ? "bg-amber/12 text-gold" : "text-ink-soft hover:text-ink"
                                    }`}
                            >
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                <span className="hidden sm:inline">{entry.label}</span>
                                <span className="sr-only sm:hidden">{entry.label}</span>
                            </button>
                        );
                    })}
                </div>
            </header>

            <div className="bg-obsidian px-3 py-4 sm:px-5 sm:py-6">
                <div
                    className="mx-auto w-full transition-[max-width] duration-300 ease-out"
                    style={{ maxWidth: active.maxWidth || "100%" }}
                >
                    <div className="overflow-hidden rounded-lg border border-line bg-obsidian">{children}</div>
                </div>
            </div>
        </section>
    );
}