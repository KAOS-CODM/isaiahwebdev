import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";
import { navItems, profile } from "@/data/portfolio";

function LocalTime() {
    const [time, setTime] = useState("");

    useEffect(() => {
        const format = () =>
            new Intl.DateTimeFormat("en-GB", {
                timeZone: profile.timezone,
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
            }).format(new Date());

        setTime(format());
        const interval = setInterval(() => setTime(format()), 30000);
        return () => clearInterval(interval);
    }, []);

    return <span>{time ? `${time} WAT` : "WAT"}</span>;
}

export default function Footer() {
    return (
        <footer className="border-t border-line bg-obsidian">
            <div className="container-x py-10">
                <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_0.6fr] md:items-start">
                    <div>
                        <Link to="/" className="inline-flex items-center gap-3">
                            <span className="grid h-9 w-9 place-items-center rounded-[6px] border border-amber/40 font-display text-[13px] font-bold text-amber">
                                IA
                            </span>
                            <span className="font-display text-sm font-semibold tracking-[-0.01em] text-ink">
                                {profile.name}
                            </span>
                        </Link>
                        <p className="mt-4 max-w-[34ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-ink-soft/60">
                            {profile.role} · {profile.location}
                        </p>
                    </div>

                    <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.to}
                                to={item.to}
                                className="inline-flex min-h-[32px] items-center font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-gold"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="md:text-right">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft/60">
                            Local time
                        </p>
                        <p className="mt-1.5 font-mono text-[13px] text-ink">
                            <LocalTime />
                        </p>
                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
                        >
                            Back to top
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/60">
                        © {new Date().getFullYear()} {profile.name}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft/60">
                        Designed &amp; built by hand
                    </p>
                </div>
            </div>
        </footer>
    );
}