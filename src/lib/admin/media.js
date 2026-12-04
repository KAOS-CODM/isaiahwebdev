/**
 * The upload endpoint's response shape is not documented in the frontend repo,
 * so read the image from the common envelope shapes it can return.
 */
export function normalizeUploadedImage(data) {
    const payload = (data && data.image) || (data && Array.isArray(data.images) ? data.images[0] : null) || data || {};
    return {
        src: payload.src || payload.url || payload.secure_url || "",
        alt: payload.alt || "",
        publicId: payload.publicId || payload.public_id || "",
    };
}

export function maxImagesFromConfig(config) {
    if (!config) return Infinity;
    const limit = Number(config.maxImagesPerProject);
    return Number.isFinite(limit) && limit > 0 ? limit : Infinity;
}

export function uploadsEnabled(config) {
    return !config || config.configured !== false;
}