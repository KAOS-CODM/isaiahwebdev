import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Award, Briefcase, FolderOpen, Loader2 } from "lucide-react";
import AdminGate from "./AdminGate";
import AdminShell from "./AdminShell";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";

function StatCard({ label, value, to, icon: Icon }) {
    return (
        <Link
            to={to}
            className="group rounded-xl border border-line bg-surface/30 p-5 transition-colors hover:border-amber/40"
        >
            <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">{label}</p>
                <Icon
                    className="h-4 w-4 text-ink-soft/70 transition-colors group-hover:text-gold"
                    aria-hidden="true"
                />
            </div>
            <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">{value}</p>
        </Link>
    );
}

function DashboardSummary() {
    const { expire } = useAdminSession();
    const [stats, setStats] = useState({ projects: null, services: null, certificates: null });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function load() {
            setLoading(true);
            setError("");
            try {
                const [projects, services, certificates] = await Promise.all([
                    adminApi.listProjects(),
                    adminApi.listServices(),
                    adminApi.listCertificates(),
                ]);
                if (!active) return;
                setStats({
                    projects: projects?.projects?.length ?? 0,
                    services: services?.services?.length ?? 0,
                    certificates: certificates?.certificates?.length ?? 0,
                });
            } catch (requestError) {
                if (!active) return;
                if (requestError?.status === 401) {
                    expire();
                    return;
                }
                setError(requestError?.message || "Unable to load dashboard data.");
            } finally {
                if (active) setLoading(false);
            }
        }

        load();
        return () => {
            active = false;
        };
    }, [expire]);

    if (loading) {
        return (
            <div className="flex items-center gap-2 text-sm text-ink-soft">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Loading content summary.
            </div>
        );
    }

    if (error) {
        return (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-200">
                {error}
            </p>
        );
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Projects" value={stats.projects ?? "—"} to="/admin/projects" icon={FolderOpen} />
            <StatCard label="Services" value={stats.services ?? "—"} to="/admin/services" icon={Briefcase} />
            <StatCard
                label="Certificates"
                value={stats.certificates ?? "—"}
                to="/admin/certificates"
                icon={Award}
            />
        </div>
    );
}

export default function DashboardOverview() {
    return (
        <AdminGate>
            <AdminShell
                title="Dashboard"
                description="Overview of portfolio content managed through the admin API."
                breadcrumbs={[{ label: "Admin", to: "/admin/dashboard" }, { label: "Dashboard" }]}
            >
                <DashboardSummary />
            </AdminShell>
        </AdminGate>
    );
}
