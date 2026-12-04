import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
    Award,
    Briefcase,
    ChevronRight,
    ExternalLink,
    FolderOpen,
    LayoutDashboard,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import { useAdminSession } from "@/lib/admin/AdminSession";

const NAV = [
    { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Projects", to: "/admin/projects", icon: FolderOpen },
    { label: "Services", to: "/admin/services", icon: Briefcase },
    { label: "Certificates", to: "/admin/certificates", icon: Award },
];

function isActive(pathname, to) {
    return pathname === to || pathname.startsWith(`${to}/`);
}

function NavLinks({ pathname, onNavigate }) {
    return (
        <ul className="space-y-1">
            {NAV.map((item) => {
                const active = isActive(pathname, item.to);
                const Icon = item.icon;
                return (
                    <li key={item.to}>
                        <Link
                            to={item.to}
                            onClick={onNavigate}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-200 ${active
                                    ? "bg-amber/10 text-gold"
                                    : "text-ink-soft hover:bg-surface hover:text-ink"
                                }`}
                        >
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{item.label}</span>
                            {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

function Brand() {
    return (
        <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-md border border-amber/30 bg-obsidian font-display text-sm font-bold text-amber">
                IA
            </span>
            <span className="leading-tight">
                <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                    isaiah.dev
                </span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-ink-soft/70">
                    Control room
                </span>
            </span>
        </Link>
    );
}

export default function AdminShell({ title, description, breadcrumbs = [], actions, children }) {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { username, logout } = useAdminSession();
    const [menuOpen, setMenuOpen] = useState(false);
    const [leaving, setLeaving] = useState(false);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (event) => {
            if (event.key === "Escape") setMenuOpen(false);
        };
        document.addEventListener("keydown", onKey);
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = previous;
        };
    }, [menuOpen]);

    const onLogout = async () => {
        setLeaving(true);
        await logout();
        navigate({ to: "/admin/login", replace: true });
    };

    const account = (
        <div className="border-t border-line px-3 py-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-soft/60">Signed in</p>
            <p className="mt-1 truncate text-sm text-ink">{username || "Administrator"}</p>
            <button
                type="button"
                onClick={onLogout}
                disabled={leaving}
                className="mt-3 inline-flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-line px-3 text-xs text-ink-soft transition-colors hover:border-amber/40 hover:text-gold disabled:opacity-60"
            >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {leaving ? "Signing out…" : "Sign out"}
            </button>
            <Link
                to="/"
                className="mt-2 inline-flex min-h-[36px] w-full items-center gap-2 rounded-lg px-3 text-[11px] text-ink-soft/70 transition-colors hover:text-gold"
            >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                View public site
            </Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-obsidian text-ink">
            <a href="#admin-main" className="skip-link">
                Skip to content
            </a>

            <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-surface/40 lg:flex">
                <div className="px-4 py-5">
                    <Brand />
                </div>
                <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 pb-4">
                    <p className="px-3 pb-2 font-mono text-[9px] uppercase tracking-[0.22em] text-ink-soft/50">
                        Manage
                    </p>
                    <NavLinks pathname={pathname} />
                </nav>
                {account}
            </aside>

            <div className="lg:pl-[264px]">
                <header className="sticky top-0 z-30 border-b border-line bg-obsidian">
                    <div className="mx-auto w-full max-w-[1200px] px-4 pb-4 pt-3 sm:px-6 sm:pt-4">
                        <div className="flex items-start gap-3">
                            <button
                                type="button"
                                onClick={() => setMenuOpen(true)}
                                aria-expanded={menuOpen}
                                aria-controls="admin-mobile-nav"
                                className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line text-ink lg:hidden"
                            >
                                <Menu className="h-4 w-4" aria-hidden="true" />
                                <span className="sr-only">Open admin navigation</span>
                            </button>

                            <div className="min-w-0 flex-1">
                                {breadcrumbs.length > 0 && (
                                    <nav aria-label="Breadcrumb" className="mb-1.5">
                                        <ol className="flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft/70">
                                            {breadcrumbs.map((crumb, index) => {
                                                const last = index === breadcrumbs.length - 1;
                                                return (
                                                    <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                                                        {crumb.to && !last ? (
                                                            <Link to={crumb.to} className="transition-colors hover:text-gold">
                                                                {crumb.label}
                                                            </Link>
                                                        ) : (
                                                            <span aria-current={last ? "page" : undefined} className={last ? "text-ink" : ""}>
                                                                {crumb.label}
                                                            </span>
                                                        )}
                                                        {!last && <ChevronRight className="h-2.5 w-2.5 text-ink-soft/40" aria-hidden="true" />}
                                                    </li>
                                                );
                                            })}
                                        </ol>
                                    </nav>
                                )}
                                <h1 className="truncate font-display text-[clamp(1.25rem,2.6vw,1.75rem)] font-semibold tracking-[-0.025em] text-ink">
                                    {title}
                                </h1>
                            </div>

                            {actions && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div>}
                        </div>
                        {description && (
                            <p className="mt-2 max-w-[70ch] text-[13px] leading-relaxed text-ink-soft">{description}</p>
                        )}
                    </div>
                </header>

                <main id="admin-main" className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
                    {children}
                </main>
            </div>

            {menuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden" id="admin-mobile-nav">
                    <button
                        type="button"
                        aria-label="Close admin navigation"
                        onClick={() => setMenuOpen(false)}
                        className="absolute inset-0 bg-black/70"
                    />
                    <div className="absolute inset-y-0 left-0 flex w-[min(320px,88vw)] flex-col border-r border-line bg-obsidian">
                        <div className="flex items-center justify-between px-4 py-4">
                            <Brand />
                            <button
                                type="button"
                                onClick={() => setMenuOpen(false)}
                                className="grid h-10 w-10 place-items-center rounded-lg border border-line text-ink"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                                <span className="sr-only">Close</span>
                            </button>
                        </div>
                        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 pb-4">
                            <NavLinks pathname={pathname} onNavigate={() => setMenuOpen(false)} />
                        </nav>
                        {account}
                    </div>
                </div>
            )}
        </div>
    );
}