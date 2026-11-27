import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const fixture = JSON.parse(
  readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'production-services-api.json'),
    'utf8'
  )
);

import {
  SERVICES_API_PATH,
  buildServicesStructuredData,
  fetchPublishedServices,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
  renderServiceListing,
} from '../js/services-page.js';
import { renderServiceCard } from '../js/service-card.js';

const published = fixture.services.filter((service) => service.status === 'published');

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => data,
  };
}

test('renderServiceCard escapes text and links to the query-string detail route', () => {
  const html = renderServiceCard({
    slug: 'web-development',
    title: '<script>alert(1)</script>',
    shortDescription: 'A "quoted" description',
    category: 'Web & Apps',
    listings: [{ platform: 'Upwork' }, { platform: 'Fiverr' }],
    image: { src: '/images/cover.png', alt: 'Cover' },
  });

  assert.match(html, /href="\/service\?slug=web-development"/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /A &quot;quoted&quot; description/);
  assert.match(html, /Upwork/);
  assert.match(html, /Fiverr/);
  assert.match(html, /src="\/images\/cover.png"/);
});

test('renderServiceListing shows the empty state for no published services', () => {
  const html = renderServiceListing([{ ...published[0], status: 'draft' }]);
  assert.match(html, /No services are published/);
});

test('renderServiceListing renders only published cards', () => {
  const html = renderServiceListing(fixture.services);
  assert.match(html, /Web Development/);
  assert.match(html, /UI Design/);
  assert.doesNotMatch(html, /Draft Service/);
});

test('renderLoadingState and renderErrorState expose accessible status roles', () => {
  assert.match(renderLoadingState(), /role="status"/);
  assert.match(renderErrorState('Service API down'), /role="alert"/);
  assert.match(renderErrorState('Service API down'), /Service API down/);
  assert.match(renderEmptyState(), /Get in touch/);
});

test('buildServicesStructuredData uses CollectionPage and ItemList without Offer or ratings', () => {
  const data = buildServicesStructuredData(fixture.services);
  assert.equal(data.length, 2);
  assert.equal(data[0]['@type'], 'CollectionPage');
  assert.equal(data[0].url, 'https://isaiahweb.pages.dev/services');
  assert.equal(data[1]['@type'], 'ItemList');
  assert.equal(data[1].numberOfItems, 2);
  assert.equal(data[1].itemListElement[0].item['@type'], 'Service');
  assert.match(data[1].itemListElement[0].item.url, /\/service\?slug=web-development$/);
  assert.doesNotMatch(JSON.stringify(data), /"@type":"Offer"|"price"|"ratingValue"/);
});

test('fetchPublishedServices calls the public API and filters drafts', async () => {
  let requestedUrl = '';
  const services = await fetchPublishedServices({
    base: 'https://isaiahwebdev-api.onrender.com',
    fetch: async (url) => {
      requestedUrl = url;
      return jsonResponse(fixture);
    },
  });

  assert.equal(requestedUrl, `https://isaiahwebdev-api.onrender.com${SERVICES_API_PATH}`);
  assert.deepEqual(
    services.map((service) => service.slug),
    ['web-development', 'ui-design']
  );
});

test('fetchPublishedServices throws when the API responds with an error', async () => {
  await assert.rejects(
    fetchPublishedServices({
      base: 'https://example.test',
      fetch: async () => jsonResponse({ error: 'nope' }, 503),
    }),
    /503/
  );
});
