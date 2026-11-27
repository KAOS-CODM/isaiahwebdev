/**
 * services-page.js
 * Public /services listing renderer.
 *
 * Only services returned by the published-only public API are displayed. There
 * is no file fallback: an unavailable API produces an explicit error state
 * instead of exposing stale or draft content.
 *
 * Pure helpers are exported for unit tests; browser wiring is isolated in init.
 */

import { resolveApiBase } from './api-config.js';
import {
  DEFAULT_SITE_URL as SITE_URL,
  escapeHtml,
  normalizeServices,
  publishedServices,
  servicePagePath,
} from './services-schema.js';
import { renderServiceCards } from './service-card.js';

export const SERVICES_API_PATH = '/api/content/services';
export const DEFAULT_SITE_URL = SITE_URL;

const PAGE_DESCRIPTION =
  'Freelance web development and design services offered by Isaiah Adelowo, with links to verified marketplace listings.';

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

/** State shown while the public API request is in flight. */
export function renderLoadingState() {
  return `
        <div class="service-state" role="status" aria-live="polite">
            <span class="service-state__spinner" aria-hidden="true"></span>
            <p>Loading services…</p>
        </div>`;
}

/** State shown when the API returns zero published services. */
export function renderEmptyState() {
  return `
        <div class="service-state" role="status">
            <p>No services are published at the moment.</p>
            <a href="/contact" class="btn btn-primary">Get in touch</a>
        </div>`;
}

/** State shown when the API cannot be reached or returns invalid data. */
export function renderErrorState(message = 'Services could not be loaded right now.') {
  return `
        <div class="service-state service-state--error" role="alert">
            <p>${escapeHtml(message)}</p>
            <a href="/contact" class="btn btn-secondary">Contact me instead</a>
        </div>`;
}

/** Render published cards, or the empty state when there are none. */
export function renderServiceListing(services) {
  const published = publishedServices(services);
  if (published.length === 0) return renderEmptyState();
  return renderServiceCards(published);
}

/** CollectionPage + ItemList structured data for /services. */
export function buildServicesStructuredData(services, siteUrl = DEFAULT_SITE_URL) {
  const site = siteOrigin(siteUrl);
  const url = `${site}/services`;
  const items = publishedServices(services);

  const collectionPage = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    name: 'Services | Isaiah Adelowo',
    url,
    description: PAGE_DESCRIPTION,
    inLanguage: 'en-NG',
    author: { '@id': `${site}/#isaiah-adelowo` },
    isPartOf: { '@id': `${site}/#website` },
    mainEntity: { '@id': `${url}#services` },
  };

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${url}#services`,
    name: 'Services by Isaiah Adelowo',
    numberOfItems: items.length,
    itemListElement: items.map((service, index) => {
      const item = {
        '@type': 'Service',
        '@id': `${site}${servicePagePath(service.slug)}#service`,
        name: service.title,
        url: `${site}${servicePagePath(service.slug)}`,
        description: service.shortDescription || service.description,
        serviceType: service.category || 'Professional services',
        provider: { '@id': `${site}/#isaiah-adelowo` },
      };
      if (service.image && service.image.src) {
        item.image = toAbsolute(site, service.image.src);
      }
      return {
        '@type': 'ListItem',
        position: index + 1,
        item,
      };
    }),
  };

  return [collectionPage, itemList];
}

/** Fetch and normalize published services. Throws on unusable responses. */
export async function fetchPublishedServices(options = {}) {
  const fetchImpl = options.fetch || (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) throw new Error('Fetch is unavailable');

  const base = options.base || resolveApiBase(options.window);
  if (!base) throw new Error('The content API is not configured for this origin');

  const response = await fetchImpl(`${base.replace(/\/+$/, '')}${SERVICES_API_PATH}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response || !response.ok) {
    throw new Error(`Services API returned ${response ? response.status : 'no response'}`);
  }

  const contentType = (response.headers && response.headers.get('content-type')) || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Services API returned non-JSON content');
  }

  const data = await response.json();
  const records = data && Array.isArray(data.services) ? data.services : [];
  return publishedServices(normalizeServices(records));
}

function serializeJsonLd(value) {
  return JSON.stringify(value, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function applyStructuredData(doc, services, siteUrl) {
  const target = doc && doc.getElementById ? doc.getElementById('services-schema') : null;
  if (!target) return;
  target.textContent = serializeJsonLd(buildServicesStructuredData(services, siteUrl));
}

/** Browser entry point. Safe to call more than once. */
export function initServicesPage(options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  const container = doc && doc.getElementById ? doc.getElementById('services-container') : null;
  if (!container || options.autoInit === false) return Promise.resolve([]);

  container.innerHTML = renderLoadingState();
  container.setAttribute('aria-busy', 'true');

  return fetchPublishedServices({
    base: options.base,
    window: options.window,
    fetch: options.fetch,
  })
    .then((services) => {
      container.innerHTML = renderServiceListing(services);
      container.setAttribute('aria-busy', 'false');
      applyStructuredData(doc, services, options.siteUrl);
      return services;
    })
    .catch((error) => {
      container.innerHTML = renderErrorState(
        error && error.message ? error.message : 'Services are temporarily unavailable.'
      );
      container.setAttribute('aria-busy', 'false');
      applyStructuredData(doc, [], options.siteUrl);
      return [];
    });
}

if (typeof document !== 'undefined' && document.getElementById('services-container')) {
  initServicesPage();
}
