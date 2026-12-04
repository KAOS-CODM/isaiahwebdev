/**
 * Content service — the only place the public pages read backend data.
 *
 * It maps the existing backend's response envelopes and field names onto the
 * shape this UI renders. Nothing here invents content: if a request fails the
 * caller gets an error and shows an unavailable state, never placeholder data.
 *
 * Public endpoints used (see the backend audit):
 *   GET /api/content/projects
 *   GET /api/content/services
 *   GET /api/content/services/:slug
 *   GET /api/content/certificates
 *   GET /api/content/certificates/:slug
 */

import { apiRequest, ApiError } from "./client";
import { MEDIA_BASE_URL } from "@/config";

export { ApiError };

/* ------------------------------------------------------------------ helpers */

function asText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function asList(value) {
  return Array.isArray(value) ? value : [];
}

function asStrings(value) {
  return asList(value).filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim());
}

/** Backend image paths can be relative to the existing static site. */
export function resolveMediaUrl(value) {
  const src = asText(value);
  if (!src) return null;
  if (/^(https?:)?\/\//i.test(src) || src.startsWith("data:")) return src;
  return `${MEDIA_BASE_URL}/${src.replace(/^\/+/, "")}`;
}

function mapImage(image, fallbackAlt) {
  const src = resolveMediaUrl(image?.src);
  if (!src) return null;
  return { src, alt: asText(image?.alt) || asText(fallbackAlt) };
}

function unwrap(payload, key) {
  const value = payload?.[key];
  if (value === undefined || value === null) {
    throw new ApiError(`The content service did not return "${key}".`, {
      status: 200,
      code: "INVALID_RESPONSE",
    });
  }
  return value;
}

function formatMonthYear(value) {
  const raw = asText(value);
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

/* ----------------------------------------------------------------- projects */

export function mapProject(raw) {
  const images = asList(raw?.images).map((image) => mapImage(image, raw?.title)).filter(Boolean);
  const primary = images[0] ?? null;

  return {
    slug: asText(raw?.slug),
    name: asText(raw?.title) || "Untitled project",
    category: asText(raw?.category) || "Project",
    description: asText(raw?.shortDescription) || asText(raw?.description),
    longDescription: asText(raw?.description),
    problemStatement: asText(raw?.problemStatement),
    solution: asText(raw?.solution),
    keyFeatures: asStrings(raw?.keyFeatures),
    technologies: asStrings(raw?.technologies),
    role: asText(raw?.role),
    developmentStatus: asText(raw?.developmentStatus),
    status: asText(raw?.status),
    featured: raw?.featured === true,
    order: Number.isFinite(raw?.order) ? raw.order : 0,
    site: asText(raw?.liveUrl) || asText(raw?.site) || null,
    github: asText(raw?.githubUrl) || asText(raw?.github) || null,
    images,
    image: primary?.src ?? null,
    alt: primary?.alt || asText(raw?.title),
  };
}

export async function listProjects() {
  const payload = await apiRequest("/api/content/projects");
  return asList(unwrap(payload, "projects"))
    .map(mapProject)
    .filter((project) => project.slug)
    .sort((a, b) => a.order - b.order);
}

/** No public JSON detail endpoint exists, so the slug is resolved from the collection. */
export async function getProject(slug) {
  const projects = await listProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

/* ----------------------------------------------------------------- services */

const SERVICE_ICON_HINTS = [
  ["debug", "bug"],
  ["fix", "bug"],
  ["frontend", "layout"],
  ["integration", "plug"],
  ["performance", "gauge"],
  ["ui", "sparkles"],
  ["maintenance", "wrench"],
  ["website", "code"],
];

function serviceIcon(raw) {
  const haystack = `${asText(raw?.slug)} ${asText(raw?.category)} ${asText(raw?.title)}`.toLowerCase();
  const match = SERVICE_ICON_HINTS.find(([needle]) => haystack.includes(needle));
  return match ? match[1] : "code";
}

/** Section types documented by backend/src/lib/services-schema.js. */
export const SECTION_TYPES = [
  "richText",
  "bulletList",
  "numberedList",
  "featureGrid",
  "technologyList",
  "deliverables",
  "callout",
  "image",
];

function mapSection(raw, index) {
  const type = asText(raw?.type);
  const content = raw?.content && typeof raw.content === "object" ? raw.content : {};

  return {
    id: asText(raw?.id) || `section-${index + 1}`,
    type,
    heading: asText(raw?.heading),
    intro: asText(raw?.intro),
    enabled: raw?.enabled !== false,
    order: Number.isFinite(raw?.order) ? raw.order : index,
    content: type === "image" ? { ...content, src: resolveMediaUrl(content.src) || "" } : content,
  };
}

export function mapService(raw) {
  const image = mapImage(raw?.image, raw?.title);
  const order = Number.isFinite(raw?.order) ? raw.order : 0;

  return {
    slug: asText(raw?.slug),
    title: asText(raw?.title) || "Service",
    category: asText(raw?.category) || "Service",
    index: String(order + 1).padStart(2, "0"),
    tagline: asText(raw?.category),
    icon: serviceIcon(raw),
    description: asText(raw?.shortDescription) || asText(raw?.description),
    longDescription: asText(raw?.description),
    deliverables: asStrings(raw?.deliverables),
    technologies: asStrings(raw?.technologies),
    sections: asList(raw?.sections)
      .map(mapSection)
      .filter((section) => section.enabled && section.type)
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)),
    image: image?.src ?? null,
    alt: image?.alt || asText(raw?.title),
    listings: asList(raw?.listings)
      .map((listing) => ({
        id: asText(listing?.id),
        platform: asText(listing?.platform),
        label: asText(listing?.label) || asText(listing?.platform),
        url: asText(listing?.url) || null,
        preferred: listing?.preferred === true,
        order: Number.isFinite(listing?.order) ? listing.order : 0,
      }))
      .filter((listing) => listing.url)
      .sort((a, b) => a.order - b.order),
    seo: {
      title: asText(raw?.seo?.metaTitle),
      description: asText(raw?.seo?.metaDescription),
      image: resolveMediaUrl(raw?.seo?.ogImage),
    },
    status: asText(raw?.status),
    order,
  };
}

export async function listServices() {
  const payload = await apiRequest("/api/content/services");
  return asList(unwrap(payload, "services"))
    .map(mapService)
    .filter((service) => service.slug)
    .sort((a, b) => a.order - b.order);
}

export async function getService(slug) {
  try {
    const payload = await apiRequest(`/api/content/services/${encodeURIComponent(slug)}`);
    const service = unwrap(payload, "service");
    return service ? mapService(service) : null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/* ------------------------------------------------------------- certificates */

export function mapCertificate(raw) {
  const image = mapImage(raw?.image, raw?.title);
  const verificationUrl = asText(raw?.verificationUrl) || null;

  return {
    slug: asText(raw?.slug),
    title: asText(raw?.title) || "Certificate",
    name: asText(raw?.title) || "Certificate",
    issuer: asText(raw?.issuer),
    description: asText(raw?.description),
    issueDate: asText(raw?.issueDate),
    expiryDate: asText(raw?.expiryDate),
    date: formatMonthYear(raw?.issueDate),
    expires: formatMonthYear(raw?.expiryDate),
    credentialId: asText(raw?.credentialId),
    category: asText(raw?.category),
    skills: asStrings(raw?.skills),
    image: image?.src ?? null,
    alt: image?.alt || asText(raw?.title),
    verificationUrl,
    verifyUrl: verificationUrl,
    displayOrder: Number.isFinite(raw?.displayOrder) ? raw.displayOrder : 0,
  };
}

export async function listCertificates() {
  const payload = await apiRequest("/api/content/certificates");
  return asList(unwrap(payload, "certificates"))
    .map(mapCertificate)
    .filter((certificate) => certificate.slug)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getCertificate(slug) {
  try {
    const payload = await apiRequest(`/api/content/certificates/${encodeURIComponent(slug)}`);
    const certificate = unwrap(payload, "certificate");
    return certificate ? mapCertificate(certificate) : null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}