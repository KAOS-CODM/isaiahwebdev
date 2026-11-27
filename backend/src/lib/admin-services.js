/**
 * Validation and document building for admin Services writes.
 *
 * All user-supplied fields are explicitly checked before they reach MongoDB.
 * Listing URLs accept any valid HTTP(S) destination: Phase 1 deliberately does
 * not apply a marketplace domain allowlist.
 */

'use strict';

const { randomUUID } = require('node:crypto');
const { HttpError } = require('./errors');
const schema = require('./services-schema');

const { asText } = (() => ({
  asText(value) {
    return typeof value === 'string' ? value.trim() : '';
  },
}))();

function deriveSlug(input = {}) {
  const explicit = asText(input.slug);
  if (explicit) return explicit;
  return schema.slugify(input.title);
}

/**
 * Throw the standard validation error when the payload is invalid.
 * @param {unknown} input
 * @param {{ existing?: object, requirePublishedReady?: boolean }} [options]
 */
function assertValidServiceInput(input, options = {}) {
  const errors = schema.validateServiceInput(input, options);
  if (errors.length) {
    throw new HttpError(400, 'VALIDATION_ERROR', errors.join(' '));
  }
}

/** Ensure every listing has a stable, storage-safe id. */
function withListingIds(listings = [], existingListings = []) {
  const previous = new Map();
  for (const listing of existingListings) {
    if (listing && typeof listing === 'object' && listing.id && listing.url) {
      previous.set(schema.normalizeListings([listing])[0].url, listing.id);
    }
  }

  return (Array.isArray(listings) ? listings : []).map((listing, index) => {
    const normalized = schema.normalizeListings([listing])[0] || {};
    const key = normalized.url;
    const preservedId = asText(listing && listing.id) || previous.get(key) || '';
    return {
      id: (preservedId || randomUUID()).slice(0, schema.LIMITS.listingId),
      platform: normalized.platform,
      label: normalized.label,
      url: normalized.url,
      preferred: normalized.preferred === true,
      order: Number.isFinite(Number(listing && listing.order))
        ? Math.max(0, Math.floor(Number(listing.order)))
        : index,
    };
  });
}

function cleanStringList(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const result = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const text = item.trim();
    if (!text || seen.has(text) || text.length > schema.LIMITS.listItem) continue;
    seen.add(text);
    result.push(text);
    if (result.length >= schema.LIMITS.listCount) break;
  }
  return result;
}

function cleanImage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const src = asText(value.src);
  if (!src || !schema.isSafeImageSrc(src)) return null;
  const image = { src, alt: asText(value.alt).slice(0, schema.LIMITS.imageAlt) };
  const publicId = asText(value.publicId);
  if (publicId) image.publicId = publicId.slice(0, schema.LIMITS.publicId);
  return image;
}

function cleanSeo(value) {
  const raw = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const ogImage = asText(raw.ogImage);
  return {
    metaTitle: asText(raw.metaTitle).slice(0, schema.LIMITS.metaTitle),
    metaDescription: asText(raw.metaDescription).slice(0, schema.LIMITS.metaDescription),
    ogImage: schema.isSafeImageSrc(ogImage) ? ogImage : '',
  };
}

/**
 * Build the canonical MongoDB document.
 *
 * @param {object} input - Admin payload.
 * @param {{ existing?: object, order?: number, isCreate?: boolean }} [options]
 * @returns {object}
 */
function buildServiceDoc(input = {}, options = {}) {
  const existing = options.existing && typeof options.existing === 'object' ? options.existing : {};
  const now = new Date().toISOString();
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const slug = deriveSlug({ ...existing, ...raw });
  const description = asText(raw.description !== undefined ? raw.description : existing.description);
  const shortDescription =
    asText(
      raw.shortDescription !== undefined ? raw.shortDescription : existing.shortDescription
    ) || description.slice(0, schema.LIMITS.shortDescription);

  const rawListings =
    raw.listings !== undefined ? raw.listings : existing.listings || [];
  const rawSections =
    raw.sections !== undefined ? raw.sections : existing.sections || [];
  const rawImage = raw.image !== undefined ? raw.image : existing.image || null;
  const rawSeo = raw.seo !== undefined ? raw.seo : existing.seo || {};

  const status =
    raw.status !== undefined
      ? asText(raw.status)
      : existing.status !== undefined
        ? asText(existing.status)
        : schema.DEFAULT_STATUS;

  const doc = {
    slug,
    title: asText(raw.title !== undefined ? raw.title : existing.title),
    shortDescription: shortDescription.slice(0, schema.LIMITS.shortDescription),
    description: description.slice(0, schema.LIMITS.description),
    category: asText(raw.category !== undefined ? raw.category : existing.category).slice(
      0,
      schema.LIMITS.category
    ),
    deliverables: cleanStringList(
      raw.deliverables !== undefined ? raw.deliverables : existing.deliverables
    ),
    technologies: cleanStringList(
      raw.technologies !== undefined ? raw.technologies : existing.technologies
    ),
    image: cleanImage(rawImage),
    seo: cleanSeo(rawSeo),
    sections: schema.normalizeSections(rawSections),
    listings: withListingIds(rawListings, existing.listings),
    status: schema.STATUSES.includes(status) ? status : schema.DEFAULT_STATUS,
    order: Number.isFinite(Number(options.order))
      ? Math.max(0, Math.floor(Number(options.order)))
      : Number.isFinite(Number(existing.order))
        ? Math.max(0, Math.floor(Number(existing.order)))
        : 0,
    createdAt: asText(existing.createdAt) || now,
    updatedAt: now,
  };

  // Server-owned fields are never accepted from a client payload.
  delete doc._id;
  return doc;
}

/** Validate that a stored service satisfies all publication requirements. */
function assertPublishable(service) {
  assertValidServiceInput(service, {
    existing: service,
    requirePublishedReady: true,
  });
}

/** Public JSON projection: no internal ids, storage metadata or drafts. */
function toApiService(service) {
  if (!service || service.status !== schema.PUBLISHED_STATUS) return null;
  const normalized = schema.normalizeService(service);
  return {
    slug: normalized.slug,
    title: normalized.title,
    shortDescription: normalized.shortDescription,
    description: normalized.description,
    category: normalized.category,
    deliverables: normalized.deliverables,
    technologies: normalized.technologies,
    sections: normalized.sections
      .slice()
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
      .map((section) => ({
        id: section.id,
        type: section.type,
        heading: section.heading,
        intro: section.intro,
        enabled: section.enabled,
        order: section.order,
        content: section.content,
      })),
    image: normalized.image
      ? { src: normalized.image.src, alt: normalized.image.alt }
      : null,
    seo: normalized.seo,
    listings: normalized.listings.map((listing) => ({
      id: listing.id,
      platform: listing.platform,
      label: listing.label,
      url: listing.url,
      preferred: listing.preferred,
      order: listing.order,
    })),
    status: PUBLISHED_STATUS,
    order: normalized.order,
  };
}

const PUBLISHED_STATUS = schema.PUBLISHED_STATUS;

module.exports = {
  deriveSlug,
  assertValidServiceInput,
  buildServiceDoc,
  assertPublishable,
  toApiService,
  validateServiceInput: schema.validateServiceInput,
};
