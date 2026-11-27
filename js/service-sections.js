/**
 * service-sections.js
 * Shared rendering and state helpers for flexible Service content sections.
 *
 * The public Service page and the admin live preview both call
 * renderServiceSections(). User-supplied values are always escaped; only a
 * deliberately small subset of inline formatting is converted to markup.
 */

import {
  SECTION_ICONS,
  SECTION_TYPES,
  escapeHtml,
  isSafeImageSrc,
  normalizeSections,
} from './services-schema.js';

export const SECTION_LABELS = Object.freeze({
  richText: 'Rich text',
  bulletList: 'Bullet list',
  numberedList: 'Numbered list',
  featureGrid: 'Feature grid',
  technologyList: 'Technologies',
  deliverables: 'Deliverables',
  callout: 'Callout',
  image: 'Image',
});

/** Options for the admin type picker, derived from the schema type list. */
export function sectionTypeOptions() {
  return SECTION_TYPES.map((value) => ({
    value,
    label: SECTION_LABELS[value] || value,
  }));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function reindexSections(sections) {
  return sections.map((section, index) => ({ ...section, order: index }));
}

export function defaultSectionContent(type) {
  switch (type) {
    case 'richText':
    case 'callout':
      return { text: '', ...(type === 'callout' ? { style: 'info' } : {}) };
    case 'bulletList':
    case 'numberedList':
      return { items: [''] };
    case 'featureGrid':
      return { items: [{ title: '', description: '', icon: '' }] };
    case 'image':
      return { src: '', alt: '', caption: '' };
    default:
      return {};
  }
}

export function createSection(type, id) {
  if (!SECTION_TYPES.includes(type)) return null;
  return {
    id: String(id || `section-${type}`),
    type,
    heading: '',
    intro: '',
    enabled: true,
    order: 0,
    content: defaultSectionContent(type),
  };
}

export function addSection(sections, type, id) {
  const section = createSection(type, id);
  if (!section) return reindexSections(sections);
  return reindexSections([...sections, section]);
}

export function duplicateSection(sections, id, newId) {
  const index = sections.findIndex((section) => section.id === id);
  if (index < 0) return reindexSections(sections);
  const copy = {
    ...clone(sections[index]),
    id: String(newId || `${id}-copy`),
    heading: sections[index].heading ? `${sections[index].heading} (copy)` : '',
  };
  const next = [...sections];
  next.splice(index + 1, 0, copy);
  return reindexSections(next);
}

export function removeSection(sections, id) {
  return reindexSections(sections.filter((section) => section.id !== id));
}

export function moveSection(sections, id, direction) {
  const index = sections.findIndex((section) => section.id === id);
  const target = index + (direction < 0 ? -1 : 1);
  if (index < 0 || target < 0 || target >= sections.length) return reindexSections(sections);
  const next = [...sections];
  [next[index], next[target]] = [next[target], next[index]];
  return reindexSections(next);
}

export function updateSection(sections, id, patch = {}) {
  return sections.map((section) => {
    if (section.id !== id) return section;
    const next = { ...section };
    for (const [key, value] of Object.entries(patch)) {
      if (key === 'content' && value && typeof value === 'object' && !Array.isArray(value)) {
        next.content = { ...section.content, ...clone(value) };
      } else {
        next[key] = clone(value);
      }
    }
    return next;
  });
}

export function setSectionEnabled(sections, id, enabled) {
  return updateSection(sections, id, { enabled: Boolean(enabled) });
}

function inlineMarkup(text) {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      (match, label, url) =>
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
}

/** Render safe limited markdown: paragraphs, bold, italic and HTTP(S) links. */
export function renderRichText(value) {
  const text = String(value == null ? '' : value);
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${inlineMarkup(block).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function sectionIntro(section) {
  return section.intro
    ? `<p class="service-section__intro">${escapeHtml(section.intro)}</p>`
    : '';
}

function sectionHeading(section, fallback = '') {
  const heading = section.heading || fallback;
  return heading ? `<h2>${escapeHtml(heading)}</h2>` : '';
}

function renderTagItems(items, ordered) {
  const values = Array.isArray(items)
    ? items.filter((item) => typeof item === 'string' && item.trim())
    : [];
  if (!values.length) return '';
  const tag = ordered ? 'ol' : 'ul';
  return `<${tag}>${values.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</${tag}>`;
}

function renderFeatureItems(items) {
  const values = Array.isArray(items) ? items : [];
  if (!values.length) return '';
  return `<div class="service-section__features">${values
    .map((item) => {
      const feature = item && typeof item === 'object' ? item : {};
      const icon = SECTION_ICONS.includes(feature.icon)
        ? `<i class="fas ${feature.icon}" aria-hidden="true"></i>`
        : '';
      return `<article class="service-section__feature">
        ${icon ? `<span class="service-section__feature-icon">${icon}</span>` : ''}
        <h3>${escapeHtml(feature.title || '')}</h3>
        ${feature.description ? `<p>${escapeHtml(feature.description)}</p>` : ''}
      </article>`;
    })
    .join('')}</div>`;
}

function renderSection(section, service) {
  const content = section.content && typeof section.content === 'object' ? section.content : {};
  const body = [];

  if (section.type === 'richText') {
    body.push(renderRichText(content.text));
  } else if (section.type === 'bulletList' || section.type === 'numberedList') {
    body.push(renderTagItems(content.items, section.type === 'numberedList'));
  } else if (section.type === 'featureGrid') {
    body.push(renderFeatureItems(content.items));
  } else if (section.type === 'deliverables') {
    body.push(renderTagItems(service.deliverables, false));
  } else if (section.type === 'technologyList') {
    body.push(renderTagItems(service.technologies, false));
  } else if (section.type === 'callout') {
    const style = ['info', 'highlight', 'note'].includes(content.style) ? content.style : 'info';
    body.push(
      `<div class="service-section__callout service-section__callout--${style}">${renderRichText(
        content.text
      )}</div>`
    );
  } else if (section.type === 'image') {
    if (isSafeImageSrc(content.src) && content.alt) {
      body.push(`<figure class="service-section__figure">
        <img src="${escapeHtml(content.src)}" alt="${escapeHtml(content.alt)}" loading="lazy">
        ${content.caption ? `<figcaption>${escapeHtml(content.caption)}</figcaption>` : ''}
      </figure>`);
    }
  }

  if (!body.some(Boolean)) return '';
  const heading = sectionHeading(
    section,
    section.type === 'deliverables'
      ? 'What you get'
      : section.type === 'technologyList'
        ? 'Technologies'
        : ''
  );

  return `<section class="service-section service-section--${section.type}">
    ${heading}
    ${sectionIntro(section)}
    ${body.join('')}
  </section>`;
}

/** Render enabled sections in deterministic order. Disabled sections never render. */
export function renderServiceSections(service) {
  const sections = normalizeSections(service && service.sections)
    .slice()
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .filter((section) => section.enabled !== false);

  const seenReferences = new Set();
  return sections
    .map((section) => {
      if (section.type === 'deliverables' || section.type === 'technologyList') {
        if (seenReferences.has(section.type)) return '';
        seenReferences.add(section.type);
      }
      return renderSection(section, service || {});
    })
    .filter(Boolean)
    .join('');
}
