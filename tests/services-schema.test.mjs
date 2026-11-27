import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidSlug,
  isValidUrl,
  normalizeService,
  publishedServices,
  servicePagePath,
  slugify,
  validateServiceInput,
} from '../js/services-schema.js';

const baseService = {
  slug: 'web-development',
  title: 'Web Development',
  shortDescription: 'Responsive websites and web applications.',
  description: 'A longer description of the work.',
  category: 'Web development',
  deliverables: ['Responsive build', 'Handover'],
  technologies: ['JavaScript', 'Node.js'],
  image: {
    src: 'https://res.cloudinary.com/example/image/upload/isaiahwebdev/services/web/cover.png',
    alt: 'Web development service',
    publicId: 'isaiahwebdev/services/web/cover',
  },
  seo: {
    metaTitle: 'Web Development Services',
    metaDescription: 'Web development services by Isaiah Adelowo.',
    ogImage: 'https://res.cloudinary.com/example/og.png',
  },
  listings: [
    {
      id: 'listing-a',
      platform: 'Freelancer',
      label: 'Freelancer profile',
      url: 'https://www.freelancer.com/u/isaiahwebdev',
      preferred: true,
      order: 0,
    },
  ],
  status: 'published',
  order: 0,
  createdAt: '2026-11-20T09:00:00.000Z',
  updatedAt: '2026-11-25T09:00:00.000Z',
};

const draftService = {
  ...baseService,
  slug: 'draft-design',
  title: 'Draft Design',
  status: 'draft',
  order: 5,
};

test('slugify and isValidSlug produce URL-safe service slugs', () => {
  assert.equal(slugify('  Web Development & APIs! '), 'web-development-apis');
  assert.equal(isValidSlug('web-development'), true);
  assert.equal(isValidSlug('Web_Development'), false);
  assert.equal(isValidSlug('-leading'), false);
});

test('isValidUrl accepts only absolute HTTP(S) URLs', () => {
  assert.equal(isValidUrl('https://example.com/service'), true);
  assert.equal(isValidUrl('http://example.com'), true);
  assert.equal(isValidUrl('javascript:alert(1)'), false);
  assert.equal(isValidUrl('/relative'), false);
  assert.equal(isValidUrl('not a url'), false);
});

test('normalizeService puts every field into the canonical shape', () => {
  const service = normalizeService(baseService);
  assert.equal(service.slug, 'web-development');
  assert.equal(service.title, 'Web Development');
  assert.deepEqual(service.deliverables, ['Responsive build', 'Handover']);
  assert.equal(service.image.publicId, 'isaiahwebdev/services/web/cover');
  assert.equal(service.seo.metaTitle, 'Web Development Services');
  assert.equal(service.listings[0].preferred, true);
  assert.equal(service.status, 'published');
});

test('normalizeService defaults missing or unsafe values without throwing', () => {
  const service = normalizeService({ title: 'Minimal Service' });
  assert.equal(service.slug, 'minimal-service');
  assert.equal(service.status, 'draft');
  assert.equal(service.image, null);
  assert.deepEqual(service.deliverables, []);
  assert.deepEqual(service.listings, []);
  assert.equal(service.seo.ogImage, '');
});

test('publishedServices filters drafts and applies CMS order', () => {
  const services = publishedServices([draftService, { ...baseService, order: 2 }]);
  assert.equal(services.length, 1);
  assert.equal(services[0].slug, 'web-development');
});

test('servicePagePath uses the query-string detail route', () => {
  assert.equal(servicePagePath('web-development'), '/service?slug=web-development');
  assert.equal(servicePagePath('a b'), '/service?slug=a%20b');
});

test('validateServiceInput requires exactly one preferred listing', () => {
  assert.deepEqual(validateServiceInput(baseService), []);

  const multiple = validateServiceInput({
    ...baseService,
    listings: [
      baseService.listings[0],
      {
        ...baseService.listings[0],
        id: 'listing-b',
        url: 'https://www.upwork.com/freelancers/isaiahwebdev',
        preferred: true,
      },
    ],
  });
  assert.ok(multiple.some((error) => error.includes('exactly one preferred')));

  const none = validateServiceInput({
    ...baseService,
    listings: [{ ...baseService.listings[0], preferred: false }],
  });
  assert.ok(none.some((error) => error.includes('exactly one preferred')));
});

test('validateServiceInput rejects duplicate and non-HTTP(S) listing URLs', () => {
  const duplicate = validateServiceInput({
    ...baseService,
    listings: [
      baseService.listings[0],
      {
        ...baseService.listings[0],
        id: 'listing-b',
        label: 'Duplicate',
        url: 'https://www.freelancer.com/u/isaiahwebdev/',
        preferred: false,
      },
    ],
  });
  assert.ok(duplicate.some((error) => error.includes('duplicate listing URLs')));

  const unsafe = validateServiceInput({
    ...baseService,
    listings: [{ ...baseService.listings[0], url: 'javascript:alert(1)' }],
  });
  assert.ok(unsafe.some((error) => error.includes('valid HTTP(S) URL')));
});

test('validateServiceInput blocks publishing without a listing', () => {
  const errors = validateServiceInput({
    ...baseService,
    listings: [],
    status: 'published',
  });
  assert.ok(errors.some((error) => error.includes('at least one listing')));
});

test('validateServiceInput accepts draft records with no listings', () => {
  assert.deepEqual(
    validateServiceInput({ ...baseService, listings: [], status: 'draft' }),
    []
  );
});
