import { useEffect, useMemo, useState } from "react";
import { useAdminNavigate } from "@/lib/admin/useAdminNavigate";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";
import {
  PLATFORMS,
  emptyService,
  serviceDraft,
  servicePayload,
  servicePublishProblem,
  slugify,
  validateService,
} from "@/lib/admin/schema";
import { maxImagesFromConfig, uploadsEnabled } from "@/lib/admin/media";
import AdminShell from "../AdminShell";
import AdminGate from "../AdminGate";
import ConfirmDialog from "../ConfirmDialog";
import PreviewFrame from "../PreviewFrame";
import SectionBuilder from "../SectionBuilder";
import SingleImageField from "../SingleImageField";
import ServicePreview from "../previews/ServicePreview";
import { ErrorState, InlineNotice, Panel, Spinner, StatusPill } from "../feedback";
import { LinesField, SelectField, TextAreaField, TextField } from "../fields";
import { useUnsavedChanges } from "../useUnsavedChanges";

const ACTION =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold disabled:opacity-50";
const PRIMARY =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-amber px-5 text-xs font-medium text-obsidian transition-colors hover:bg-gold disabled:opacity-60";

export default function ServiceEditor({ mode = "create", slug }) {
  const isEdit = mode === "edit";
  const navigate = useAdminNavigate();
  const { expire } = useAdminSession();

  const [record, setRecord] = useState(null);
  const [draft, setDraft] = useState(emptyService);
  const [baseline, setBaseline] = useState(() => JSON.stringify(emptyService()));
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
        const data = await adminApi.getService(slug);
        if (!alive) return;
        const service = (data && data.service) || data;
        const next = serviceDraft(service);
        setRecord(service);
        setDraft(next);
        setBaseline(JSON.stringify(next));
      } catch (error) {
        if (!alive) return;
        if (error.status === 401) {
          expire();
          return;
        }
        setLoadError(error.message || "This service could not be loaded.");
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
    const nextErrors = validateService(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setNotice({ tone: "error", text: "Some fields need attention before this can be saved." });
      setView("edit");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const payload = servicePayload(draft, record);
      const result = isEdit
        ? await adminApi.updateService(slug, payload)
        : await adminApi.createService(payload);
      const saved = (result && result.service) || payload;
      const nextSlug = saved.slug || payload.slug;
      const nextDraft = { ...draft, slug: nextSlug, status: saved.status || draft.status };
      setDraft(nextDraft);
      setBaseline(JSON.stringify(nextDraft));
      setRecord({ ...(record || {}), ...payload, slug: nextSlug });
      setNotice({ tone: "success", text: isEdit ? "Service saved." : "Service created." });
      if (!isEdit) {
        navigate({ to: "/admin/services/$slug/edit", params: { slug: nextSlug } });
      }
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The service could not be saved." });
    } finally {
      setSaving(false);
    }
  };

  const changePublish = async (action) => {
    if (dirty) {
      setNotice({ tone: "error", text: "Save your changes before changing publication." });
      return;
    }
    if (action === "publish") {
      const problem = servicePublishProblem(draft);
      if (problem) {
        setNotice({ tone: "error", text: problem });
        return;
      }
    }
    setBusy(true);
    setNotice(null);
    try {
      if (action === "publish") await adminApi.publishService(slug);
      else await adminApi.unpublishService(slug);
      const next = { ...draft, status: action === "publish" ? "published" : "draft" };
      setDraft(next);
      setBaseline(JSON.stringify(next));
      setNotice({
        tone: "success",
        text: action === "publish" ? "Service published." : "Service unpublished.",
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

  const removeService = async () => {
    setBusy(true);
    try {
      await adminApi.deleteService(slug);
      setBaseline(JSON.stringify(draft));
      navigate({ to: "/admin/services", replace: true });
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The service could not be deleted." });
      setBusy(false);
      setConfirm(null);
    }
  };

  const cancel = () => {
    if (dirty) {
      setConfirm("discard");
      return;
    }
    navigate({ to: "/admin/services" });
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
        {saving ? "Saving…" : isEdit ? "Save changes" : "Create service"}
      </button>
    </>
  );

  return (
    <AdminGate>
      <AdminShell
        title={isEdit ? record?.title || "Edit service" : "New service"}
        description={
          isEdit
            ? "Edit the listing, the section blocks and the marketplace links."
            : "Build a service page from ordered sections and preview it live."
        }
        breadcrumbs={[
          { label: "Dashboard", to: "/admin/dashboard" },
          { label: "Services", to: "/admin/services" },
          { label: isEdit ? record?.title || "Edit service" : "New service" },
        ]}
        actions={actions}
      >
        {loading ? (
          <div className="grid place-items-center rounded-xl border border-line py-20">
            <Spinner label="Loading service…" />
          </div>
        ) : loadError ? (
          <ErrorState
            title="This service could not be loaded"
            message={loadError}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <div className="space-y-5">
            {notice && <InlineNotice tone={notice.tone}>{notice.text}</InlineNotice>}

            {view === "preview" ? (
              <PreviewFrame device={device} onDeviceChange={setDevice} dirty={dirty}>
                <ServicePreview draft={draft} />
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
                <Panel title="Basic information">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="service-title"
                      label="Title"
                      required
                      value={draft.title}
                      error={errors.title}
                      onChange={(event) => update("title", event.target.value)}
                    />
                    <div>
                      <TextField
                        id="service-slug"
                        label="Slug"
                        required
                        value={draft.slug}
                        error={errors.slug}
                        onChange={(event) => update("slug", event.target.value)}
                        hint="Used in the public service URL."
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
                      id="service-category"
                      label="Category"
                      value={draft.category}
                      onChange={(event) => update("category", event.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <TextAreaField
                        id="service-short-description"
                        label="Short description"
                        required
                        rows={2}
                        value={draft.shortDescription}
                        error={errors.shortDescription}
                        onChange={(event) => update("shortDescription", event.target.value)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <TextAreaField
                        id="service-description"
                        label="Main description"
                        rows={5}
                        value={draft.description}
                        onChange={(event) => update("description", event.target.value)}
                        hint="Blank lines start a new paragraph."
                      />
                    </div>
                  </div>
                </Panel>

                <Panel title="Service presentation">
                  <div className="grid gap-5">
                    <SingleImageField
                      idPrefix="service-image"
                      image={draft.image}
                      onChange={(image) => update("image", image)}
                      slug={draft.slug || slug}
                      collection="services"
                      uploadDisabled={!uploadsEnabled(mediaConfig)}
                      hint="Shown at the top of the public service page."
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <LinesField
                        id="service-technologies"
                        label="Technologies"
                        values={draft.technologies}
                        onChange={(values) => update("technologies", values)}
                      />
                      <LinesField
                        id="service-deliverables"
                        label="Deliverables"
                        values={draft.deliverables}
                        onChange={(values) => update("deliverables", values)}
                      />
                    </div>
                    <p className="text-xs leading-relaxed text-ink-soft/70">
                      These two lists are authoritative: the Technologies and Deliverables sections
                      below render them directly.
                    </p>
                  </div>
                </Panel>

                <Panel
                  title="Marketplace listings"
                  description="Publishing requires at least one listing with a URL and exactly one preferred listing."
                  aside={
                    <button
                      type="button"
                      onClick={() =>
                        update("listings", [
                          ...draft.listings,
                          {
                            id: `listing-${draft.listings.length + 1}`,
                            platform: "Freelancer",
                            label: "",
                            url: "",
                            preferred: draft.listings.length === 0,
                            order: draft.listings.length,
                          },
                        ])
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Add listing
                    </button>
                  }
                >
                  {draft.listings.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-ink-soft">
                      No marketplace listings yet.
                    </p>
                  ) : (
                    <ol className="space-y-3">
                      {draft.listings.map((listing, index) => (
                        <li key={listing.id || index} className="rounded-lg border border-line bg-obsidian p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <label className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-soft">
                              <input
                                type="radio"
                                name="preferred-listing"
                                checked={listing.preferred}
                                onChange={() =>
                                  update(
                                    "listings",
                                    draft.listings.map((entry, position) => ({
                                      ...entry,
                                      preferred: position === index,
                                    }))
                                  )
                                }
                                className="h-3.5 w-3.5 accent-amber"
                              />
                              Preferred listing
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                update(
                                  "listings",
                                  draft.listings.filter((_, position) => position !== index)
                                )
                              }
                              className="grid h-7 w-7 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:border-red-400/50 hover:text-red-300"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span className="sr-only">Remove listing {index + 1}</span>
                            </button>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <SelectField
                              id={`listing-platform-${index}`}
                              label="Platform"
                              value={listing.platform}
                              onChange={(event) =>
                                update(
                                  "listings",
                                  draft.listings.map((entry, position) =>
                                    position === index
                                      ? { ...entry, platform: event.target.value }
                                      : entry
                                  )
                                )
                              }
                              options={PLATFORMS}
                            />
                            <TextField
                              id={`listing-label-${index}`}
                              label="Label"
                              value={listing.label}
                              onChange={(event) =>
                                update(
                                  "listings",
                                  draft.listings.map((entry, position) =>
                                    position === index
                                      ? { ...entry, label: event.target.value }
                                      : entry
                                  )
                                )
                              }
                            />
                            <TextField
                              id={`listing-url-${index}`}
                              label="URL"
                              value={listing.url}
                              onChange={(event) =>
                                update(
                                  "listings",
                                  draft.listings.map((entry, position) =>
                                    position === index ? { ...entry, url: event.target.value } : entry
                                  )
                                )
                              }
                              placeholder="https://…"
                            />
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                  {errors.listings && (
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-red-300" role="alert">
                      {errors.listings}
                    </p>
                  )}
                </Panel>

                <Panel
                  title="Page sections"
                  description="The ordered blocks of the public service page. All eight types are supported."
                >
                  <SectionBuilder
                    sections={draft.sections}
                    onChange={(sections) => update("sections", sections)}
                    technologies={draft.technologies}
                    deliverables={draft.deliverables}
                  />
                </Panel>

                <Panel title="Search metadata">
                  <div className="grid gap-4">
                    <TextField
                      id="service-meta-title"
                      label="Meta title"
                      value={draft.seo.metaTitle}
                      onChange={(event) =>
                        update("seo", { ...draft.seo, metaTitle: event.target.value })
                      }
                    />
                    <TextAreaField
                      id="service-meta-description"
                      label="Meta description"
                      rows={2}
                      value={draft.seo.metaDescription}
                      onChange={(event) =>
                        update("seo", { ...draft.seo, metaDescription: event.target.value })
                      }
                    />
                    <TextField
                      id="service-og-image"
                      label="Social image URL"
                      value={draft.seo.ogImage}
                      onChange={(event) => update("seo", { ...draft.seo, ogImage: event.target.value })}
                      placeholder="https://…"
                    />
                  </div>
                </Panel>

                <Panel title="Publishing and organisation">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="service-status"
                      label="Publication status"
                      value={draft.status}
                      onChange={(event) => update("status", event.target.value)}
                      options={[
                        { value: "draft", label: "Draft" },
                        { value: "published", label: "Published" },
                      ]}
                    />
                    <TextField
                      id="service-order"
                      label="Display order"
                      type="number"
                      min="0"
                      value={draft.order}
                      onChange={(event) => update("order", Number(event.target.value) || 0)}
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                    <StatusPill status={draft.status} />
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-soft/60">
                      {dirty ? "Unsaved changes" : "All changes saved"}
                    </span>
                  </div>
                </Panel>

                {isEdit && (
                  <Panel title="Danger zone">
                    <button
                      type="button"
                      onClick={() => setConfirm("delete")}
                      className="inline-flex min-h-[42px] items-center rounded-full border border-red-500/40 px-4 text-xs text-red-300 transition-colors hover:bg-red-500/10"
                    >
                      Delete this service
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
        title="Delete this service?"
        description="The service is removed from the content API. This cannot be undone from the dashboard."
        confirmLabel="Delete service"
        destructive
        busy={busy}
        onConfirm={removeService}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === "discard"}
        title="Discard unsaved changes?"
        description="Your edits to this service have not been saved and will be lost."
        confirmLabel="Discard changes"
        destructive
        onConfirm={() => navigate({ to: "/admin/services" })}
        onCancel={() => setConfirm(null)}
      />
    </AdminGate>
  );
}