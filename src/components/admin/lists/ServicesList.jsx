import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Eye, Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";
import { serviceDraft } from "@/lib/admin/schema";
import AdminGate from "../AdminGate";
import AdminShell from "../AdminShell";
import ConfirmDialog from "../ConfirmDialog";
import ListToolbar from "../ListToolbar";
import ServicePreview from "../previews/ServicePreview";
import { EmptyState, ErrorState, InlineNotice, Spinner, StatusPill } from "../feedback";

const ACTION =
    "inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line px-2.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold disabled:opacity-40";

export default function ServicesList() {
    const { expire } = useAdminSession();
    const [state, setState] = useState({ loading: true, error: "", items: [] });
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("all");
    const [preview, setPreview] = useState(null);
    const [confirm, setConfirm] = useState(null);
    const [busySlug, setBusySlug] = useState("");
    const [notice, setNotice] = useState(null);

    const load = useCallback(async () => {
        setState((current) => ({ ...current, loading: true, error: "" }));
        try {
            const data = await adminApi.listServices();
            setState({
                loading: false,
                error: "",
                items: Array.isArray(data && data.services) ? data.services : [],
            });
        } catch (error) {
            if (error.status === 401) {
                expire();
                return;
            }
            setState({ loading: false, error: error.message || "Services could not be loaded.", items: [] });
        }
    }, [expire]);

    useEffect(() => {
        load();
    }, [load]);

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();
        return state.items
            .filter((item) => status === "all" || (item.status || "draft") === status)
            .filter((item) => {
                if (!term) return true;
                return [item.title, item.slug, item.category, ...(item.technologies || [])]
                    .join(" ")
                    .toLowerCase()
                    .includes(term);
            })
            .sort(
                (a, b) =>
                    (Number(a.order) || 0) - (Number(b.order) || 0) ||
                    String(a.title || "").localeCompare(String(b.title || ""))
            );
    }, [state.items, query, status]);

    const canReorder = !query.trim() && status === "all";

    const move = async (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= filtered.length) return;
        const items = [...filtered];
        [items[index], items[target]] = [items[target], items[index]];
        setBusySlug("reorder");
        setNotice(null);
        try {
            await adminApi.reorderServices(items.map((item, position) => ({ slug: item.slug, order: position })));
            await load();
            setNotice({ tone: "success", text: "Service order updated." });
        } catch (error) {
            if (error.status === 401) {
                expire();
                return;
            }
            setNotice({ tone: "error", text: error.message || "The order could not be saved." });
        } finally {
            setBusySlug("");
        }
    };

    const togglePublish = async (record) => {
        setBusySlug(record.slug);
        setNotice(null);
        try {
            const nextStatus = record.status === "published" ? "draft" : "published";
            if (nextStatus === "published") await adminApi.publishService(record.slug);
            else await adminApi.unpublishService(record.slug);
            setState((current) => ({
                ...current,
                items: current.items.map((item) =>
                    item.slug === record.slug ? { ...item, status: nextStatus } : item
                ),
            }));
            setNotice({
                tone: "success",
                text: nextStatus === "published" ? "Service published." : "Service unpublished.",
            });
        } catch (error) {
            if (error.status === 401) {
                expire();
                return;
            }
            setNotice({ tone: "error", text: error.message || "Publication could not be changed." });
        } finally {
            setBusySlug("");
        }
    };

    const remove = async () => {
        if (!confirm) return;
        setBusySlug(confirm.slug);
        try {
            await adminApi.deleteService(confirm.slug);
            setState((current) => ({
                ...current,
                items: current.items.filter((item) => item.slug !== confirm.slug),
            }));
            setNotice({ tone: "success", text: "Service deleted." });
            setConfirm(null);
        } catch (error) {
            if (error.status === 401) {
                expire();
                return;
            }
            setNotice({ tone: "error", text: error.message || "The service could not be deleted." });
        } finally {
            setBusySlug("");
        }
    };

    return (
        <AdminGate>
            <AdminShell
                title="Services"
                description="Service pages, their marketplace listings and their section blocks. Publishing requires one preferred listing."
                breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Services" }]}
                actions={
                    <Link
                        to="/admin/services/new"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-amber px-4 text-xs font-medium text-obsidian transition-colors hover:bg-gold"
                    >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        New service
                    </Link>
                }
            >
                <div className="space-y-4">
                    {notice && <InlineNotice tone={notice.tone}>{notice.text}</InlineNotice>}

                    <ListToolbar
                        query={query}
                        onQueryChange={setQuery}
                        status={status}
                        onStatusChange={setStatus}
                        count={filtered.length}
                        noun="services"
                    />

                    {state.loading ? (
                        <div className="grid place-items-center rounded-xl border border-line py-20">
                            <Spinner label="Loading services…" />
                        </div>
                    ) : state.error ? (
                        <ErrorState title="Services could not be loaded" message={state.error} onRetry={load} />
                    ) : state.items.length === 0 ? (
                        <EmptyState
                            title="No services yet"
                            description="A service page is built from ordered sections and published to the content API."
                            action={
                                <Link
                                    to="/admin/services/new"
                                    className="inline-flex min-h-[44px] items-center rounded-full bg-amber px-5 text-sm font-medium text-obsidian transition-colors hover:bg-gold"
                                >
                                    Create the first service
                                </Link>
                            }
                        />
                    ) : filtered.length === 0 ? (
                        <EmptyState
                            title="Nothing matches this filter"
                            description="Try a different search term or publication status."
                            action={
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery("");
                                        setStatus("all");
                                    }}
                                    className="inline-flex min-h-[42px] items-center rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold"
                                >
                                    Clear filters
                                </button>
                            }
                        />
                    ) : (
                        <ul className="space-y-2.5">
                            {filtered.map((service, index) => {
                                const preferred = (service.listings || []).find((listing) => listing.preferred);
                                return (
                                    <li
                                        key={service.slug}
                                        className="flex flex-col gap-3 rounded-xl border border-line bg-surface/30 p-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    to="/admin/services/$slug/edit"
                                                    params={{ slug: service.slug }}
                                                    className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-gold"
                                                >
                                                    {service.title || service.slug}
                                                </Link>
                                                <StatusPill status={service.status} />
                                                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft/50">
                                                    order {Number(service.order) || 0}
                                                </span>
                                            </div>
                                            <p className="mt-1 truncate font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-soft/60">
                                                /{service.slug}
                                                {service.category ? ` · ${service.category}` : ""}
                                            </p>
                                            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-soft/80">
                                                {preferred ? (
                                                    <span className="inline-flex items-center gap-1 text-gold">
                                                        <Star className="h-3 w-3" aria-hidden="true" />
                                                        {preferred.platform}
                                                        {preferred.label ? ` · ${preferred.label}` : ""}
                                                    </span>
                                                ) : (
                                                    <span className="text-ink-soft/60">No preferred listing</span>
                                                )}
                                                <span className="text-ink-soft/40">·</span>
                                                <span>
                                                    {(service.listings || []).length} listing
                                                    {(service.listings || []).length === 1 ? "" : "s"}
                                                </span>
                                                <span className="text-ink-soft/40">·</span>
                                                <span>
                                                    {(service.sections || []).filter((section) => section.enabled !== false).length}{" "}
                                                    sections
                                                </span>
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => move(index, -1)}
                                                disabled={!canReorder || index === 0 || busySlug === "reorder"}
                                                className={ACTION}
                                                title={canReorder ? "Move up" : "Clear filters to reorder"}
                                            >
                                                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                                <span className="sr-only">Move service up</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => move(index, 1)}
                                                disabled={!canReorder || index === filtered.length - 1 || busySlug === "reorder"}
                                                className={ACTION}
                                                title={canReorder ? "Move down" : "Clear filters to reorder"}
                                            >
                                                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                                <span className="sr-only">Move service down</span>
                                            </button>
                                            <button type="button" onClick={() => setPreview(service)} className={ACTION}>
                                                <Eye className="h-3 w-3" aria-hidden="true" />
                                                Preview
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => togglePublish(service)}
                                                disabled={busySlug === service.slug}
                                                className={ACTION}
                                            >
                                                {busySlug === service.slug && (
                                                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                                )}
                                                {service.status === "published" ? "Unpublish" : "Publish"}
                                            </button>
                                            <Link
                                                to="/admin/services/$slug/edit"
                                                params={{ slug: service.slug }}
                                                className={ACTION}
                                            >
                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => setConfirm(service)}
                                                className={`${ACTION} hover:border-red-400/50 hover:text-red-300`}
                                            >
                                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                                Delete
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    {!canReorder && (
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-soft/50">
                            Clear search and status filters to reorder services.
                        </p>
                    )}
                </div>
            </AdminShell>

            <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
                <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-line bg-obsidian p-0">
                    <DialogTitle className="sr-only">Service preview</DialogTitle>
                    {preview && <ServicePreview draft={serviceDraft(preview)} />}
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={Boolean(confirm)}
                title="Delete this service?"
                description={confirm ? `“${confirm.title || confirm.slug}” will be removed from the content API.` : ""}
                confirmLabel="Delete service"
                destructive
                busy={Boolean(busySlug)}
                onConfirm={remove}
                onCancel={() => setConfirm(null)}
            />
        </AdminGate>
    );
}