import test from 'node:test';
import assert from 'node:assert/strict';

import { SECTION_TYPES, normalizeSections, validateServiceInput } from '../js/services-schema.js';
import {
  addSection,
  duplicateSection,
  moveSection,
  removeSection,
  renderRichText,
  renderServiceSections,
  sectionTypeOptions,
  setSectionEnabled,
  updateSection,
} from '../js/service-sections.js';
import { renderServiceDetail } from '../js/service-detail-page.js';

const baseService = {
  slug: 'web-development',
  title: 'Web Development',
  shortDescription: 'Responsive websites and web applications.',
  description: 'A longer description of the work.',
  category: 'Web development',
  deliverables: ['Responsive build', 'Handover'],
  technologies: ['JavaScript', 'Node.js'],
  image: null,
  seo: { metaTitle: '', metaDescription: '', ogImage: '' },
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

function section(id, type, content, extra = {}) {
  return { id, type, heading: '', intro: '', enabled: true, order: 0, content, ...extra };
}

const allSections = [
  section('s-rich', 'richText', { text: '**Bold** and *italic* copy.' }),
  section('s-bullets', 'bulletList', { items: ['First', 'Second'] }),
  section('s-numbered', 'numberedList', { items: ['Step one', 'Step two'] }),
  section('s-features', 'featureGrid', {
    items: [{ title: 'Fast', description: 'Quick delivery', icon: 'fa-rocket' }],
  }),
  section('s-tech', 'technologyList', {}),
  section('s-deliverables', 'deliverables', {}),
  section('s-callout', 'callout', { text: 'Book early.', style: 'highlight' }),
  section('s-image', 'image', {
    src: 'https://res.cloudinary.com/example/image/upload/services/cover.png',
    alt: 'Example cover',
    caption: 'Example caption',
  }),
];

test('normalizeSections supports every section type and preserves content', () => {
  const normalized = normalizeSections(allSections);
  assert.equal(normalized.length, 8);
  assert.deepEqual(normalized.map((item) => item.type), allSections.map((item) => item.type));
  assert.equal(normalized[0].content.text, '**Bold** and *italic* copy.');
  assert.deepEqual(normalized[1].content.items, ['First', 'Second']);
  assert.equal(normalized[3].content.items[0].icon, 'fa-rocket');
  assert.equal(normalized[6].content.style, 'highlight');
  assert.equal(normalized[7].content.caption, 'Example caption');
});

test('normalizeSections drops unknown types, deduplicates ids and defaults disabled state', () => {
  const normalized = normalizeSections([
    section('duplicate', 'richText', { text: 'One' }),
    section('duplicate', 'bulletList', { items: ['Two'] }),
    section('legacy', 'unknownType', { text: 'Ignored' }),
    { ...section('hidden', 'callout', { text: 'Hidden' }), enabled: false },
  ]);
  assert.deepEqual(normalized.map((item) => item.id), ['duplicate', 'duplicate-2', 'hidden']);
  assert.equal(normalized[0].enabled, true);
  assert.equal(normalized[2].enabled, false);
});

test('validateServiceInput accepts all supported section types and legacy records', () => {
  assert.deepEqual(validateServiceInput({ ...baseService, sections: allSections }), []);
  const legacy = { ...baseService };
  delete legacy.sections;
  assert.deepEqual(validateServiceInput(legacy), []);
});

test('validateServiceInput rejects unsupported, malformed and duplicate sections', () => {
  const unsupported = validateServiceInput({
    ...baseService,
    sections: [section('s1', 'video', { text: 'No' })],
  });
  assert.ok(unsupported.some((error) => error.includes('Unsupported section type')));

  const duplicate = validateServiceInput({
    ...baseService,
    sections: [
      section('same', 'richText', { text: 'One' }),
      section('same', 'richText', { text: 'Two' }),
    ],
  });
  assert.ok(duplicate.some((error) => error.includes('unique')));

  const emptyList = validateServiceInput({
    ...baseService,
    sections: [section('s1', 'bulletList', { items: [] })],
  });
  assert.ok(emptyList.some((error) => error.includes('between 1')));

  const badImage = validateServiceInput({
    ...baseService,
    sections: [section('s1', 'image', { src: 'javascript:alert(1)', alt: '' })],
  });
  assert.ok(badImage.some((error) => error.includes('Image section needs')));

  const extraField = validateServiceInput({
    ...baseService,
    sections: [section('s1', 'richText', { text: 'Hi', script: 'alert(1)' })],
  });
  assert.ok(extraField.some((error) => error.includes('unsupported fields')));
});

test('section state helpers add, edit, duplicate, delete, reorder and toggle safely', () => {
  let sections = addSection([], 'richText', 'one');
  assert.equal(sections.length, 1);
  assert.equal(sections[0].id, 'one');

  sections = updateSection(sections, 'one', {
    heading: 'Overview',
    content: { text: 'Hello' },
  });
  assert.equal(sections[0].heading, 'Overview');
  assert.equal(sections[0].content.text, 'Hello');

  sections = addSection(sections, 'bulletList', 'two');
  sections = duplicateSection(sections, 'one', 'copy');
  assert.deepEqual(sections.map((item) => item.id), ['one', 'copy', 'two']);

  sections = moveSection(sections, 'two', -1);
  assert.deepEqual(sections.map((item) => item.id), ['one', 'two', 'copy']);
  assert.deepEqual(sections.map((item) => item.order), [0, 1, 2]);

  sections = setSectionEnabled(sections, 'two', false);
  assert.equal(sections.find((item) => item.id === 'two').enabled, false);
  assert.equal(sections.find((item) => item.id === 'two').content.text, undefined);

  sections = removeSection(sections, 'two');
  assert.deepEqual(sections.map((item) => item.id), ['one', 'copy']);
});

test('renderServiceSections renders every type in configured order and hides disabled sections', () => {
  const record = normalizeSections(allSections).map((item, index) => ({
    ...item,
    order: index,
  }));
  record[6].enabled = false;
  const html = renderServiceSections({ ...baseService, sections: record });

  assert.match(html, /service-section--richText/);
  assert.match(html, /service-section--bulletList/);
  assert.match(html, /service-section--numberedList/);
  assert.match(html, /service-section--featureGrid/);
  assert.match(html, /service-section--technologyList/);
  assert.match(html, /service-section--deliverables/);
  assert.doesNotMatch(html, /service-section__callout--highlight/);
  assert.match(html, /service-section--image/);
  assert.match(html, /<ol>/);
  assert.match(html, /fa-rocket/);
  assert.match(html, /Example caption/);
});

test('structured reference sections do not duplicate deliverables or technologies', () => {
  const record = [
    section('d1', 'deliverables', {}),
    section('d2', 'deliverables', {}),
    section('t1', 'technologyList', {}),
  ];
  const html = renderServiceSections({ ...baseService, sections: record });
  assert.equal(html.match(/What you get/g).length, 1);
  assert.equal(html.match(/Technologies/g).length, 1);
  assert.equal(html.match(/Responsive build/g).length, 1);
  assert.equal(html.match(/JavaScript/g).length, 1);
});

test('legacy services keep the Phase 1 presentation', () => {
  const html = renderServiceDetail(baseService);
  assert.match(html, /service-detail__description/);
  assert.match(html, /What you get/);
  assert.match(html, /Technologies/);
  assert.match(html, /Responsive build/);
  assert.match(html, /JavaScript/);
});

test('rich text escapes HTML and only converts safe formatting', () => {
  const html = renderRichText(
    '<img src=x onerror=alert(1)> **bold** [bad](javascript:alert(1)) [ok](https://example.com)'
  );
  assert.doesNotMatch(html, /<img/i);
  assert.doesNotMatch(html, /href="javascript:/i);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /href="https:\/\/example\.com"/);
});

test('service preview markup contains no scripts and triggers no analytics', () => {
  const html = renderServiceDetail({ ...baseService, sections: allSections });
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /ga4Event/i);
  assert.match(html, /data-analytics-suppress/);
});

test('type picker offers all eight supported section types', () => {
  const options = sectionTypeOptions();
  assert.deepEqual(options.map((option) => option.value), [
    'richText',
    'bulletList',
    'numberedList',
    'featureGrid',
    'technologyList',
    'deliverables',
    'callout',
    'image',
  ]);
  assert.equal(options.length, 8);
  assert.equal(SECTION_TYPES.length, 8);
  assert.ok(options.every((option) => option.label && option.label.length > 0));
});

test('selecting each type creates the correct section structure without mutating existing sections', () => {
  const existing = [section('keep-rich', 'richText', { text: 'Keep this content.' })];
  const snapshot = JSON.stringify(existing);
  const expectedContent = {
    richText: { text: '' },
    bulletList: { items: [''] },
    numberedList: { items: [''] },
    featureGrid: { items: [{ title: '', description: '', icon: '' }] },
    technologyList: {},
    deliverables: {},
    callout: { text: '', style: 'info' },
    image: { src: '', alt: '', caption: '' },
  };

  for (const type of SECTION_TYPES) {
    const original = JSON.parse(snapshot);
    const next = addSection(original, type, `new-${type}`);
    const created = next[next.length - 1];

    assert.equal(created.type, type);
    assert.equal(created.id, `new-${type}`);
    assert.equal(created.enabled, true);
    assert.deepEqual(created.content, expectedContent[type]);
    if (type === 'technologyList' || type === 'deliverables') {
      assert.deepEqual(validateServiceInput({ ...baseService, sections: next }), []);
    } else {
      assert.ok(validateServiceInput({ ...baseService, sections: next }).length > 0);
    }
    assert.equal(JSON.stringify(original), snapshot);
  }

  assert.equal(JSON.stringify(existing), snapshot);
});

test('a selected type renders correctly in the live preview renderer', () => {
  const created = addSection([], 'featureGrid', 'new-features');
  const populated = updateSection(created, 'new-features', {
    heading: 'Highlights',
    content: {
      items: [{ title: 'Fast', description: 'Quick delivery', icon: 'fa-rocket' }],
    },
  });
  const html = renderServiceSections({ ...baseService, sections: populated });
  assert.match(html, /service-section--featureGrid/);
  assert.match(html, /Highlights/);
  assert.match(html, /Quick delivery/);
  assert.match(html, /fa-rocket/);
});

test('selected sections can still be duplicated and reordered', () => {
  let sections = addSection([], 'callout', 'first-callout');
  sections = addSection(sections, 'image', 'second-image');
  sections = duplicateSection(sections, 'first-callout', 'copied-callout');
  sections = moveSection(sections, 'second-image', -1);
  assert.deepEqual(sections.map((item) => item.id), [
    'first-callout',
    'second-image',
    'copied-callout',
  ]);
  assert.deepEqual(sections.map((item) => item.order), [0, 1, 2]);
  assert.equal(sections[2].type, 'callout');
});
