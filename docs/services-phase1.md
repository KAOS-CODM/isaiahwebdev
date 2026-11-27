# Services Phase 1

Services are a first-class content type alongside Projects and Certificates. A Service describes one offer and can hold multiple marketplace listings. Phase 1 covers the CMS, public pages, SEO, analytics events and sitemap generation. It deliberately excludes pricing, checkout, subscriptions, payments and URL metadata importing.

## Routes

| Purpose | Path |
| --- | --- |
| Public listing | `/services` |
| Public detail | `/service?slug=<slug>` |
| Public API list | `GET /api/content/services` |
| Public API detail | `GET /api/content/services/:slug` |
| Admin API | `GET/POST /api/admin/services` |
| Admin API | `GET/PUT/DELETE /api/admin/services/:slug` |
| Admin publish/unpublish | `POST /api/admin/services/:slug/publish`, `POST /api/admin/services/:slug/unpublish` |
| Admin reorder | `PATCH /api/admin/services/reorder` |

`reorder` is registered before the `:slug` routes. All admin routes require the existing admin session.

Only `status === 'published'` Services are returned by the public API. Missing and draft slugs both return `404`.

## Data contract

Each Service stores:

- `slug`, `title`, `shortDescription`, `description`, `category`
- `deliverables[]`, `technologies[]`
- optional `image` with `src`, `alt`, `publicId`
- `seo` with `metaTitle`, `metaDescription`, `ogImage`
- `listings[]` with `id`, `platform`, `label`, `url`, `preferred`, `order`
- `status` (`draft` or `published`), `order`, `createdAt`, `updatedAt`
- optional `sections[]` for custom presentation (added in Phase 2; see [services-phase2.md](services-phase2.md))

Validation rules:

- Slugs are unique and URL-safe.
- Listing URLs must be absolute `http(s)` URLs; duplicate URLs within one Service are rejected.
- Exactly one listing must be preferred when listings exist.
- A draft may have zero listings; publishing requires at least one listing.
- Image and Open Graph image values accept HTTP(S) URLs or root-relative paths.
- New Services default to `draft`.

Supported platform labels in the CMS are Freelancer, Upwork, Fiverr and Other. Any valid HTTP(S) listing URL is accepted; there is no marketplace domain allowlist.

## Source layout

- `js/services-schema.js` — browser-side ESM normalization, validation and published filtering.
- `backend/src/lib/services-schema.js` — CommonJS parity copy used by the API.
- `backend/src/lib/service-store.js` — native MongoDB collection and CRUD helpers.
- `backend/src/lib/admin-services.js` — admin validation, document building and public projection.
- `backend/src/routes/admin-services.js` — authenticated admin routes.
- `backend/src/routes/services.js` — published-only public routes.
- `js/admin-api.js`, `js/admin.js`, `admin.html` — CMS client and UI.
- `js/services-page.js`, `js/service-detail-page.js`, `js/service-card.js`, `js/analytics-events.js` — public frontend modules.
- `services.html`, `service.html`, `css/services-public.css` — public pages and styling.
- `scripts/generate-services-sitemap.mjs` — manual sitemap regeneration.

The schema is intentionally duplicated because the static frontend and the backend are independently deployed and no new shared-path environment variable was approved. `backend/test/services-schema.test.js` enforces parity.

## CMS workflow

1. Open `/admin`, sign in and use **Services**.
2. Create a Service. It starts as a draft.
3. Add deliverables, technologies, optional cover image, SEO metadata and at least one listing.
4. Mark exactly one listing as preferred. Use listing order controls to arrange the rest.
5. Save, then publish. Publishing is blocked until the Service has a valid listing.
6. Use reorder to set the display order on `/services`, and unpublish or delete when needed.

Cover uploads use the Cloudinary folder `isaiahwebdev/services` (optionally with a slug subfolder). Media cleanup checks Project **and** Service references before deleting any asset, so an image shared by both is never removed.

## Public behavior

`/services` fetches only published Services, renders cards in CMS order and replaces the initial JSON-LD with a `CollectionPage` and `ItemList`. An unavailable API produces a visible error state; an empty list produces an explicit empty state.

`/service?slug=<slug>` resolves the slug from the query string. The HTML shell starts `noindex` with an empty JSON-LD array. After a valid published Service resolves, the page applies indexable metadata, canonical URL, Open Graph/Twitter tags, `Service` and `BreadcrumbList` JSON-LD, the preferred-marketplace CTA, other listings and a direct contact CTA. Invalid, not-found and failed requests keep the page non-indexable. There are no prices, ratings or `Offer` markup in Phase 1.

Analytics events are `view_service`, `service_listing_click` and `service_contact_click`. They carry only content identifiers such as slug, listing id and platform. Listing and contact links also carry `data-analytics-suppress`, so the generic `outbound_click` and `contact_click` handlers do not double-count the same interaction.

## Manual sitemap regeneration

The sitemap generator is manual and fails closed; it never deploys.

```bash
# From the repository root, after publishing Services to production:
node scripts/generate-services-sitemap.mjs

# Verify without writing:
node scripts/generate-services-sitemap.mjs --check

# Use a recorded API response for local testing:
node scripts/generate-services-sitemap.mjs --input tests/fixtures/production-services-api.json
```

The generator reads `sitemap.xml`, preserves the six existing static URLs, removes previously generated Service URLs, then appends `/services` and one `/service?slug=<slug>` URL per published Service. It de-duplicates by `<loc>`, validates the XML and writes only after the production API returns usable data. If the API fails or the response shape is invalid, the file is left untouched.

After generation, review the diff, commit/deploy the updated `sitemap.xml` through the normal site deployment process, then request a fresh crawl in Search Console. No deployment is performed by the script.

## Verification

```bash
node --test tests/*.test.mjs
cd backend && npm test
node scripts/generate-static-projects.mjs --input tests/fixtures/production-projects-api.json --check
node scripts/generate-services-sitemap.mjs --check --input tests/fixtures/production-services-api.json
```

The tests cover schema parity, the store, admin CRUD/auth, publish/unpublish, listing validation, media reference safety, published-only public responses, rendering states, query-string resolution, SEO/structured data, analytics suppression, static route registration and sitemap success/failure paths.

## Deployment notes

- Deploy the backend API so `/api/content/services` and the admin Services routes are live.
- Deploy the static frontend files (`services.html`, `service.html`, public JS modules and CSS).
- Both deployments remain independently accessible; there are no redirects between them.
- Cloudinary credentials and MongoDB configuration are unchanged; no new environment variable was added.
- Production data is only changed through the authenticated admin CMS after deployment.

For the flexible content builder and live preview added later, see [services-phase2.md](services-phase2.md).
