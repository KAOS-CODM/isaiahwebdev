const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../src/lib/services-schema.js');
const { toApiService } = require('../src/lib/admin-services.js');

const fixture = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '..', '..', 'tests', 'fixtures', 'production-services-api.json'),
    'utf8'
  )
);

/**
 * Backend-owned Services schema tests.
 *
 * The frontend consumes the normalized public API through src/api/content.js;
 * it does not import a browser-side copy of this schema.
 */

test('normalizes a production service record into the canonical shape', () => {
  const service = schema.normalizeService(fixture.services[0]);

  assert.strictEqual(service.slug, 'web-development');
  assert.strictEqual(service.title, 'Web Development');
  assert.strictEqual(service.status, 'published');
  assert.strictEqual(service.order, 0);
  assert.deepStrictEqual(service.deliverables, [
    'Responsive implementation',
    'CMS integration',
    'Handover notes',
  ]);
  assert.deepStrictEqual(service.technologies, ['JavaScript', 'Node.js']);
  assert.strictEqual(service.image.src, fixture.services[0].image.src);
  assert.strictEqual(service.listings.length, 2);
  assert.strictEqual(service.listings[0].id, 'listing-web-freelancer');
  assert.strictEqual(service.listings[0].preferred, true);
});

test('normalizes missing and malformed values without throwing', () => {
  const minimal = schema.normalizeService({ title: 'Minimal Service' });
  assert.strictEqual(minimal.slug, 'minimal-service');
  assert.strictEqual(minimal.status, 'draft');
  assert.strictEqual(minimal.order, 0);
  assert.deepStrictEqual(minimal.listings, []);
  assert.deepStrictEqual(minimal.sections, []);
  assert.strictEqual(minimal.image, null);

  const malformed = schema.normalizeService({
    title: 'Malformed',
    listings: 'not-an-array',
    sections: [{ type: 'unknown' }],
    image: { src: 'javascript:alert(1)' },
    seo: { ogImage: 'javascript:alert(1)' },
    order: -5,
  });
  assert.deepStrictEqual(malformed.listings, []);
  assert.deepStrictEqual(malformed.sections, []);
  assert.strictEqual(malformed.image, null);
  assert.strictEqual(malformed.seo.ogImage, '');
  assert.strictEqual(malformed.order, 0);

  const empty = schema.normalizeService(null);
  assert.strictEqual(empty.slug, '');
  assert.strictEqual(empty.title, '');
  assert.strictEqual(empty.status, 'draft');
});

test('normalization trims, deduplicates and limits list values', () => {
  const service = schema.normalizeService({
    title: 'List Service',
    shortDescription: '  Summary text  ',
    deliverables: [' A ', 'A', '', 'B'],
    technologies: ['JavaScript', 'JavaScript', 'Node.js'],
    order: '2',
  });

  assert.strictEqual(service.shortDescription, 'Summary text');
  assert.deepStrictEqual(service.deliverables, ['A', 'B']);
  assert.deepStrictEqual(service.technologies, ['JavaScript', 'Node.js']);
  assert.strictEqual(service.order, 2);
  assert.strictEqual(service.status, 'draft');
});

test('normalizeServices drops unusable records and duplicate slugs', () => {
  const services = schema.normalizeServices([
    { title: 'Same' },
    { title: 'Same' },
    { slug: 'no-title' },
    { title: 'Other' },
  ]);

  assert.deepStrictEqual(
    services.map((service) => service.slug),
    ['same', 'other']
  );
});

test('publishedServices filters drafts and sorts by order then title', () => {
  const services = schema.publishedServices([
    { slug: 'b', title: 'B', status: 'published', order: 2 },
    { slug: 'a', title: 'A', status: 'published', order: 1 },
    { slug: 'draft', title: 'Draft', status: 'draft', order: 0 },
    { slug: 'c', title: 'C', status: 'published', order: 1 },
  ]);

  assert.deepStrictEqual(
    services.map((service) => service.slug),
    ['a', 'c', 'b']
  );
});

test('servicePagePath builds the current frontend detail route', () => {
  assert.strictEqual(schema.servicePagePath('web-development'), '/services/web-development');
  assert.strictEqual(schema.servicePagePath('a/b'), '/services/a%2Fb');
});

test('validation accepts every published fixture service', () => {
  for (const service of fixture.services) {
    assert.deepStrictEqual(schema.validateServiceInput(service), [], service.slug);
  }
});

test('validation rejects missing, malformed and unsafe service input', () => {
  const invalidCases = [
    [{}, /title is required/i],
    [{ title: 'Missing listings', status: 'published', listings: [] }, /at least one listing/i],
    [
      {
        title: 'Two preferred',
        listings: [
          { platform: 'Upwork', label: 'A', url: 'https://example.com/a', preferred: true, order: 0 },
          { platform: 'Fiverr', label: 'B', url: 'https://example.com/b', preferred: true, order: 1 },
        ],
      },
      /exactly one preferred listing/i,
    ],
    [
      {
        title: 'Bad URL',
        listings: [
          { platform: 'Other', label: 'A', url: 'javascript:alert(1)', preferred: true, order: 0 },
        ],
      },
      /valid HTTP\(S\) URL/i,
    ],
    [
      {
        title: 'Duplicate URL',
        listings: [
          { platform: 'Upwork', label: 'A', url: 'https://example.com/a', preferred: true, order: 0 },
          { platform: 'Fiverr', label: 'B', url: 'https://example.com/a/', preferred: false, order: 1 },
        ],
      },
      /duplicate listing URLs/i,
    ],
    [{ title: 'Bad slug', slug: 'UPPER' }, /Slug may contain/i],
    [{ title: 'Bad status', status: 'archived' }, /Status must be draft or published/i],
    [
      {
        title: 'Bad section',
        sections: [{ id: 's1', type: 'video', content: {} }],
      },
      /Unsupported section type/i,
    ],
  ];

  for (const [payload, expected] of invalidCases) {
    const errors = schema.validateServiceInput(payload);
    assert.ok(
      errors.some((error) => expected.test(error)),
      `${JSON.stringify(payload)} should fail with ${expected}: ${errors.join(' ')}`
    );
  }
});

test('the public projection matches the services API contract', () => {
  const projected = schema.publishedServices(fixture.services).map(toApiService);

  assert.strictEqual(projected.length, 2);
  assert.deepStrictEqual(
    projected.map((service) => service.slug),
    ['web-development', 'ui-design']
  );

  const expectedKeys = [
    'category',
    'deliverables',
    'description',
    'image',
    'listings',
    'order',
    'sections',
    'seo',
    'shortDescription',
    'slug',
    'status',
    'technologies',
    'title',
  ];

  for (const service of projected) {
    assert.deepStrictEqual(Object.keys(service).sort(), expectedKeys);
    assert.strictEqual(service.status, 'published');
    assert.ok(!('_id' in service));
  }

  const draft = fixture.services.find((service) => service.status === 'draft');
  assert.strictEqual(toApiService(draft), null);
});
