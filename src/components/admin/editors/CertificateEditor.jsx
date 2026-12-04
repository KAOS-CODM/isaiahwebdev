import { useEffect, useMemo, useState } from "react";
import { useAdminNavigate } from "@/lib/admin/useAdminNavigate";
import { Loader2 } from "lucide-react";
import { adminApi } from "@/lib/admin/api";
import { useAdminSession } from "@/lib/admin/AdminSession";
import {
  certificateDraft,
  certificatePayload,
  emptyCertificate,
  slugify,
  validateCertificate,
} from "@/lib/admin/schema";
import AdminShell from "../AdminShell";
import AdminGate from "../AdminGate";
import ConfirmDialog from "../ConfirmDialog";
import PreviewFrame from "../PreviewFrame";
import SingleImageField from "../SingleImageField";
import CertificatePreview from "../previews/CertificatePreview";
import { ErrorState, InlineNotice, Panel, Spinner, StatusPill } from "../feedback";
import { LinesField, SelectField, TextAreaField, TextField } from "../fields";
import { useUnsavedChanges } from "../useUnsavedChanges";

const ACTION =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold disabled:opacity-50";
const PRIMARY =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-amber px-5 text-xs font-medium text-obsidian transition-colors hover:bg-gold disabled:opacity-60";

export default function CertificateEditor({ mode = "create", slug }) {
  const isEdit = mode === "edit";
  const navigate = useAdminNavigate();
  const { expire } = useAdminSession();

  const [record, setRecord] = useState(null);
  const [draft, setDraft] = useState(emptyCertificate);
  const [baseline, setBaseline] = useState(() => JSON.stringify(emptyCertificate()));
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [view, setView] = useState("edit");
  const [device, setDevice] = useState("desktop");
  const [confirm, setConfirm] = useState(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== baseline, [draft, baseline]);
  useUnsavedChanges(dirty);

  useEffect(() => {
    if (!isEdit) return undefined;
    let alive = true;
    setLoading(true);
    setLoadError("");
    (async () => {
      try {
        const data = await adminApi.getCertificate(slug);
        if (!alive) return;
        const certificate = (data && data.certificate) || data;
        const next = certificateDraft(certificate);
        setRecord(certificate);
        setDraft(next);
        setBaseline(JSON.stringify(next));
      } catch (error) {
        if (!alive) return;
        if (error.status === 401) {
          expire();
          return;
        }
        setLoadError(error.message || "This certificate could not be loaded.");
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
    const nextErrors = validateCertificate(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setNotice({ tone: "error", text: "Some fields need attention before this can be saved." });
      setView("edit");
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const payload = certificatePayload(draft, record);
      const result = isEdit
        ? await adminApi.updateCertificate(slug, payload)
        : await adminApi.createCertificate(payload);
      const saved = (result && result.certificate) || payload;
      const nextSlug = saved.slug || payload.slug;
      const nextDraft = { ...draft, slug: nextSlug, status: saved.status || draft.status };
      setDraft(nextDraft);
      setBaseline(JSON.stringify(nextDraft));
      setRecord({ ...(record || {}), ...payload, slug: nextSlug });
      setNotice({ tone: "success", text: isEdit ? "Certificate saved." : "Certificate created." });
      if (!isEdit) {
        navigate({ to: "/admin/certificates/$slug/edit", params: { slug: nextSlug } });
      }
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The certificate could not be saved." });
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
      if (action === "publish") await adminApi.publishCertificate(slug);
      else await adminApi.unpublishCertificate(slug);
      const next = { ...draft, status: action === "publish" ? "published" : "draft" };
      setDraft(next);
      setBaseline(JSON.stringify(next));
      setNotice({
        tone: "success",
        text: action === "publish" ? "Certificate published." : "Certificate unpublished.",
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

  const removeCertificate = async () => {
    setBusy(true);
    try {
      await adminApi.deleteCertificate(slug);
      setBaseline(JSON.stringify(draft));
      navigate({ to: "/admin/certificates", replace: true });
    } catch (error) {
      if (error.status === 401) {
        expire();
        return;
      }
      setNotice({ tone: "error", text: error.message || "The certificate could not be deleted." });
      setBusy(false);
      setConfirm(null);
    }
  };

  const cancel = () => {
    if (dirty) {
      setConfirm("discard");
      return;
    }
    navigate({ to: "/admin/certificates" });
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
        {saving ? "Saving…" : isEdit ? "Save changes" : "Create certificate"}
      </button>
    </>
  );

  return (
    <AdminGate>
      <AdminShell
        title={isEdit ? record?.title || "Edit certificate" : "New certificate"}
        description={
          isEdit
            ? "Update the credential, its dates and its verification link."
            : "Add a credential and preview the public card before saving."
        }
        breadcrumbs={[
          { label: "Dashboard", to: "/admin/dashboard" },
          { label: "Certificates", to: "/admin/certificates" },
          { label: isEdit ? record?.title || "Edit certificate" : "New certificate" },
        ]}
        actions={actions}
      >
        {loading ? (
          <div className="grid place-items-center rounded-xl border border-line py-20">
            <Spinner label="Loading certificate…" />
          </div>
        ) : loadError ? (
          <ErrorState
            title="This certificate could not be loaded"
            message={loadError}
            onRetry={() => window.location.reload()}
          />
        ) : (
          <div className="space-y-5">
            {notice && <InlineNotice tone={notice.tone}>{notice.text}</InlineNotice>}

            {view === "preview" ? (
              <PreviewFrame device={device} onDeviceChange={setDevice} dirty={dirty}>
                <CertificatePreview draft={draft} />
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
                <Panel title="Certificate information">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="certificate-title"
                      label="Title"
                      required
                      value={draft.title}
                      error={errors.title}
                      onChange={(event) => update("title", event.target.value)}
                    />
                    <div>
                      <TextField
                        id="certificate-slug"
                        label="Slug"
                        required
                        value={draft.slug}
                        error={errors.slug}
                        onChange={(event) => update("slug", event.target.value)}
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
                      id="certificate-issuer"
                      label="Issuer"
                      required
                      value={draft.issuer}
                      error={errors.issuer}
                      onChange={(event) => update("issuer", event.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <TextAreaField
                        id="certificate-description"
                        label="Description"
                        rows={3}
                        value={draft.description}
                        onChange={(event) => update("description", event.target.value)}
                      />
                    </div>
                  </div>
                </Panel>

                <Panel title="Credential information">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="certificate-credential-id"
                      label="Credential ID"
                      value={draft.credentialId}
                      onChange={(event) => update("credentialId", event.target.value)}
                    />
                    <TextField
                      id="certificate-category"
                      label="Category"
                      value={draft.category}
                      onChange={(event) => update("category", event.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <LinesField
                        id="certificate-skills"
                        label="Skills"
                        values={draft.skills}
                        onChange={(values) => update("skills", values)}
                      />
                    </div>
                  </div>
                </Panel>

                <Panel title="Dates">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="certificate-issue-date"
                      label="Issue date"
                      type="date"
                      value={draft.issueDate}
                      onChange={(event) => update("issueDate", event.target.value)}
                    />
                    <TextField
                      id="certificate-expiry-date"
                      label="Expiry date"
                      type="date"
                      value={draft.expiryDate}
                      error={errors.expiryDate}
                      onChange={(event) => update("expiryDate", event.target.value)}
                      hint="Leave empty for credentials that do not expire."
                    />
                  </div>
                </Panel>

                <Panel
                  title="Certificate image"
                  description="Certificates use an image URL; uploads are not part of this workflow."
                >
                  <SingleImageField
                    idPrefix="certificate-image"
                    image={draft.image}
                    onChange={(image) => update("image", image)}
                    allowUpload={false}
                    hint="A full http(s) URL to the certificate artwork."
                  />
                </Panel>

                <Panel title="Verification">
                  <TextField
                    id="certificate-verification-url"
                    label="Verification URL"
                    value={draft.verificationUrl}
                    error={errors.verificationUrl}
                    onChange={(event) => update("verificationUrl", event.target.value)}
                    placeholder="https://…"
                    hint="A certificate needs an image or a verification URL."
                  />
                </Panel>

                <Panel title="Publishing and organisation">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="certificate-status"
                      label="Publication status"
                      value={draft.status}
                      onChange={(event) => update("status", event.target.value)}
                      options={[
                        { value: "draft", label: "Draft" },
                        { value: "published", label: "Published" },
                      ]}
                    />
                    <TextField
                      id="certificate-order"
                      label="Display order"
                      type="number"
                      min="0"
                      value={draft.displayOrder}
                      onChange={(event) => update("displayOrder", Number(event.target.value) || 0)}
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
                      Delete this certificate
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
        title="Delete this certificate?"
        description="The certificate is removed from the content API. This cannot be undone from the dashboard."
        confirmLabel="Delete certificate"
        destructive
        busy={busy}
        onConfirm={removeCertificate}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === "discard"}
        title="Discard unsaved changes?"
        description="Your edits to this certificate have not been saved and will be lost."
        confirmLabel="Discard changes"
        destructive
        onConfirm={() => navigate({ to: "/admin/certificates" })}
        onCancel={() => setConfirm(null)}
      />
    </AdminGate>
  );
}