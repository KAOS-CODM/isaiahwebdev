const test = require('node:test');
const assert = require('node:assert/strict');

const schema = require('../src/lib/services-schema.js');
const {
  assertValidServiceInput,
  assertPublishable,
  buildServiceDoc,
  toApiService,
} = require('../src/lib/admin-services.js');

function baseService() {
  return {
    slug: 'web-development',
    title: 'Web Development',
    shortDescription: 'Responsive websites.',
    description: 'A longer description.',
    category: 'Web development',
    deliverables: ['Responsive build'],
    technologies: ['JavaScript'],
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
  };
}

function section(id, type, content, extra = {}) {
  return { id, type, heading: '', intro: '', enabled: true, order: 0, content, ...extra };
}

test('valid section structures are accepted and normalized', () => {
  const input = {
    ...baseService(),
    sections: [
      section('s1', 'richText', { text: '**Safe** text.' }),
      section('s2', 'bulletList', { items: ['One', 'Two'] }),
      section('s3', 'numberedList', { items: ['First'] }),
      section('s4', 'featureGrid', {
        items: [{ title: 'Fast', description: 'Quick delivery', icon: 'fa-rocket' }],
      }),
      section('s5', 'technologyList', {}),
      section('s6', 'deliverables', {}),
      section('s7', 'callout', { text: 'Book early.', style: 'note' }),
      section('s8', 'image', {
        src: 'https://res.cloudinary.com/example/image/upload/services/cover.png',
        alt: 'Cover image',
        caption: 'Caption',
      }),
    ],
  };
  assert.doesNotThrow(() => assertValidServiceInput(input));
  const doc = buildServiceDoc(input);
  assert.equal(doc.sections.length, 8);
  assert.equal(doc.sections[0].content.text, '**Safe** text.');
  assert.equal(doc.sections[7].content.caption, 'Caption');
});

test('unsupported section types and invalid content are rejected', () => {
  assert.throws(
    () => assertValidServiceInput({ ...baseService(), sections: [section('s1', 'video', {})] }),
    /Unsupported section type/
  );
  assert.throws(
    () =>
      assertValidServiceInput({
        ...baseService(),
        sections: [section('s1', 'richText', { text: '' })],
      }),
    /needs text content/
  );
  assert.throws(
    () =>
      assertValidServiceInput({
        ...baseService(),
        sections: [section('s1', 'image', { src: 'javascript:alert(1)', alt: 'Alt' })],
      }),
    /valid HTTP\(S\) URL/
  );
});

test('duplicate ids, unknown fields and excessive section counts are rejected', () => {
  assert.throws(
    () =>
      assertValidServiceInput({
        ...baseService(),
        sections: [
          section('same', 'richText', { text: 'One' }),
          section('same', 'richText', { text: 'Two' }),
        ],
      }),
    /unique/
  );
  assert.throws(
    () =>
      assertValidServiceInput({
        ...baseService(),
        sections: [section('s1', 'richText', { text: 'Hi', onclick: 'alert(1)' })],
      }),
    /unsupported fields/
  );
  assert.throws(
    () =>
      assertValidServiceInput({
        ...baseService(),
        sections: [section('s1', 'deliverables', { injected: true })],
      }),
    /must be empty/
  );
  const tooMany = Array.from({ length: schema.LIMITS.sectionCount + 1 }, (_, index) =>
    section(`s${index + 1}`, 'richText', { text: 'Hi' })
  );
  assert.throws(
    () => assertValidServiceInput({ ...baseService(), sections: tooMany }),
    /at most/
  );
});

test('legacy records without sections remain valid and publishable', () => {
  const legacy = baseService();
  delete legacy.sections;
  assert.doesNotThrow(() => assertValidServiceInput(legacy));
  assert.doesNotThrow(() => assertPublishable(legacy));
  const doc = buildServiceDoc(legacy);
  assert.deepEqual(doc.sections, []);
  assert.equal(doc.description, 'A longer description.');
  assert.equal(doc.listings[0].preferred, true);
});

test('public projection includes sorted sections and excludes drafts', () => {
  const service = buildServiceDoc({
    ...baseService(),
    sections: [
      { ...section('second', 'callout', { text: 'Second' }), order: 5 },
      { ...section('first', 'richText', { text: 'First' }), order: 1 },
      { ...section('hidden', 'bulletList', { items: ['Hidden'] }), enabled: false, order: 2 },
    ],
  });
  const api = toApiService(service);
  assert.deepEqual(api.sections.map((item) => item.id), ['first', 'hidden', 'second']);
  assert.equal(api.sections[1].enabled, false);
  assert.equal(api.description, 'A longer description.');
  assert.equal(toApiService({ ...service, status: 'draft' }), null);
});
