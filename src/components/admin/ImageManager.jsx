import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Star, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { adminApi } from "@/lib/admin/api";
import { normalizeUploadedImage } from "@/lib/admin/media";
import { TextField } from "./fields";
import { InlineNotice } from "./feedback";

/** Ordered project images: upload, edit alt text, reorder, remove, feature. */
export default function ImageManager({ images, onChange, slug, maxImages, uploadDisabled }) {
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(0);
    const [error, setError] = useState("");

    const limit = Number.isFinite(Number(maxImages)) ? Number(maxImages) : Infinity;
    const atLimit = images.length >= limit;
    const busy = uploading > 0;

    const update = (index, patch) =>
        onChange(images.map((image, position) => (position === index ? { ...image, ...patch } : image)));

    const remove = (index) => onChange(images.filter((_, position) => position !== index));

    const move = (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= images.length) return;
        const next = [...images];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };

    const upload = async (files) => {
        const list = Array.from(files || []);
        if (!list.length) return;
        setError("");
        setUploading(list.length);
        const added = [];
        try {
            for (const file of list) {
                const data = await adminApi.uploadImage(file, { slug, collection: "projects" });
                const image = normalizeUploadedImage(data);
                if (image.src) added.push(image);
            }
            if (added.length) onChange([...images, ...added]);
            else setError("The upload finished without returning an image URL.");
        } catch (uploadError) {
            setError(uploadError.message || "The image could not be uploaded.");
        } finally {
            setUploading(0);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    return (
        <div className="space-y-4">
            {images.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-ink-soft">
                    No images yet. Upload files or add an image URL.
                </p>
            ) : (
                <ol className="space-y-3">
                    {images.map((image, index) => (
                        <li key={`${image.src}-${index}`} className="rounded-lg border border-line bg-obsidian p-3">
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-md border border-line bg-surface sm:h-20 sm:w-28">
                                    {image.src ? (
                                        <Image src={image.src} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <span className="grid h-full place-items-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink-soft/60">
                                            No source
                                        </span>
                                    )}
                                    {index === 0 && (
                                        <span className="absolute left-1 top-1 inline-flex items-center gap-1 rounded-full bg-obsidian/90 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-gold">
                                            <Star className="h-2.5 w-2.5" aria-hidden="true" />
                                            Featured
                                        </span>
                                    )}
                                </div>

                                <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                                    <TextField
                                        id={`image-src-${index}`}
                                        label={`Image ${index + 1} source`}
                                        value={image.src}
                                        onChange={(event) => update(index, { src: event.target.value })}
                                        placeholder="https://…"
                                    />
                                    <TextField
                                        id={`image-alt-${index}`}
                                        label="Alternative text"
                                        value={image.alt}
                                        onChange={(event) => update(index, { alt: event.target.value })}
                                        placeholder="Describe the image"
                                    />
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-col sm:items-stretch">
                                    <button
                                        type="button"
                                        onClick={() => move(index, -1)}
                                        disabled={index === 0}
                                        className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-line px-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:text-gold disabled:opacity-40"
                                    >
                                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                        Up
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => move(index, 1)}
                                        disabled={index === images.length - 1}
                                        className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-line px-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:text-gold disabled:opacity-40"
                                    >
                                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                        Down
                                    </button>
                                    {index !== 0 && (
                                        <button
                                            type="button"
                                            onClick={() => move(index, -index)}
                                            className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-line px-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:text-gold"
                                        >
                                            <Star className="h-3 w-3" aria-hidden="true" />
                                            Feature
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-line px-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:border-red-400/50 hover:text-red-300"
                                    >
                                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                                        Remove
                                    </button>
                                </div>
                            </div>
                            {image.publicId && (
                                <p className="mt-2 truncate font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft/50">
                                    Asset: {image.publicId}
                                </p>
                            )}
                        </li>
                    ))}
                </ol>
            )}

            {error && <InlineNotice tone="error">{error}</InlineNotice>}
            {uploadDisabled && (
                <InlineNotice>
                    Uploads are not configured for this deployment — images can still be added by URL.
                </InlineNotice>
            )}

            <div className="flex flex-wrap items-center gap-2">
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    id="project-image-upload"
                    onChange={(event) => upload(event.target.files)}
                />
                <button
                    type="button"
                    onClick={() => inputRef.current && inputRef.current.click()}
                    disabled={busy || atLimit || uploadDisabled}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold disabled:opacity-50"
                >
                    {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {busy ? `Uploading ${uploading}…` : "Upload images"}
                </button>
                <button
                    type="button"
                    onClick={() => onChange([...images, { src: "", alt: "", publicId: "" }])}
                    disabled={atLimit}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line px-4 text-xs text-ink transition-colors hover:border-amber/50 hover:text-gold disabled:opacity-50"
                >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add by URL
                </button>
                {Number.isFinite(limit) && (
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-soft/60">
                        {images.length} of {limit} images
                    </span>
                )}
            </div>
            <p className="text-xs leading-relaxed text-ink-soft/70">
                Images save with the project. Removing one here detaches it from the project but does not
                delete the stored asset.
            </p>
        </div>
    );
}