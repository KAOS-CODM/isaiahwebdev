const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const backendSchema = require('../src/lib/services-schema.js');

const fixture = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '..', '..', 'tests', 'fixtures', 'production-services-api.json'),
    'utf8'
  )
);

const invalidCases = [
  {},
  { title: 'Missing listings', status: 'published', listings: [] },
  {
    title: 'Two preferred',
    listings: [
      { platform: 'Upwork', label: 'A', url: 'https://example.com/a', preferred: true, order: 0 },
      { platform: 'Fiverr', label: 'B', url: 'https://example.com/b', preferred: true, order: 1 },
    ],
  },
  {
    title: 'Bad URL',
    listings: [
      { platform: 'Other', label: 'A', url: 'javascript:alert(1)', preferred: true, order: 0 },
    ],
  },
];

test('backend and frontend Services schemas normalize records identically', async () => {
  const frontendSchema = await import('../../js/services-schema.js');
  const payloads = [...fixture.services, { title: 'Minimal Service' }, invalidCases[0]];

  for (const payload of payloads) {
    assert.deepStrictEqual(
      backendSchema.normalizeService(payload),
      frontendSchema.normalizeService(payload)
    );
  }
});

test('backend and frontend schemas agree on published filtering and detail URLs', async () => {
  const frontendSchema = await import('../../js/services-schema.js');
  assert.deepStrictEqual(
    backendSchema.publishedServices(fixture.services),
    frontendSchema.publishedServices(fixture.services)
  );
  assert.equal(
    backendSchema.servicePagePath('web-development'),
    frontendSchema.servicePagePath('web-development')
  );
});

test('backend and frontend schemas agree on validation results', async () => {
  const frontendSchema = await import('../../js/services-schema.js');
  const cases = [...fixture.services, ...invalidCases];

  for (const payload of cases) {
    assert.deepStrictEqual(
      backendSchema.validateServiceInput(payload),
      frontendSchema.validateServiceInput(payload)
    );
  }
});
