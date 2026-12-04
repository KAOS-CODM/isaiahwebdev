import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X as CloseIcon } from "lucide-react";
import { navItems, profile, socials } from "@/data/portfolio";
import SocialIcon from "./SocialIcon";

function isActivePath(pathname, to) {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Header() {
    const [open, setOpen] = useState(false);
    const [progress, setProgress] = useState(0);
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    useEffect(() => {
        let frame = 0;
        const update = () => {
            const doc = document.documentElement;
            const max = doc.scrollHeight - doc.clientHeight;
            setProgress(max > 0 ? Math.min(100, (doc.scrollTop / max) * 100) : 0);
        };
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [pathname]);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!open) return;
        const onKey = (event) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("keydown", onKey);
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = previous;
        };
    }, [open]);

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-obsidian/85 backdrop-blur-xl">
                <div className="container-x flex h-[72px] items-center justify-between gap-4">
                    <Link to="/" className="group flex items-center gap-3" aria-label="Isaiah Yemi Adelowo — home">
                        <span className="grid h-9 w-9 place-items-center rounded-[6px] border border-amber/40 font-display text-[13px] font-bold tracking-tight text-amber transition-colors duration-300 group-hover:border-amber group-hover:bg-amber group-hover:text-obsidian">
                            IA
                        </span>
                        <span className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-ink-soft sm:block">
                            Isaiah<span className="text-amber">.</span>dev
                        </span>
                    </Link>

                    <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-6">
                        {navItems.map((item) => {
                            const active = isActivePath(pathname, item.to);
                            return (
                                <Link
                                    key={item.to}
                                    to={item.to}
                                    aria-current={active ? "page" : undefined}
                                    className={`group flex min-h-[44px] items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] transition-colors duration-300 ${active ? "text-ink" : "text-ink-soft hover:text-ink"
                                        }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`h-1 w-1 transition-colors duration-300 ${active ? "bg-amber" : "bg-transparent group-hover:bg-ink-soft/60"
                                            }`}
                                    />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            to="/contact"
                            className="hidden min-h-[40px] items-center gap-2 rounded-full border border-amber/40 bg-amber/[0.06] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-gold transition-colors duration-300 hover:bg-amber hover:text-obsidian sm:inline-flex"
                        >
                            Let&rsquo;s talk
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setOpen((value) => !value)}
                            aria-expanded={open}
                            aria-controls="mobile-nav"
                            aria-label={open ? "Close menu" : "Open menu"}
                            className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition-colors duration-300 hover:border-amber/50 hover:text-amber lg:hidden"
                        >
                            {open ? (
                                <CloseIcon className="h-5 w-5" aria-hidden="true" />
                            ) : (
                                <Menu className="h-5 w-5" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="h-px w-full bg-line" aria-hidden="true">
                    <div
                        className="h-px bg-amber/70 transition-[width] duration-150 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </header>

            {open && (
                <div
                    id="mobile-nav"
                    className="fixed inset-x-0 bottom-0 top-[73px] z-40 overflow-y-auto overscroll-contain border-t border-line bg-obsidian lg:hidden"
                >
                    <div className="container-x flex min-h-full flex-col py-8">
                        <nav aria-label="Mobile" className="flex flex-col">
                            {navItems.map((item) => {
                                const active = isActivePath(pathname, item.to);
                                return (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        onClick={() => setOpen(false)}
                                        aria-current={active ? "page" : undefined}
                                        className="flex items-center justify-between border-b border-line py-5"
                                    >
                                        <span className="flex items-baseline gap-4">
                                            <span className="font-mono text-[10px] tracking-[0.24em] text-amber/80">
                                                {item.num}
                                            </span>
                                            <span
                                                className={`font-display text-2xl font-semibold tracking-[-0.02em] ${active ? "text-gold" : "text-ink"
                                                    }`}
                                            >
                                                {item.label}
                                            </span>
                                        </span>
                                        <ArrowUpRight className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="mt-auto pt-10">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                Reach me
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {socials.map((social) => (
                                    <a
                                        key={social.label}
                                        href={social.href}
                                        target={social.href.startsWith("http") ? "_blank" : undefined}
                                        rel="noreferrer noopener"
                                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold"
                                    >
                                        <SocialIcon name={social.icon} className="h-3.5 w-3.5" />
                                        {social.label}
                                    </a>
                                ))}
                            </div>
                            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft/60">
                                {profile.location} · {profile.availability}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}