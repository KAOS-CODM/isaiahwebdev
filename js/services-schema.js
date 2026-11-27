/**
 * services-schema.js
 * Dependency-free Services contract used by the public frontend.
 *
 * The backend is independently deployed, so it keeps an equivalent CommonJS
 * copy under backend/src/lib/services-schema.js. Tests compare both
 * implementations against the same fixtures to prevent contract drift.
 */

export const DEFAULT_SITE_URL = 'https://isaiahweb.pages.dev';
export const DEFAULT_STATUS = 'draft';
export const PUBLISHED_STATUS = 'published';
export const STATUSES = Object.freeze([DEFAULT_STATUS, PUBLISHED_STATUS]);
export const PLATFORMS = Object.freeze(['Freelancer', 'Upwork', 'Fiverr', 'Other']);
export const SECTION_TYPES = Object.freeze([
  'richText',
  'bulletList',
  'numberedList',
  'featureGrid',
  'technologyList',
  'deliverables',
  'callout',
  'image',
]);
export const SECTION_STYLES = Object.freeze(['info', 'highlight', 'note']);
export const SECTION_ICONS = Object.freeze([
  'fa-check',
  'fa-code',
  'fa-cogs',
  'fa-database',
  'fa-laptop-code',
  'fa-mobile-alt',
  'fa-rocket',
  'fa-server',
  'fa-star',
  'fa-tools',
]);

export const LIMITS = Object.freeze({
  slug: 100,
  title: 200,
  shortDescription: 500,
  description: 10000,
  category: 100,
  listItem: 200,
  listCount: 50,
  imageSrc: 2048,
  imageAlt: 300,
  publicId: 512,
  metaTitle: 200,
  metaDescription: 500,
  listingCount: 20,
  listingLabel: 200,
  listingUrl: 2048,
  listingId: 80,
  order: 1000000,
  sectionCount: 20,
  sectionId: 80,
  sectionHeading: 200,
  sectionIntro: 500,
  sectionText: 4000,
  sectionListItem: 200,
  sectionListCount: 30,
  sectionFeatureCount: 20,
  sectionFeatureTitle: 200,
  sectionFeatureDescription: 500,
  sectionImageSrc: 2048,
  sectionImageAlt: 300,
  sectionCaption: 300,
});

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LISTING_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const SECTION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

function asText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function asList(value, maxLength, maxItems) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const result = [];
  for (const item of value) {
    const text = asText(item);
    if (!text || seen.has(text) || text.length > maxLength) continue;
    seen.add(text);
    result.push(text);
    if (result.length >= maxItems) break;
  }
  return result;
}

function asOrder(value, fallback = 0) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > LIMITS.order) return fallback;
  return Math.floor(number);
}

/** URL-safe slug from arbitrary text. */
export function slugify(value) {
  return asText(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, '');
}

export function isValidSlug(value) {
  const slug = asText(value);
  return slug.length > 0 && slug.length <= LIMITS.slug && SLUG_PATTERN.test(slug);
}

/** Strict http(s) validation for marketplace and metadata URLs. */
export function isValidUrl(value) {
  const text = asText(value);
  if (!text || text.length > LIMITS.listingUrl) return false;
  try {
    const parsed = new URL(text);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Images may be http(s) URLs or root-relative paths on the frontend. */
export function isSafeImageSrc(value) {
  const text = asText(value);
  if (!text || text.length > LIMITS.imageSrc) return false;
  if (isValidUrl(text)) return true;
  return text.startsWith('/') && !text.startsWith('//');
}

export function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizedPlatform(value) {
  const text = asText(value);
  return PLATFORMS.includes(text) ? text : 'Other';
}

function normalizedListing(input, index) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const id = asText(raw.id) || `listing-${index + 1}`;
  return {
    id: id.slice(0, LIMITS.listingId),
    platform: normalizedPlatform(raw.platform),
    label: asText(raw.label).slice(0, LIMITS.listingLabel),
    url: isValidUrl(raw.url) ? asText(raw.url) : '',
    preferred: raw.preferred === true,
    order: asOrder(raw.order, index),
  };
}

export function normalizeListings(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, LIMITS.listingCount).map(normalizedListing);
}

function asSectionText(value, maxLength) {
  return asText(value).slice(0, maxLength);
}

function normalizedSectionContent(type, value) {
  const raw = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  if (type === 'richText' || type === 'callout') {
    const content = { text: asSectionText(raw.text, LIMITS.sectionText) };
    if (type === 'callout') {
      content.style = SECTION_STYLES.includes(asText(raw.style)) ? asText(raw.style) : 'info';
    }
    return content;
  }
  if (type === 'bulletList' || type === 'numberedList') {
    return { items: asList(raw.items, LIMITS.sectionListItem, LIMITS.sectionListCount) };
  }
  if (type === 'featureGrid') {
    const items = Array.isArray(raw.items) ? raw.items : [];
    return {
      items: items.slice(0, LIMITS.sectionFeatureCount).map((item) => {
        const feature = item && typeof item === 'object' && !Array.isArray(item) ? item : {};
        const result = {
          title: asSectionText(feature.title, LIMITS.sectionFeatureTitle),
          description: asSectionText(feature.description, LIMITS.sectionFeatureDescription),
          icon: SECTION_ICONS.includes(asText(feature.icon)) ? asText(feature.icon) : '',
        };
        return result;
      }),
    };
  }
  if (type === 'image') {
    const src = asText(raw.src);
    return {
      src: isSafeImageSrc(src) ? src : '',
      alt: asSectionText(raw.alt, LIMITS.sectionImageAlt),
      caption: asSectionText(raw.caption, LIMITS.sectionCaption),
    };
  }
  return {};
}

function normalizedSection(input, index, usedIds) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const type = SECTION_TYPES.includes(asText(raw.type)) ? asText(raw.type) : '';
  if (!type) return null;

  let id = asText(raw.id);
  if (!SECTION_ID_PATTERN.test(id)) id = `section-${index + 1}`;
  while (usedIds.has(id)) id = `${id}-${index + 1}`;
  usedIds.add(id);

  return {
    id: id.slice(0, LIMITS.sectionId),
    type,
    heading: asSectionText(raw.heading, LIMITS.sectionHeading),
    intro: asSectionText(raw.intro, LIMITS.sectionIntro),
    enabled: raw.enabled !== false,
    order: asOrder(raw.order, index),
    content: normalizedSectionContent(type, raw.content),
  };
}

/** Normalize custom content sections. Unknown types are dropped, never guessed. */
export function normalizeSections(value) {
  if (!Array.isArray(value)) return [];
  const usedIds = new Set();
  const result = [];
  for (const [index, raw] of value.slice(0, LIMITS.sectionCount).entries()) {
    const section = normalizedSection(raw, index, usedIds);
    if (section) result.push(section);
  }
  return result;
}

function normalizedImage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const src = asText(value.src);
  if (!src) return null;
  const image = {
    src: isSafeImageSrc(src) ? src : '',
    alt: asText(value.alt).slice(0, LIMITS.imageAlt),
  };
  const publicId = asText(value.publicId);
  if (publicId) image.publicId = publicId.slice(0, LIMITS.publicId);
  return image.src ? image : null;
}

function normalizedSeo(value) {
  const raw = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const seo = {
    metaTitle: asText(raw.metaTitle).slice(0, LIMITS.metaTitle),
    metaDescription: asText(raw.metaDescription).slice(0, LIMITS.metaDescription),
    ogImage: '',
  };
  const ogImage = asText(raw.ogImage);
  if (isSafeImageSrc(ogImage)) seo.ogImage = ogImage;
  return seo;
}

function normalizedStatus(value) {
  const status = asText(value);
  return STATUSES.includes(status) ? status : DEFAULT_STATUS;
}

/** Normalize one raw API/CMS record into the canonical public shape. */
export function normalizeService(raw) {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const slug = isValidSlug(input.slug) ? asText(input.slug) : slugify(input.title);
  const description = asText(input.description);

  return {
    slug,
    title: asText(input.title).slice(0, LIMITS.title),
    shortDescription:
      asText(input.shortDescription).slice(0, LIMITS.shortDescription) ||
      description.slice(0, LIMITS.shortDescription),
    description: description.slice(0, LIMITS.description),
    category: asText(input.category).slice(0, LIMITS.category),
    deliverables: asList(input.deliverables, LIMITS.listItem, LIMITS.listCount),
    technologies: asList(input.technologies, LIMITS.listItem, LIMITS.listCount),
    image: normalizedImage(input.image),
    seo: normalizedSeo(input.seo),
    sections: normalizeSections(input.sections),
    listings: normalizeListings(input.listings),
    status: normalizedStatus(input.status),
    order: asOrder(input.order),
    createdAt: asText(input.createdAt),
    updatedAt: asText(input.updatedAt),
  };
}

export function normalizeServices(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const result = [];
  for (const raw of value) {
    const service = normalizeService(raw);
    if (!service.slug || !service.title || seen.has(service.slug)) continue;
    seen.add(service.slug);
    result.push(service);
  }
  return result;
}

export function sortServices(value) {
  return normalizeServices(value).sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });
}

/** Published-only projection used by the public frontend and sitemap generator. */
export function publishedServices(value) {
  return sortServices(value).filter((service) => service.status === PUBLISHED_STATUS);
}

/** Canonical query-string detail URL on the static frontend. */
export function servicePagePath(slug) {
  return `/service?slug=${encodeURIComponent(asText(slug))}`;
}

function duplicateListingUrls(listings) {
  const seen = new Set();
  for (const listing of listings) {
    const key = asText(listing.url).toLowerCase().replace(/\/+$/, '');
    if (!key) continue;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

function hasUnknownKeys(value, allowed) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.keys(value).some((key) => !allowed.includes(key));
}

function validateSections(value, errors) {
  if (value === undefined) return;
  if (!Array.isArray(value)) {
    errors.push('Sections must be an array.');
    return;
  }
  if (value.length > LIMITS.sectionCount) {
    errors.push(`A service may contain at most ${LIMITS.sectionCount} sections.`);
  }

  const ids = new Set();
  for (const section of value) {
    if (!section || typeof section !== 'object' || Array.isArray(section)) {
      errors.push('Every section must be an object.');
      continue;
    }
    if (hasUnknownKeys(section, ['id', 'type', 'heading', 'intro', 'enabled', 'order', 'content'])) {
      errors.push('Sections contain unsupported fields.');
      break;
    }

    const id = asText(section.id);
    if (!SECTION_ID_PATTERN.test(id)) {
      errors.push('Every section needs a valid unique id.');
      break;
    }
    if (ids.has(id)) {
      errors.push('Section ids must be unique.');
      break;
    }
    ids.add(id);

    const type = asText(section.type);
    if (!SECTION_TYPES.includes(type)) {
      errors.push('Unsupported section type.');
      break;
    }
    if (asText(section.heading).length > LIMITS.sectionHeading) {
      errors.push(`Section heading must be at most ${LIMITS.sectionHeading} characters.`);
      break;
    }
    if (asText(section.intro).length > LIMITS.sectionIntro) {
      errors.push(`Section intro must be at most ${LIMITS.sectionIntro} characters.`);
      break;
    }
    if (section.enabled !== undefined && typeof section.enabled !== 'boolean') {
      errors.push('Section enabled state must be true or false.');
      break;
    }

    const content = section.content;
    if (type === 'richText' || type === 'callout') {
      if (!content || typeof content !== 'object' || Array.isArray(content)) {
        errors.push(`${type} content must be an object.`);
        break;
      }
      if (hasUnknownKeys(content, type === 'callout' ? ['text', 'style'] : ['text'])) {
        errors.push(`${type} content contains unsupported fields.`);
        break;
      }
      const text = asText(content.text);
      if (!text) {
        errors.push(`${type} needs text content.`);
        break;
      }
      if (text.length > LIMITS.sectionText) {
        errors.push(`${type} text must be at most ${LIMITS.sectionText} characters.`);
        break;
      }
      if (type === 'callout' && content.style && !SECTION_STYLES.includes(asText(content.style))) {
        errors.push('Unsupported callout style.');
        break;
      }
      continue;
    }

    if (type === 'bulletList' || type === 'numberedList') {
      if (!content || typeof content !== 'object' || Array.isArray(content) || !Array.isArray(content.items)) {
        errors.push(`${type} needs a list of items.`);
        break;
      }
      if (hasUnknownKeys(content, ['items'])) {
        errors.push(`${type} content contains unsupported fields.`);
        break;
      }
      if (content.items.length === 0 || content.items.length > LIMITS.sectionListCount) {
        errors.push(`${type} needs between 1 and ${LIMITS.sectionListCount} items.`);
        break;
      }
      if (content.items.some((item) => typeof item !== 'string' || !asText(item) || asText(item).length > LIMITS.sectionListItem)) {
        errors.push(`Every ${type} item must be text of at most ${LIMITS.sectionListItem} characters.`);
        break;
      }
      continue;
    }

    if (type === 'featureGrid') {
      if (!content || typeof content !== 'object' || Array.isArray(content) || !Array.isArray(content.items)) {
        errors.push('Feature grid needs a list of items.');
        break;
      }
      if (hasUnknownKeys(content, ['items'])) {
        errors.push('Feature grid content contains unsupported fields.');
        break;
      }
      if (content.items.length === 0 || content.items.length > LIMITS.sectionFeatureCount) {
        errors.push(`Feature grid needs between 1 and ${LIMITS.sectionFeatureCount} items.`);
        break;
      }
      let invalid = false;
      for (const item of content.items) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
          invalid = true;
          break;
        }
        if (hasUnknownKeys(item, ['title', 'description', 'icon'])) {
          invalid = true;
          break;
        }
        if (!asText(item.title) || asText(item.title).length > LIMITS.sectionFeatureTitle) {
          invalid = true;
          break;
        }
        if (asText(item.description).length > LIMITS.sectionFeatureDescription) {
          invalid = true;
          break;
        }
        if (item.icon && !SECTION_ICONS.includes(asText(item.icon))) {
          invalid = true;
          break;
        }
      }
      if (invalid) {
        errors.push('Every feature needs a title and supported fields.');
        break;
      }
      continue;
    }

    if (type === 'image') {
      if (!content || typeof content !== 'object' || Array.isArray(content)) {
        errors.push('Image section content must be an object.');
        break;
      }
      if (hasUnknownKeys(content, ['src', 'alt', 'caption'])) {
        errors.push('Image section content contains unsupported fields.');
        break;
      }
      if (!isSafeImageSrc(content.src)) {
        errors.push('Image section needs a valid HTTP(S) URL or root-relative path.');
        break;
      }
      if (!asText(content.alt)) {
        errors.push('Image section needs alternative text.');
        break;
      }
      if (asText(content.alt).length > LIMITS.sectionImageAlt || asText(content.caption).length > LIMITS.sectionCaption) {
        errors.push('Image section text is too long.');
        break;
      }
      continue;
    }

    if (type === 'technologyList' || type === 'deliverables') {
      if (content !== undefined && hasUnknownKeys(content, [])) {
        errors.push(`${type} content must be empty.`);
        break;
      }
      continue;
    }

    if (content !== undefined && (typeof content !== 'object' || Array.isArray(content))) {
      errors.push(`${type} content must be an object.`);
      break;
    }
  }
}

/**
 * Server-compatible validation contract. Returns a list of human-readable
 * errors; an empty array means the payload is valid.
 */
export function validateServiceInput(input, options = {}) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const existing = options.existing && typeof options.existing === 'object' ? options.existing : {};
  const merged = { ...existing, ...raw };
  const errors = [];

  const title = asText(merged.title);
  if (!title) errors.push('A title is required.');
  else if (title.length > LIMITS.title) errors.push(`Title must be at most ${LIMITS.title} characters.`);

  const slug = asText(merged.slug);
  if (slug && !isValidSlug(slug)) errors.push('Slug may contain only lowercase letters, numbers and single hyphens.');

  if (asText(merged.shortDescription).length > LIMITS.shortDescription) {
    errors.push(`Short description must be at most ${LIMITS.shortDescription} characters.`);
  }
  if (asText(merged.description).length > LIMITS.description) {
    errors.push(`Description must be at most ${LIMITS.description} characters.`);
  }
  if (asText(merged.category).length > LIMITS.category) {
    errors.push(`Category must be at most ${LIMITS.category} characters.`);
  }

  for (const field of ['deliverables', 'technologies']) {
    const list = merged[field];
    if (list === undefined) continue;
    if (!Array.isArray(list)) {
      errors.push(`${field} must be an array.`);
      continue;
    }
    if (list.length > LIMITS.listCount) {
      errors.push(`${field} may contain at most ${LIMITS.listCount} entries.`);
    }
    for (const item of list) {
      if (typeof item !== 'string' || asText(item).length > LIMITS.listItem) {
        errors.push(`Every ${field} entry must be text of at most ${LIMITS.listItem} characters.`);
        break;
      }
    }
  }

  validateSections(merged.sections, errors);

  if (merged.image !== undefined && merged.image !== null && merged.image !== '') {
    if (typeof merged.image !== 'object' || Array.isArray(merged.image)) {
      errors.push('Image must be an object with src, alt and publicId.');
    } else {
      if (!isSafeImageSrc(merged.image.src)) errors.push('Image src must be a valid HTTP(S) URL or root-relative path.');
      if (asText(merged.image.alt).length > LIMITS.imageAlt) {
        errors.push(`Image alt text must be at most ${LIMITS.imageAlt} characters.`);
      }
      if (asText(merged.image.publicId).length > LIMITS.publicId) {
        errors.push('Image publicId is too long.');
      }
    }
  }

  if (merged.seo !== undefined && merged.seo !== null && merged.seo !== '') {
    if (typeof merged.seo !== 'object' || Array.isArray(merged.seo)) {
      errors.push('SEO metadata must be an object.');
    } else {
      if (asText(merged.seo.metaTitle).length > LIMITS.metaTitle) {
        errors.push(`SEO title must be at most ${LIMITS.metaTitle} characters.`);
      }
      if (asText(merged.seo.metaDescription).length > LIMITS.metaDescription) {
        errors.push(`SEO description must be at most ${LIMITS.metaDescription} characters.`);
      }
      if (merged.seo.ogImage && !isSafeImageSrc(merged.seo.ogImage)) {
        errors.push('SEO image must be a valid HTTP(S) URL or root-relative path.');
      }
    }
  }

  const listings = merged.listings === undefined ? [] : merged.listings;
  if (!Array.isArray(listings)) {
    errors.push('Listings must be an array.');
  } else {
    if (listings.length > LIMITS.listingCount) {
      errors.push(`A service may contain at most ${LIMITS.listingCount} listings.`);
    }
    const normalized = normalizeListings(listings);
    for (const listing of normalized) {
      if (listing.id && !LISTING_ID_PATTERN.test(listing.id)) {
        errors.push('Listing ids may contain only letters, numbers, underscores and hyphens.');
        break;
      }
      if (!listing.label) {
        errors.push('Every listing needs a label.');
        break;
      }
      if (!isValidUrl(listing.url)) {
        errors.push('Every listing URL must be a valid HTTP(S) URL.');
        break;
      }
      if (!PLATFORMS.includes(listing.platform)) {
        errors.push('Every listing needs a supported platform.');
        break;
      }
    }
    if (duplicateListingUrls(normalized)) {
      errors.push('A service cannot contain duplicate listing URLs.');
    }
    if (listings.length > 0) {
      const preferred = normalized.filter((listing) => listing.preferred);
      if (preferred.length !== 1) {
        errors.push('Select exactly one preferred listing.');
      }
    }
  }

  const status = merged.status === undefined ? DEFAULT_STATUS : asText(merged.status);
  if (!STATUSES.includes(status)) {
    errors.push('Status must be draft or published.');
  }
  if (status === PUBLISHED_STATUS || options.requirePublishedReady === true) {
    if (!Array.isArray(listings) || listings.length === 0) {
      errors.push('A service needs at least one listing before it can be published.');
    } else if (normalizeListings(listings).filter((listing) => listing.preferred).length !== 1) {
      errors.push('Select exactly one preferred listing before publishing.');
    }
  }

  if (merged.order !== undefined && !Number.isFinite(Number(merged.order))) {
    errors.push('Order must be a number.');
  }

  return errors;
}
