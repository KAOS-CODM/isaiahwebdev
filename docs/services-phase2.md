# Services Phase 2: Flexible Content Builder

Services Phase 2 extends the Phase 1 CMS with custom content sections and an integrated live preview. It does not change the public routes, authentication, listing rules, Cloudinary folder, or independent deployment model.

## Section structure

A Service may now contain:

```js
sections: [
  {
    id: 'section-abc123',
    type: 'richText',
    heading: 'Overview',
    intro: 'Optional introduction.',
    enabled: true,
    order: 0,
    content: { text: '**Bold** and [a safe link](https://example.com).' },
  },
];
```

- `id` is stable, unique, and storage-safe (letters, numbers, underscores and hyphens).
- `order` is a non-negative integer; sections render in ascending order with id as a tie-breaker.
- `enabled: false` preserves the section content but hides it from the public page and preview.
- Unknown section fields and unknown content fields are rejected by API validation.

## Supported section types

| Type | Content |
| --- | --- |
| `richText` | `text` with safe limited formatting: paragraphs, `**bold**`, `*italic*`, and HTTP(S) links written as `[label](https://…)`. |
| `bulletList` | `items: string[]`, rendered as an unordered list. |
| `numberedList` | `items: string[]`, rendered as an ordered list. |
| `featureGrid` | `items: [{ title, description, icon }]`. Icons are selected from a small allowlist of existing Font Awesome classes. |
| `technologyList` | No duplicate content. Renders the Service's structured `technologies` collection at this position. |
| `deliverables` | No duplicate content. Renders the Service's structured `deliverables` collection at this position. |
| `callout` | `text` plus an optional restrained style: `info`, `highlight`, or `note`. |
| `image` | `src`, required `alt`, and optional `caption`. Sources accept HTTP(S) URLs or root-relative paths. Section images upload through the existing Services Cloudinary folder, `isaiahwebdev/services`. |

`deliverables` and `technologies` remain authoritative structured Service fields. Their builder sections only control position and visibility; they never store a second copy of the data.

`description` remains the Service overview/compatibility fallback. It is still used for summaries and SEO metadata. When a Service has no rendered custom sections, the public page uses the Phase 1 presentation: description, deliverables, and technologies. When custom sections render, those default blocks are not duplicated.

## Validation

- At most 20 sections per Service.
- Section heading: 200 characters; intro: 500 characters.
- Rich text and callout text: 4000 characters; text is required.
- List items: at most 30 entries, each up to 200 characters; at least one entry is required.
- Feature items: at most 20; titles up to 200 characters, descriptions up to 500 characters.
- Image source: 2048 characters; alt text: 300 characters and required; caption: 300 characters.
- Duplicate section IDs, unsupported types, arbitrary fields, and unsafe image sources are rejected.
- Draft records with no sections remain valid. Publishing rules are unchanged: at least one valid marketplace listing with exactly one preferred listing.

Frontend and backend schema copies are still deliberately duplicated because the static frontend and API deploy independently. Parity tests compare normalization and validation results.

## Admin editor

The Service editor now includes a **Content sections** fieldset where sections can be added, edited, duplicated, deleted (with confirmation), reordered, and enabled/disabled. Disabled sections stay visually dimmed in the editor and keep all their content.

The editor uses DOM-safe controls. User text is never inserted as raw HTML. Rich text is escaped, then only the supported inline formatting is converted to markup.

## Live preview

The preview reflects the current unsaved form state, including cover image, summary, sections, and marketplace listings. It reuses the public `renderServiceDetail()` renderer and the public Services CSS.

- **Desktop** mode shows the normal two-column presentation.
- **Mobile** mode constrains the frame and stacks the detail grid and feature grids.
- Switching modes only changes preview presentation. It does not save, publish, call the API, or emit analytics events.
- The preview contains no scripts and does not initialize the public page analytics listeners.

On narrow screens, the editor and preview remain stacked and usable.

## API and compatibility

Existing Phase 1 API routes are unchanged. Admin create/update endpoints accept `sections`; the public endpoint returns normalized sections for published Services. Draft Services remain private.

Existing Services without `sections` remain valid, publishable, editable, and publicly rendered with the Phase 1 fallback. Opening a legacy Service in the editor normalizes sections in memory only; new section data is persisted only when the user explicitly saves.

## Explicit exclusions

Phase 2 does not add URL metadata importing, marketplace synchronization, pricing, checkout, subscriptions, payments, new roles, a general page builder, new hosting, new database services, or automatic deployment.
