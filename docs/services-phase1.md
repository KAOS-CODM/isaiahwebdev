# Services Phase 1

Services are a first-class content type alongside Projects and Certificates. A Service describes one offer and can hold multiple marketplace listings. Phase 1 covers the CMS, public pages, SEO, analytics and sitemap coverage. It deliberately excludes pricing, checkout, subscriptions, payments and URL metadata importing.

## Routes

| Purpose | Path |
| --- | --- |
| Public listing | `/services` |
| Public detail | `/services/<slug>` |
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

- `backend/src/lib/services-schema.js` — authoritative CommonJS normalization, validation, published filtering and detail-path helpers used by the API.
- `backend/src/lib/service-store.js` — native MongoDB collection and CRUD helpers.
- `backend/src/lib/admin-services.js` — admin validation, document building and public projection.
- `backend/src/routes/admin-services.js` — authenticated admin routes.
- `backend/src/routes/services.js` — published-only public routes.
- `src/api/content.js` — frontend consumer of the normalized public Services API.
- `src/routes/_site/services.index.jsx`, `src/routes/_site/services.$slug.jsx` — public listing and detail routes.
- `src/components/site/ServiceCard.jsx`, `src/components/site/ServiceSections.jsx` — public cards and section rendering.
- `src/routes/admin.services.*.jsx`, `src/components/admin/editors/ServiceEditor.jsx`, `src/components/admin/lists/ServicesList.jsx` — CMS client and UI.
- `src/routes/service.jsx` — legacy query-string compatibility route.
- `src/routes/sitemap[.]xml.js` — dynamic, fail-closed sitemap including published Services.

The backend schema is authoritative. The frontend consumes normalized data through `src/api/content.js`; it does not import a browser-side copy of the schema. `backend/test/services-schema.test.js` covers backend normalization, validation, published filtering and the public API projection.

## CMS workflow

1. Open `/admin`, sign in and use **Services**.
2. Create a Service. It starts as a draft.
3. Add deliverables, technologies, optional cover image, SEO metadata and at least one listing.
4. Mark exactly one listing as preferred. Use listing order controls to arrange the rest.
5. Save, then publish. Publishing is blocked until the Service has a valid listing.
6. Use reorder to set the display order on `/services`, and unpublish or delete when needed.

Cover uploads use the Cloudinary folder `isaiahwebdev/services` (optionally with a slug subfolder). Media cleanup checks Project **and** Service references before deleting any asset, so an image shared by both is never removed.

## Public behavior

`/services` fetches only published Services and renders cards in CMS order. An unavailable API produces a visible error state; an empty list produces an explicit empty state. No fallback content is substituted.

`/services/<slug>` resolves the slug from the URL path. A valid published Service applies indexable metadata, canonical URL, Open Graph/Twitter tags, `Service` JSON-LD, the preferred-marketplace CTA, other listings and a direct contact CTA. Invalid, not-found and failed requests show a visible unavailable state. The legacy `/service?slug=<slug>` route forwards to the canonical path. There are no prices, ratings or `Offer` markup in Phase 1.

GA4 page views are emitted from the app root. The contact form emits a `contact_form_submit` event when submission is attempted. The old static-frontend service analytics events (`view_service`, `service_listing_click`, `service_contact_click`) were retired with the static modules and are not part of the current React app.

## Sitemap

The canonical sitemap is generated at request time by `src/routes/sitemap[.]xml.js`. It combines the static public routes with published Projects and Services from the content APIs, de-duplicates URLs by `<loc>`, XML-escapes values, and fails closed with a `503` if either content API cannot be read. `wrangler.jsonc` configures `assets.run_worker_first` for `/sitemap.xml` and `/robots.txt`.

The former `scripts/generate-services-sitemap.mjs` workflow and the committed `public/sitemap.xml` snapshot are retired. The script remains on the local machine only and is not part of the current deployment or Git tracking.

## Verification

```bash
npm --prefix backend test
```

With the frontend dev server running, request `/sitemap.xml` and `/robots.txt` and confirm:

- `200` with `application/xml` and `text/plain` content types.
- Published Project and Service URLs are present once each.
- No certificate-detail or other non-existent routes are emitted.
- The sitemap returns `503` if the content API is unavailable.

The backend tests cover schema normalization/validation, the store, admin CRUD/auth, publish/unpublish, listing validation, media reference safety, published-only public responses, rendering states, slug resolution and SEO/structured data. The dynamic SEO routes are verified over HTTP as described above.

## Deployment notes

- Deploy the backend API so `/api/content/services` and the admin Services routes are live.
- Deploy the root React/TanStack frontend to Cloudflare Pages/Workers.
- The backend does not serve or redirect between Services pages; public pages are owned by the frontend.
- Cloudinary credentials and MongoDB configuration are unchanged; no new environment variable was added.
- Production data is only changed through the authenticated admin CMS after deployment.

For the flexible content builder and live preview added later, see [services-phase2.md](services-phase2.md).
