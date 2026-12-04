import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Eye, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";
import { certificateDraft } from "@/lib/admin/schema";
import AdminGate from "../AdminGate";
import AdminShell from "../AdminShell";
import ConfirmDialog from "../ConfirmDialog";
import ListToolbar from "../ListToolbar";
import CertificatePreview from "../previews/CertificatePreview";
import { EmptyState, ErrorState, InlineNotice, Spinner, StatusPill } from "../feedback";

const ACTION =
  "inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line px-2.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold disabled:opacity-40";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export default function CertificatesList() {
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
      const data = await adminApi.listCertificates();
      setState({
        loading: false,
        error: "",
        items: Array.isArray(data && data.certificates) ? data.certificates : [],
      });
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setState({
        loading: false,
        error: error.message || "Certificates could not be loaded.",
        items: [],
      });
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
        return [item.title, item.slug, item.issuer, item.category, ...(item.skills || [])]
          .join(" ")
          .toLowerCase()
          .includes(term);
      })
      .sort(
        (a, b) =>
          (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0) ||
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
      await adminApi.reorderCertificates(
        items.map((item, position) => ({ slug: item.slug, order: position }))
      );
      await load();
      setNotice({ tone: "success", text: "Certificate order updated." });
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
      if (nextStatus === "published") await adminApi.publishCertificate(record.slug);
      else await adminApi.unpublishCertificate(record.slug);
      setState((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.slug === record.slug ? { ...item, status: nextStatus } : item
        ),
      }));
      setNotice({
        tone: "success",
        text: nextStatus === "published" ? "Certificate published." : "Certificate unpublished.",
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
      await adminApi.deleteCertificate(confirm.slug);
      setState((current) => ({
        ...current,
        items: current.items.filter((item) => item.slug !== confirm.slug),
      }));
      setNotice({ tone: "success", text: "Certificate deleted." });
      setConfirm(null);
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The certificate could not be deleted." });
    } finally {
      setBusySlug("");
    }
  };

  return (
    <AdminGate>
      <AdminShell
        title="Certificates"
        description="Professional credentials, their dates and their verification links."
        breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Certificates" }]}
        actions={
          <Link
            to="/admin/certificates/new"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-amber px-4 text-xs font-medium text-obsidian transition-colors hover:bg-gold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New certificate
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
            noun="certificates"
            placeholder="Search by title, issuer or skill"
          />

          {state.loading ? (
            <div className="grid place-items-center rounded-xl border border-line py-20">
              <Spinner label="Loading certificates…" />
            </div>
          ) : state.error ? (
            <ErrorState
              title="Certificates could not be loaded"
              message={state.error}
              onRetry={load}
            />
          ) : state.items.length === 0 ? (
            <EmptyState
              title="No certificates yet"
              description="A certificate needs an image or a verification URL to be published."
              action={
                <Link
                  to="/admin/certificates/new"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-amber px-5 text-sm font-medium text-obsidian transition-colors hover:bg-gold"
                >
                  Add the first certificate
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
              {filtered.map((certificate, index) => (
                <li
                  key={certificate.slug}
                  className="flex flex-col gap-3 rounded-xl border border-line bg-surface/30 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to="/admin/certificates/$slug/edit"
                        params={{ slug: certificate.slug }}
                        className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-gold"
                      >
                        {certificate.title || certificate.slug}
                      </Link>
                      <StatusPill status={certificate.status} />
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft/50">
                        order {Number(certificate.displayOrder) || 0}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-soft/60">
                      {certificate.issuer || "No issuer"}
                      {certificate.category ? ` · ${certificate.category}` : ""}
                    </p>
                    {(certificate.issueDate || certificate.expiryDate) && (
                      <p className="mt-1.5 text-xs text-ink-soft/80">
                        {certificate.issueDate ? `Issued ${formatDate(certificate.issueDate)}` : ""}
                        {certificate.issueDate && certificate.expiryDate ? " · " : ""}
                        {certificate.expiryDate ? `Expires ${formatDate(certificate.expiryDate)}` : ""}
                      </p>
                    )}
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
                      <span className="sr-only">Move certificate up</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={!canReorder || index === filtered.length - 1 || busySlug === "reorder"}
                      className={ACTION}
                      title={canReorder ? "Move down" : "Clear filters to reorder"}
                    >
                      <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">Move certificate down</span>
                    </button>
                    <button type="button" onClick={() => setPreview(certificate)} className={ACTION}>
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(certificate)}
                      disabled={busySlug === certificate.slug}
                      className={ACTION}
                    >
                      {busySlug === certificate.slug && (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      )}
                      {certificate.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <Link
                      to="/admin/certificates/$slug/edit"
                      params={{ slug: certificate.slug }}
                      className={ACTION}
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirm(certificate)}
                      className={`${ACTION} hover:border-red-400/50 hover:text-red-300`}
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!canReorder && (
            <p className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-soft/50">
              Clear search and status filters to reorder certificates.
            </p>
          )}
        </div>
      </AdminShell>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-line bg-obsidian p-0">
          <DialogTitle className="sr-only">Certificate preview</DialogTitle>
          {preview && <CertificatePreview draft={certificateDraft(preview)} />}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        title="Delete this certificate?"
        description={confirm ? `“${confirm.title || confirm.slug}” will be removed from the content API.` : ""}
        confirmLabel="Delete certificate"
        destructive
        busy={Boolean(busySlug)}
        onConfirm={remove}
        onCancel={() => setConfirm(null)}
      />
    </AdminGate>
  );
}