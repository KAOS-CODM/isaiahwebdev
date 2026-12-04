import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { adminApi } from "@/lib/admin/api";
import { normalizeUploadedImage } from "@/lib/admin/media";
import { TextField } from "./fields";
import { InlineNotice } from "./feedback";

/** A single image (service cover, certificate artwork) with optional upload. */
export default function SingleImageField({
    idPrefix,
    image,
    onChange,
    slug,
    collection,
    allowUpload = true,
    uploadDisabled = false,
    hint,
}) {
    const inputRef = useRef(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const patch = (next) => onChange({ ...image, ...next });

    const upload = async (file) => {
        if (!file) return;
        setError("");
        setBusy(true);
        try {
            const data = await adminApi.uploadImage(file, { slug, collection });
            const uploaded = normalizeUploadedImage(data);
            if (!uploaded.src) {
                setError("The upload finished without returning an image URL.");
                return;
            }
            onChange({ ...uploaded, alt: image.alt || uploaded.alt });
        } catch (uploadError) {
            setError(uploadError.message || "The image could not be uploaded.");
        } finally {
            setBusy(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    return (
        <div className="space-y-3">
            <div className="overflow-hidden rounded-lg border border-line bg-obsidian">
                {image.src ? (
                    <Image src={image.src} alt={image.alt || ""} className="aspect-[16/9] w-full object-cover" />
                ) : (
                    <div className="grid aspect-[16/9] place-items-center px-4 text-center font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft/60">
                        No image selected
                    </div>
                )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                    id={`${idPrefix}-src`}
                    label="Image URL"
                    value={image.src}
                    onChange={(event) => patch({ src: event.target.value })}
                    placeholder="https://…"
                    hint={hint}
                />
                <TextField
                    id={`${idPrefix}-alt`}
                    label="Alternative text"
                    value={image.alt}
                    onChange={(event) => patch({ alt: event.target.value })}
                    placeholder="Describe the image"
                />
            </div>

            {error && <InlineNotice tone="error">{error}</InlineNotice>}

            {allowUpload && (
                <div className="flex flex-wrap items-center gap-2">
                    <input
                        ref={inputRef}
                        id={`${idPrefix}-upload`}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(event) => upload(event.target.files && event.target.files[0])}
                    />
                    <button
                        type="button"
                        onClick={() => inputRef.current && inputRef.current.click()}
                        disabled={busy || uploadDisabled}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold disabled:opacity-50"
                    >
                        {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {busy ? "Uploading…" : image.src ? "Replace image" : "Upload image"}
                    </button>
                    {image.src && (
                        <button
                            type="button"
                            onClick={() => onChange({ src: "", alt: image.alt, publicId: "" })}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line px-4 text-xs text-ink-soft transition-colors hover:border-red-400/50 hover:text-red-300"
                        >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Clear
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}