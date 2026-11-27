/**
 * service-detail-page.js
 * Client-side renderer for the static service detail shell.
 *
 * Route: /service?slug=<slug>. The slug is resolved from the query string on
 * the frontend origin, and content comes only from the published-only public
 * API. The shell starts with noindex metadata; metadata is promoted to index
 * only after a valid published Service resolves.
 */

import { resolveApiBase } from './api-config.js';
import {
  DEFAULT_SITE_URL as SITE_URL,
  escapeHtml,
  isSafeImageSrc,
  isValidSlug,
  normalizeService,
  servicePagePath,
} from './services-schema.js';
import {
  ANALYTICS_SUPPRESS_ATTRIBUTE,
  SERVICE_EVENTS,
  serviceContactParams,
  serviceListingParams,
  serviceViewParams,
  suppressionValue,
} from './analytics-events.js';
import { renderServiceSections } from './service-sections.js';

export const DEFAULT_SITE_URL = SITE_URL;
export const SERVICE_DETAIL_API_PATH = '/api/content/services';

export const INDEX_ROBOTS = 'index, follow';
export const NOINDEX_ROBOTS = 'noindex, follow';

function siteOrigin(siteUrl = DEFAULT_SITE_URL) {
  const value = typeof siteUrl === 'string' && /^https?:\/\//i.test(siteUrl.trim())
    ? siteUrl.trim()
    : DEFAULT_SITE_URL;
  return value.replace(/\/+$/, '');
}

function toAbsolute(site, value) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (/^https?:\/\//i.test(text)) return text;
  return text.startsWith('/') ? `${site}${text}` : `${site}/${text}`;
}

/** Resolve and validate the ?slug= value. Returns '' when invalid/missing. */
export function resolveSlugFromSearch(search) {
  try {
    const params = new URLSearchParams(String(search || ''));
    const slug = (params.get('slug') || '').trim();
    return isValidSlug(slug) ? slug : '';
  } catch {
    return '';
  }
}

export function preferredListing(service) {
  if (!service || !Array.isArray(service.listings)) return null;
  return service.listings.find((listing) => listing && listing.preferred === true) || null;
}

export function otherListings(service) {
  if (!service || !Array.isArray(service.listings)) return [];
  return service.listings
    .filter((listing) => listing && listing.preferred !== true)
    .sort((a, b) => {
      const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : 0;
      const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : 0;
      return orderA - orderB;
    });
}

export function renderLoadingState() {
  return `
        <section id="service-content" class="section-padding service-detail-body">
            <div class="container">
                <div class="service-state" role="status" aria-live="polite">
                    <span class="service-state__spinner" aria-hidden="true"></span>
                    <p>Loading service…</p>
                </div>
            </div>
        </section>`;
}

function stateMarkup(kind, title, message, actionHref = '/services', actionLabel = 'View all services') {
  return `
        <section id="service-content" class="section-padding service-detail-body">
            <div class="container">
                <div class="service-state service-state--${kind}" role="${kind === 'error' ? 'alert' : 'status'}">
                    <h1>${escapeHtml(title)}</h1>
                    <p>${escapeHtml(message)}</p>
                    <div class="service-actions">
                        <a href="${escapeHtml(actionHref)}" class="btn btn-primary">${escapeHtml(actionLabel)}</a>
                    </div>
                </div>
            </div>
        </section>`;
}

export function renderInvalidState() {
  return stateMarkup('error', 'Invalid service link', 'That service link is missing or malformed.');
}

export function renderNotFoundState() {
  return stateMarkup('notice', 'Service not found', 'That service is not published or no longer exists.');
}

export function renderFailureState() {
  return stateMarkup(
    'error',
    'Temporarily unavailable',
    'This service page could not be loaded right now. Please try again shortly.',
    '/contact',
    'Contact me instead'
  );
}

function listingAttributes(service, listing, preferred) {
  const platform = escapeHtml(listing.platform || 'Other');
  const id = escapeHtml(listing.id || '');
  const href = escapeHtml(listing.url);
  const suppress = suppressionValue(['outbound_click', 'contact_click']);
  return `href="${href}" target="_blank" rel="noopener noreferrer" ` +
    `data-service-listing data-listing-id="${id}" data-platform="${platform}" ` +
    `data-preferred="${preferred ? 'yes' : 'no'}" ${ANALYTICS_SUPPRESS_ATTRIBUTE}="${suppress}"`;
}

function renderTagList(label, items) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return `
                    <div class="service-detail__tags">
                        <h2>${escapeHtml(label)}</h2>
                        <ul>
                            ${items
                              .filter((item) => typeof item === 'string' && item.trim())
                              .map((item) => `<li>${escapeHtml(item)}</li>`)
                              .join('')}
                        </ul>
                    </div>`;
}

/** Render a fully resolved published Service. */
export function renderServiceDetail(service) {
  const record = normalizeService(service);
  const preferred = preferredListing(record);
  const others = otherListings(record);
  const title = escapeHtml(record.title || 'Service');
  const category = escapeHtml(record.category || '');
  const summary = escapeHtml(record.shortDescription || record.description || '');
  const sectionsMarkup = renderServiceSections(record);
  const legacyMarkup = sectionsMarkup
    ? ''
    : `${escapeHtml(record.description || record.shortDescription || '')
        ? `<p class="service-detail__description">${escapeHtml(
            record.description || record.shortDescription || ''
          )}</p>`
        : ''}${renderTagList('What you get', record.deliverables)}${renderTagList(
        'Technologies',
        record.technologies
      )}`;
  const image =
    record.image && isSafeImageSrc(record.image.src)
      ? `<img src="${escapeHtml(record.image.src)}" alt="${escapeHtml(
          record.image.alt || `${record.title} cover image`
        )}" class="service-detail__image" loading="lazy">`
      : '';

  const primaryCta = preferred
    ? `<a ${listingAttributes(record, preferred, true)} class="btn btn-primary service-cta">Hire on ${escapeHtml(
        preferred.platform || 'marketplace'
      )} <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
                        <p class="service-detail__listing-label">${escapeHtml(preferred.label || preferred.platform)}</p>`
    : `<a href="/contact" class="btn btn-primary service-cta" data-service-contact ${ANALYTICS_SUPPRESS_ATTRIBUTE}="contact_click">Ask about this service</a>`;

  const otherMarkup = others.length
    ? `
                    <div class="service-detail__listings">
                        <h2>Other listings</h2>
                        <ul>
                            ${others
                              .map(
                                (listing) => `
                                <li>
                                    <a ${listingAttributes(record, listing, false)}>${escapeHtml(
                                      listing.label || listing.platform
                                    )} <span>${escapeHtml(listing.platform)}</span></a>
                                </li>`
                              )
                              .join('')}
                        </ul>
                    </div>`
    : '';

  return `
        <section id="service-content" class="section-padding service-detail-body">
            <div class="container">
                <article class="service-detail">
                    <nav class="service-breadcrumb" aria-label="Breadcrumb">
                        <a href="/">Home</a> / <a href="/services">Services</a> / <span>${title}</span>
                    </nav>
                    <div class="service-detail__grid">
                        <div class="service-detail__main">
                            ${image}
                            <h1>${title}</h1>
                            ${category ? `<p class="service-detail__category">${category}</p>` : ''}
                            ${summary ? `<p class="service-detail__summary">${summary}</p>` : ''}
                            ${legacyMarkup}
                            ${sectionsMarkup}
                        </div>
                        <aside class="service-detail__aside">
                            <div class="service-detail__cta-card">
                                <h2>Ready to start?</h2>
                                <p>Open the preferred marketplace listing, or send a direct enquiry.</p>
                                <div class="service-actions">
                                    ${primaryCta}
                                    <a href="/contact?service=${encodeURIComponent(record.slug)}" class="btn btn-secondary" data-service-contact ${ANALYTICS_SUPPRESS_ATTRIBUTE}="contact_click">Contact me directly</a>
                                </div>
                            </div>
                            ${otherMarkup}
                        </aside>
                    </div>
                </article>
            </div>
        </section>`;
}

/** Serialize JSON-LD safely for embedding in a <script> element. */
export function safeJsonLd(value) {
  return JSON.stringify(value, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/** Metadata and structured data for a resolved Service. */
export function buildServiceMetadata(service, siteUrl = DEFAULT_SITE_URL) {
  const record = normalizeService(service);
  const site = siteOrigin(siteUrl);
  const canonical = `${site}${servicePagePath(record.slug)}`;
  const title = record.seo.metaTitle || `${record.title} | Isaiah Adelowo`;
  const description =
    record.seo.metaDescription || record.shortDescription || record.description || record.title;
  const image = toAbsolute(
    site,
    (record.seo.ogImage || (record.image && record.image.src)) || `${site}/images/profile.jpg`
  );
  const imageAlt =
    (record.image && record.image.alt) || `${record.title} — service by Isaiah Adelowo`;

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${canonical}#service`,
    name: record.title,
    description,
    serviceType: record.category || 'Professional services',
    provider: { '@id': `${site}/#isaiah-adelowo` },
    url: canonical,
  };
  if (image) serviceLd.image = image;

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${site}/` },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${site}/services` },
      { '@type': 'ListItem', position: 3, name: record.title, item: canonical },
    ],
  };

  return {
    title,
    description,
    canonical,
    robots: INDEX_ROBOTS,
    image,
    imageAlt,
    jsonLd: [serviceLd, breadcrumbLd],
  };
}

/** Fetch one published service. 404 (including drafts) resolves to null. */
export async function fetchServiceBySlug(options = {}) {
  const slug = options.slug || resolveSlugFromSearch(options.search);
  if (!slug) return null;

  const fetchImpl = options.fetch || (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) throw new Error('Fetch is unavailable');
  const base = options.base || resolveApiBase(options.window);
  if (!base) throw new Error('The content API is not configured for this origin');

  const response = await fetchImpl(
    `${base.replace(/\/+$/, '')}${SERVICE_DETAIL_API_PATH}/${encodeURIComponent(slug)}`,
    { headers: { Accept: 'application/json' } }
  );

  if (response && response.status === 404) return null;
  if (!response || !response.ok) {
    throw new Error(`Service API returned ${response ? response.status : 'no response'}`);
  }

  const contentType = (response.headers && response.headers.get('content-type')) || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Service API returned non-JSON content');
  }

  const data = await response.json();
  const service = normalizeService(data && data.service);
  return service.status === 'published' ? service : null;
}

function upsertMeta(doc, selector, attribute, key, content) {
  let node = doc.querySelector(selector);
  if (!node) {
    node = doc.createElement('meta');
    node.setAttribute(attribute, key);
    const head = doc.head || doc.getElementsByTagName('head')[0];
    if (head) head.appendChild(node);
  }
  node.setAttribute('content', content || '');
}

function upsertLink(doc, rel, href) {
  let node = doc.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (node && node.parentNode) node.parentNode.removeChild(node);
    return;
  }
  if (!node) {
    node = doc.createElement('link');
    node.setAttribute('rel', rel);
    const head = doc.head || doc.getElementsByTagName('head')[0];
    if (head) head.appendChild(node);
  }
  node.setAttribute('href', href);
}

/** Apply resolved metadata; remove stale metadata for invalid records. */
export function applyServiceMetadata(doc, metadata) {
  if (!doc) return;
  const valid = Boolean(metadata && metadata.canonical);

  upsertMeta(doc, 'meta[name="robots"]', 'name', 'robots', valid ? metadata.robots : NOINDEX_ROBOTS);
  upsertMeta(doc, 'meta[name="description"]', 'name', 'description', valid ? metadata.description : 'Service details are not available.');
  upsertLink(doc, 'canonical', valid ? metadata.canonical : '');

  upsertMeta(doc, 'meta[property="og:title"]', 'property', 'og:title', valid ? metadata.title : 'Service | Isaiah Adelowo');
  upsertMeta(doc, 'meta[property="og:description"]', 'property', 'og:description', valid ? metadata.description : 'Service details are not available.');
  upsertMeta(doc, 'meta[property="og:url"]', 'property', 'og:url', valid ? metadata.canonical : '');
  upsertMeta(doc, 'meta[property="og:image"]', 'property', 'og:image', valid ? metadata.image : 'https://isaiahweb.pages.dev/images/profile.jpg');
  upsertMeta(doc, 'meta[name="twitter:title"]', 'name', 'twitter:title', valid ? metadata.title : 'Service | Isaiah Adelowo');
  upsertMeta(doc, 'meta[name="twitter:description"]', 'name', 'twitter:description', valid ? metadata.description : 'Service details are not available.');

  const schema = doc.getElementById('service-schema');
  if (schema) {
    schema.textContent = valid ? safeJsonLd(metadata.jsonLd) : '[]';
  }

  if (valid) doc.title = metadata.title;
}

function emitView(win, service) {
  if (!win || typeof win.ga4Event !== 'function') return;
  if (!win.__serviceViewedSlugs) win.__serviceViewedSlugs = new Set();
  if (win.__serviceViewedSlugs.has(service.slug)) return;
  win.__serviceViewedSlugs.add(service.slug);
  win.ga4Event(SERVICE_EVENTS.view, serviceViewParams(service));
}

function wireListingClicks(root, service, win) {
  if (!root || typeof win.ga4Event !== 'function') return;
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    const anchor = target && target.closest ? target.closest('[data-service-listing]') : null;
    if (!anchor) return;
    const listing = {
      id: anchor.getAttribute('data-listing-id') || '',
      platform: anchor.getAttribute('data-platform') || 'Other',
      preferred: anchor.getAttribute('data-preferred') === 'yes',
    };
    win.ga4Event(SERVICE_EVENTS.listingClick, serviceListingParams(service, listing));
  });
}

function wireContactClicks(root, service, win) {
  if (!root || typeof win.ga4Event !== 'function') return;
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    const anchor = target && target.closest ? target.closest('[data-service-contact]') : null;
    if (!anchor) return;
    win.ga4Event(SERVICE_EVENTS.contactClick, serviceContactParams(service));
  });
}

/** Browser entry point. Safe to call once from the page module. */
export function initServiceDetailPage(options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  const win = options.window || (typeof window !== 'undefined' ? window : null);
  const root = doc && doc.getElementById ? doc.getElementById('service-page') : null;
  if (!root || options.autoInit === false) return Promise.resolve(null);

  const search = options.search || (win && win.location ? win.location.search : '');
  const slug = resolveSlugFromSearch(search);
  applyServiceMetadata(doc, null);

  if (!slug) {
    root.innerHTML = renderInvalidState();
    return Promise.resolve(null);
  }

  root.innerHTML = renderLoadingState();
  return fetchServiceBySlug({
    slug,
    base: options.base,
    window: win,
    fetch: options.fetch,
  })
    .then((service) => {
      if (!service) {
        root.innerHTML = renderNotFoundState();
        applyServiceMetadata(doc, null);
        return null;
      }
      root.innerHTML = renderServiceDetail(service);
      applyServiceMetadata(doc, buildServiceMetadata(service, options.siteUrl));
      const content = doc.getElementById('service-content');
      wireListingClicks(content, service, win);
      wireContactClicks(content, service, win);
      emitView(win, service);
      return service;
    })
    .catch(() => {
      root.innerHTML = renderFailureState();
      applyServiceMetadata(doc, null);
      return null;
    });
}

if (typeof document !== 'undefined' && document.getElementById('service-page')) {
  initServiceDetailPage();
}
