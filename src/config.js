/**
 * Frontend configuration for the existing portfolio backend.
 *
 * Everything here is public, build-time configuration — no secrets. The
 * production API base URL is the deployed Node/MongoDB backend; it can be
 * overridden per environment with VITE_API_BASE_URL (staging, local, etc.).
 *
 * EmailJS values are public client identifiers (service ID, template ID and
 * public key). The private key is never used or stored in the frontend.
 */

const env = import.meta.env ?? {};

function trimTrailingSlash(value) {
    return String(value ?? "").replace(/\/+$/, "");
}

/** Existing backend API origin. */
export const API_BASE_URL = trimTrailingSlash(
    env.VITE_API_BASE_URL || "https://isaiahwebdev-api.onrender.com"
);

/**
 * Existing static site that hosts the portfolio's image files. The backend
 * returns some image paths relative (e.g. "images/recipe/home.jpeg"), which are
 * resolved against this origin.
 */
export const MEDIA_BASE_URL = trimTrailingSlash(
    env.VITE_MEDIA_BASE_URL || "https://isaiahweb.pages.dev"
);

/** Canonical origin used for canonical URLs, Open Graph and JSON-LD. */
export const SITE_URL = trimTrailingSlash(env.VITE_PUBLIC_SITE_URL || "https://isaiahweb.pages.dev");

/**
 * EmailJS public configuration for the contact form, matching the existing
 * portfolio's browser-side delivery.
 *
 * These are the existing site's public client identifiers — service ID,
 * template ID and public key. They are not credentials: the private key is never
 * used, stored or requested. The environment variables take precedence when the
 * build provides them; the values below are the working fallback so delivery
 * never depends on the build environment.
 */
export const EMAILJS = {
    serviceId: env.VITE_EMAILJS_SERVICE_ID || "service_1mcrapi",
    templateId: env.VITE_EMAILJS_TEMPLATE_ID || "template_8zmmn7o",
    publicKey: env.VITE_EMAILJS_PUBLIC_KEY || "BwFdGBA8RmEWbEL1Y",
};