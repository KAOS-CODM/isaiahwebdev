import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Eye, Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";
import { projectDraft } from "@/lib/admin/schema";
import AdminGate from "../AdminGate";
import AdminShell from "../AdminShell";
import ConfirmDialog from "../ConfirmDialog";
import ListToolbar from "../ListToolbar";
import ProjectPreview from "../previews/ProjectPreview";
import { EmptyState, ErrorState, InlineNotice, Spinner, StatusPill } from "../feedback";

const ACTION =
  "inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line px-2.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold disabled:opacity-40";

export default function ProjectsList() {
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
      const data = await adminApi.listProjects();
      setState({
        loading: false,
        error: "",
        items: Array.isArray(data && data.projects) ? data.projects : [],
      });
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setState({ loading: false, error: error.message || "Projects could not be loaded.", items: [] });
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

  const togglePublish = async (record) => {
    setBusySlug(record.slug);
    setNotice(null);
    try {
      const nextStatus = record.status === "published" ? "draft" : "published";
      if (nextStatus === "published") await adminApi.publishProject(record.slug);
      else await adminApi.unpublishProject(record.slug);
      setState((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.slug === record.slug ? { ...item, status: nextStatus } : item
        ),
      }));
      setNotice({
        tone: "success",
        text: nextStatus === "published" ? "Project published." : "Project unpublished.",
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
      await adminApi.deleteProject(confirm.slug);
      setState((current) => ({
        ...current,
        items: current.items.filter((item) => item.slug !== confirm.slug),
      }));
      setNotice({ tone: "success", text: "Project deleted." });
      setConfirm(null);
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The project could not be deleted." });
    } finally {
      setBusySlug("");
    }
  };

  return (
    <AdminGate>
      <AdminShell
        title="Projects"
        description="Every project in the content API, including drafts. Open a case study to edit it or preview the public page."
        breadcrumbs={[{ label: "Dashboard", to: "/admin/dashboard" }, { label: "Projects" }]}
        actions={
          <Link
            to="/admin/projects/new"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-amber px-4 text-xs font-medium text-obsidian transition-colors hover:bg-gold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New project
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
            noun="projects"
          />

          {state.loading ? (
            <div className="grid place-items-center rounded-xl border border-line py-20">
              <Spinner label="Loading projects…" />
            </div>
          ) : state.error ? (
            <ErrorState title="Projects could not be loaded" message={state.error} onRetry={load} />
          ) : state.items.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Projects created here are published to the same content API the public site reads."
              action={
                <Link
                  to="/admin/projects/new"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-amber px-5 text-sm font-medium text-obsidian transition-colors hover:bg-gold"
                >
                  Create the first project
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
              {filtered.map((project) => (
                <li
                  key={project.slug}
                  className="flex flex-col gap-3 rounded-xl border border-line bg-surface/30 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to="/admin/projects/$slug/edit"
                        params={{ slug: project.slug }}
                        className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-gold"
                      >
                        {project.title || project.slug}
                      </Link>
                      <StatusPill status={project.status} />
                      {project.featured === true && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-gold">
                          <Star className="h-2.5 w-2.5" aria-hidden="true" />
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-soft/60">
                      /{project.slug}
                      {project.category ? ` · ${project.category}` : ""} · order {Number(project.order) || 0}
                    </p>
                    {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                      <p className="mt-1.5 truncate text-xs text-ink-soft/80">
                        {project.technologies.slice(0, 6).join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreview(project)}
                      className={ACTION}
                    >
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(project)}
                      disabled={busySlug === project.slug}
                      className={ACTION}
                    >
                      {busySlug === project.slug ? (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : null}
                      {project.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <Link
                      to="/admin/projects/$slug/edit"
                      params={{ slug: project.slug }}
                      className={ACTION}
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirm(project)}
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

          <p className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-ink-soft/50">
            Project display order is edited inside each project — the API exposes no project reorder
            endpoint.
          </p>
        </div>
      </AdminShell>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-line bg-obsidian p-0">
          <DialogTitle className="sr-only">Project preview</DialogTitle>
          {preview && <ProjectPreview draft={projectDraft(preview)} />}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        title="Delete this project?"
        description={confirm ? `“${confirm.title || confirm.slug}” will be removed from the content API.` : ""}
        confirmLabel="Delete project"
        destructive
        busy={Boolean(busySlug)}
        onConfirm={remove}
        onCancel={() => setConfirm(null)}
      />
    </AdminGate>
  );
}