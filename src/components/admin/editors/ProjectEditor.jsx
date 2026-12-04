import { useEffect, useMemo, useState } from "react";
import { useAdminNavigate } from "@/lib/admin/useAdminNavigate";
import { Loader2 } from "lucide-react";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";
import {
  DEVELOPMENT_STATUSES,
  emptyProject,
  projectDraft,
  projectPayload,
  slugify,
  validateProject,
} from "@/lib/admin/schema";
import { maxImagesFromConfig, uploadsEnabled } from "@/lib/admin/media";
import AdminShell from "../AdminShell";
import AdminGate from "../AdminGate";
import ConfirmDialog from "../ConfirmDialog";
import ImageManager from "../ImageManager";
import PreviewFrame from "../PreviewFrame";
import ProjectPreview from "../previews/ProjectPreview";
import { ErrorState, InlineNotice, Panel, Spinner, StatusPill } from "../feedback";
import { LinesField, SelectField, TextAreaField, TextField, ToggleField } from "../fields";
import { useUnsavedChanges } from "../useUnsavedChanges";

const ACTION =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold disabled:opacity-50";
const PRIMARY =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-amber px-5 text-xs font-medium text-obsidian transition-colors hover:bg-gold disabled:opacity-60";

export default function ProjectEditor({ mode = "create", slug }) {
  const isEdit = mode === "edit";
  const navigate = useAdminNavigate();
  const { expire } = useAdminSession();

  const [record, setRecord] = useState(null);
  const [draft, setDraft] = useState(emptyProject);
  const [baseline, setBaseline] = useState(() => JSON.stringify(emptyProject()));
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [view, setView] = useState("edit");
  const [device, setDevice] = useState("desktop");
  const [mediaConfig, setMediaConfig] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);
  useUnsavedChanges(dirty);

  useEffect(() => {
    let alive = true;
    adminApi
      .mediaConfig()
      .then((config) => alive && setMediaConfig(config))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return undefined;
    let alive = true;
    setLoading(true);
    setLoadError("");
    (async () => {
      try {
        const data = await adminApi.getProject(slug);
        if (!alive) return;
        const project = (data && data.project) || data;
        const next = projectDraft(project);
        setRecord(project);
        setDraft(next);
        setBaseline(JSON.stringify(next));
      } catch (error) {
        if (!alive) return;
        if (error.status === 401) {
          expire();
          return;
        }
        setLoadError(error.message || "This project could not be loaded.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [isEdit, slug, expire]);

  const update = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const save = async () => {
    const nextErrors = validateProject(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setNotice({ tone: "error", text: "Some fields need attention before this can be saved." });
      setView("edit");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const payload = projectPayload(draft, record);
      const result = isEdit
        ? await adminApi.updateProject(slug, payload)
        : await adminApi.createProject(payload);
      const saved = (result && result.project) || payload;
      const nextSlug = saved.slug || payload.slug;
      const nextDraft = { ...draft, slug: nextSlug, status: saved.status || draft.status };
      setDraft(nextDraft);
      setBaseline(JSON.stringify(nextDraft));
      setRecord({ ...(record || {}), ...payload, slug: nextSlug });
      setNotice({ tone: "success", text: isEdit ? "Project saved." : "Project created." });
      if (!isEdit) {
        navigate({ to: "/admin/projects/$slug/edit", params: { slug: nextSlug } });
      }
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The project could not be saved." });
    } finally {
      setSaving(false);
    }
  };

  const changePublish = async (action) => {
    if (dirty) {
      setNotice({ tone: "error", text: "Save your changes before changing publication." });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      if (action === "publish") await adminApi.publishProject(slug);
      else await adminApi.unpublishProject(slug);
      const next = { ...draft, status: action === "publish" ? "published" : "draft" };
      setDraft(next);
      setBaseline(JSON.stringify(next));
      setNotice({
        tone: "success",
        text: action === "publish" ? "Project published." : "Project unpublished.",
      });
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "Publication could not be changed." });
    } finally {
      setBusy(false);
    }
  };

  const removeProject = async () => {
    setBusy(true);
    try {
      await adminApi.deleteProject(slug);
      setBaseline(JSON.stringify(draft));
      navigate({ to: "/admin/projects", replace: true });
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The project could not be deleted." });
      setBusy(false);
      setConfirm(null);
    }
  };

  const cancel = () => {
    if (dirty) {
      setConfirm("discard");
      return;
    }
    navigate({ to: "/admin/projects" });
  };

  const actions = (
    <>
      <button type="button" onClick={cancel} className={ACTION} disabled={saving}>
        Cancel
      </button>
      <button
        type="button"
        onClick={() => setView(view === "preview" ? "edit" : "preview")}
        className={ACTION}
        aria-pressed={view === "preview"}
      >
        {view === "preview" ? "Back to editor" : "Preview"}
      </button>
      {isEdit && (
        <button
          type="button"
          onClick={() => changePublish(draft.status === "published" ? "unpublish" : "publish")}
          className={ACTION}
          disabled={busy || saving}
        >
          {draft.status === "published" ? "Unpublish" : "Publish"}
        </button>
      )}
      <button type="button" onClick={save} className={PRIMARY} disabled={saving}>
        {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        {saving ? "Saving…" : isEdit ? "Save changes" : "Create project"}
      </button>
    </>
  );

  return (
    <AdminGate>
      <AdminShell
        title={isEdit ? record?.title || "Edit project" : "New project"}
        description={
          isEdit
            ? "Update the case study, its images and its publication state."
            : "Create a project and preview it exactly as the public site will render it."
        }
        breadcrumbs={[
          { label: "Dashboard", to: "/admin/dashboard" },
          { label: "Projects", to: "/admin/projects" },
          { label: isEdit ? record?.title || "Edit project" : "New project" },
        ]}
        actions={actions}
      >
        {loading ? (
          <div className="grid place-items-center rounded-xl border border-line py-20">
            <Spinner label="Loading project…" />
          </div>
        ) : loadError ? (
          <ErrorState
            title="This project could not be loaded"
            message={loadError}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <div className="space-y-5">
            {notice && <InlineNotice tone={notice.tone}>{notice.text}</InlineNotice>}

            {view === "preview" ? (
              <PreviewFrame device={device} onDeviceChange={setDevice} dirty={dirty}>
                <ProjectPreview draft={draft} />
              </PreviewFrame>
            ) : (
              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  save();
                }}
                noValidate
              >
                <Panel title="Basic information" description="What the project is and how it is listed.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="project-title"
                      label="Title"
                      required
                      value={draft.title}
                      error={errors.title}
                      onChange={(event) => update("title", event.target.value)}
                      placeholder="Project name"
                    />
                    <div>
                      <TextField
                        id="project-slug"
                        label="Slug"
                        required
                        value={draft.slug}
                        error={errors.slug}
                        onChange={(event) => update("slug", event.target.value)}
                        placeholder="project-name"
                        hint="Used in the public project URL."
                      />
                      <button
                        type="button"
                        onClick={() => update("slug", slugify(draft.title))}
                        className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-amber/80 hover:text-gold"
                      >
                        Generate from title
                      </button>
                    </div>
                    <TextField
                      id="project-category"
                      label="Category"
                      value={draft.category}
                      onChange={(event) => update("category", event.target.value)}
                      placeholder="Web application"
                    />
                    <TextField
                      id="project-role"
                      label="Role"
                      value={draft.role}
                      onChange={(event) => update("role", event.target.value)}
                      placeholder="Design and frontend development"
                    />
                    <div className="sm:col-span-2">
                      <TextAreaField
                        id="project-short-description"
                        label="Short description"
                        required
                        rows={3}
                        value={draft.shortDescription}
                        error={errors.shortDescription}
                        onChange={(event) => update("shortDescription", event.target.value)}
                        hint="Shown on cards and at the top of the case study."
                      />
                    </div>
                  </div>
                </Panel>

                <Panel title="Project story" description="The narrative the case study walks through.">
                  <div className="grid gap-4">
                    <TextAreaField
                      id="project-problem"
                      label="Problem statement"
                      rows={3}
                      value={draft.problemStatement}
                      onChange={(event) => update("problemStatement", event.target.value)}
                    />
                    <TextAreaField
                      id="project-solution"
                      label="Solution"
                      rows={3}
                      value={draft.solution}
                      onChange={(event) => update("solution", event.target.value)}
                    />
                    <LinesField
                      id="project-features"
                      label="Key features"
                      values={draft.keyFeatures}
                      onChange={(values) => update("keyFeatures", values)}
                      rows={4}
                    />
                  </div>
                </Panel>

                <Panel title="Technical information">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <LinesField
                      id="project-technologies"
                      label="Technologies"
                      values={draft.technologies}
                      onChange={(values) => update("technologies", values)}
                      rows={4}
                    />
                    <SelectField
                      id="project-development-status"
                      label="Development status"
                      value={draft.developmentStatus}
                      onChange={(event) => update("developmentStatus", event.target.value)}
                      options={[
                        { value: "", label: "Not set" },
                        ...DEVELOPMENT_STATUSES.map((status) => ({ value: status, label: status })),
                      ]}
                      hint="Separate from publication — a published project can still be in progress."
                    />
                  </div>
                </Panel>

                <Panel title="External links">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="project-live-url"
                      label="Live website URL"
                      value={draft.liveUrl}
                      error={errors.liveUrl}
                      onChange={(event) => update("liveUrl", event.target.value)}
                      placeholder="https://…"
                    />
                    <TextField
                      id="project-github-url"
                      label="Source code URL"
                      value={draft.githubUrl}
                      error={errors.githubUrl}
                      onChange={(event) => update("githubUrl", event.target.value)}
                      placeholder="https://github.com/…"
                    />
                  </div>
                </Panel>

                <Panel
                  title="Images"
                  description="Order matters: the first image is the featured image."
                >
                  <ImageManager
                    images={draft.images}
                    onChange={(images) => update("images", images)}
                    slug={draft.slug || slug}
                    maxImages={maxImagesFromConfig(mediaConfig)}
                    uploadDisabled={!uploadsEnabled(mediaConfig)}
                  />
                  {errors.images && (
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-red-300" role="alert">
                      {errors.images}
                    </p>
                  )}
                </Panel>

                <Panel title="Publishing and organisation">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="project-status"
                      label="Publication status"
                      value={draft.status}
                      onChange={(event) => update("status", event.target.value)}
                      options={[
                        { value: "draft", label: "Draft" },
                        { value: "published", label: "Published" },
                      ]}
                    />
                    <TextField
                      id="project-order"
                      label="Display order"
                      type="number"
                      min="0"
                      value={draft.order}
                      onChange={(event) => update("order", Number(event.target.value) || 0)}
                      hint="Lower numbers appear first."
                    />
                    <div className="sm:col-span-2">
                      <ToggleField
                        id="project-featured"
                        label="Featured project"
                        description="Featured projects are highlighted on the public home page."
                        checked={draft.featured}
                        onChange={(value) => update("featured", value)}
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                    <StatusPill status={draft.status} />
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-soft/60">
                      {dirty ? "Unsaved changes" : "All changes saved"}
                    </span>
                  </div>
                </Panel>

                {isEdit && (
                  <Panel title="Danger zone" description="Deleting removes the project from the CMS.">
                    <button
                      type="button"
                      onClick={() => setConfirm("delete")}
                      className="inline-flex min-h-[42px] items-center rounded-full border border-red-500/40 px-4 text-xs text-red-300 transition-colors hover:bg-red-500/10"
                    >
                      Delete this project
                    </button>
                  </Panel>
                )}
              </form>
            )}
          </div>
        )}
      </AdminShell>

      <ConfirmDialog
        open={confirm === "delete"}
        title="Delete this project?"
        description="The project is removed from the content API. This cannot be undone from the dashboard."
        confirmLabel="Delete project"
        destructive
        busy={busy}
        onConfirm={removeProject}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === "discard"}
        title="Discard unsaved changes?"
        description="Your edits to this project have not been saved and will be lost."
        confirmLabel="Discard changes"
        destructive
        onConfirm={() => navigate({ to: "/admin/projects" })}
        onCancel={() => setConfirm(null)}
      />
    </AdminGate>
  );
}