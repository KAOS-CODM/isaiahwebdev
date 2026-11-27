import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  SERVICE_DETAIL_API_PATH,
  buildServiceMetadata,
  fetchServiceBySlug,
  otherListings,
  preferredListing,
  renderInvalidState,
  renderNotFoundState,
  renderServiceDetail,
  resolveSlugFromSearch,
  safeJsonLd,
} from '../js/service-detail-page.js';

const fixture = JSON.parse(
  readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'production-services-api.json'),
    'utf8'
  )
);

const published = fixture.services.find((service) => service.slug === 'web-development');

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => data,
  };
}

test('resolveSlugFromSearch reads and validates ?slug=', () => {
  assert.equal(resolveSlugFromSearch('?slug=web-development'), 'web-development');
  assert.equal(resolveSlugFromSearch('?slug=Web_Development'), '');
  assert.equal(resolveSlugFromSearch('?other=1'), '');
  assert.equal(resolveSlugFromSearch(''), '');
});

test('preferredListing and otherListings split marketplace links', () => {
  assert.equal(preferredListing(published).platform, 'Freelancer');
  assert.deepEqual(
    otherListings(published).map((listing) => listing.platform),
    ['Upwork']
  );
});

test('renderServiceDetail shows the preferred CTA, other listings and contact CTA', () => {
  const html = renderServiceDetail(published);
  assert.match(html, /Hire on Freelancer/);
  assert.match(html, /Other listings/);
  assert.match(html, /href="https:\/\/www\.upwork\.com\/freelancers\/isaiahwebdev"/);
  assert.match(html, /Contact me directly/);
  assert.match(html, /data-service-listing/);
  assert.match(html, /data-service-contact/);
  assert.match(html, /data-analytics-suppress="outbound_click contact_click"/);
  assert.match(html, /What you get/);
  assert.match(html, /Technologies/);
});

test('invalid, missing and not-found states have distinct accessible messages', () => {
  assert.match(renderInvalidState(), /Invalid service link/);
  assert.match(renderNotFoundState(), /Service not found/);
});

test('buildServiceMetadata uses canonical query-string URL and Service + BreadcrumbList JSON-LD', () => {
  const metadata = buildServiceMetadata(published);
  assert.equal(metadata.canonical, 'https://isaiahweb.pages.dev/service?slug=web-development');
  assert.equal(metadata.robots, 'index, follow');
  assert.equal(metadata.title, 'Web Development Services | Isaiah Adelowo');
  assert.equal(metadata.jsonLd.length, 2);
  assert.equal(metadata.jsonLd[0]['@type'], 'Service');
  assert.equal(metadata.jsonLd[1]['@type'], 'BreadcrumbList');
  assert.deepEqual(
    metadata.jsonLd[1].itemListElement.map((item) => item.name),
    ['Home', 'Services', 'Web Development']
  );
  assert.doesNotMatch(JSON.stringify(metadata.jsonLd), /"@type":"Offer"|"price"|"ratingValue"/);
});

test('safeJsonLd prevents script-element breakout', () => {
  const json = safeJsonLd({ value: '</script><script>alert(1)</script>' });
  assert.doesNotMatch(json, /<\/script>/);
  assert.doesNotMatch(json, /<script>/);
});

test('fetchServiceBySlug returns null for a draft service and for 404', async () => {
  const draft = fixture.services.find((service) => service.status === 'draft');

  const draftResult = await fetchServiceBySlug({
    slug: draft.slug,
    base: 'https://isaiahwebdev-api.onrender.com',
    fetch: async () => jsonResponse({ service: draft }),
  });
  assert.equal(draftResult, null);

  const notFound = await fetchServiceBySlug({
    slug: 'missing-service',
    base: 'https://isaiahwebdev-api.onrender.com',
    fetch: async () => jsonResponse({ error: 'not found' }, 404),
  });
  assert.equal(notFound, null);
});

test('fetchServiceBySlug uses the public detail route and resolves a published service', async () => {
  let requestedUrl = '';
  const service = await fetchServiceBySlug({
    slug: published.slug,
    base: 'https://isaiahwebdev-api.onrender.com',
    fetch: async (url) => {
      requestedUrl = url;
      return jsonResponse({ service: published });
    },
  });

  assert.equal(
    requestedUrl,
    `https://isaiahwebdev-api.onrender.com${SERVICE_DETAIL_API_PATH}/web-development`
  );
  assert.equal(service.slug, published.slug);
});
