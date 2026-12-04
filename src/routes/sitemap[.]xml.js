import { createFileRoute } from '@tanstack/react-router';
import { SITE_URL } from '@/config';
import { listProjects, listServices } from '@/api/content';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const origin = SITE_URL;

        // Join the canonical origin and a route path without doubling slashes.
        const makeLoc = (path) => {
          const clean = String(path).replace(/^\/+|\/+$/g, '');
          return clean ? `${origin}/${clean}` : `${origin}/`;
        };

        // Escape XML special characters in generated values.
        const escapeXml = (value) => {
          return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
        };

        // Entries: { loc, lastmod?, changefreq?, priority? }
        const entries = [];

        // 1. Static canonical routes that exist in this application.
        const staticRoutes = [
          { path: '/',            changefreq: 'monthly', priority: '1.0' },
          { path: '/about',       changefreq: 'yearly',  priority: '0.6' },
          { path: '/process',     changefreq: 'yearly',  priority: '0.6' },
          { path: '/projects',    changefreq: 'weekly',  priority: '0.9' },
          { path: '/services',    changefreq: 'weekly',  priority: '0.7' },
          { path: '/certificates', changefreq: 'monthly', priority: '0.7' },
          { path: '/contact',     changefreq: 'yearly',  priority: '0.6' },
          { path: '/resume',      changefreq: 'yearly',  priority: '0.6' },
        ];
        for (const { path, changefreq, priority } of staticRoutes) {
          entries.push({
            loc: makeLoc(path),
            lastmod: null, // no date for static routes
            changefreq,
            priority,
          });
        }

        // 2. Published dynamic content. Both collections are required: if either
        // request fails, fail the whole sitemap with a 503 instead of returning
        // a successful response that silently omits published URLs.
        let projects;
        let services;
        try {
          [projects, services] = await Promise.all([listProjects(), listServices()]);
        } catch (err) {
          return new Response('Sitemap temporarily unavailable.', {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          });
        }

        // Published projects (backend only exposes published records).
        for (const proj of projects) {
          if (proj.slug) {
            entries.push({
              loc: makeLoc(`/projects/${proj.slug}`),
              lastmod: null, // the public API does not expose an update timestamp
              changefreq: 'monthly',
              priority: '0.7',
            });
          }
        }

        // Published services (backend only exposes published records).
        for (const svc of services) {
          if (svc.slug) {
            entries.push({
              loc: makeLoc(`/services/${svc.slug}`),
              lastmod: null, // the public API does not expose an update timestamp
              changefreq: 'monthly',
              priority: '0.6',
            });
          }
        }

        // 3. Deduplicate URLs by 'loc' (keep first occurrence).
        const seen = new Set();
        const uniqueEntries = entries.filter((e) => {
          if (!e.loc || seen.has(e.loc)) return false;
          seen.add(e.loc);
          return true;
        });

        // 4. Build XML.
        const urlElements = uniqueEntries
          .map((e) => {
            const parts = ['  <url>'];
            parts.push(`    <loc>${escapeXml(e.loc)}</loc>`);
            if (e.lastmod) {
              parts.push(`    <lastmod>${escapeXml(e.lastmod)}</lastmod>`);
            }
            if (e.changefreq) {
              parts.push(`    <changefreq>${escapeXml(e.changefreq)}</changefreq>`);
            }
            if (e.priority) {
              parts.push(`    <priority>${escapeXml(e.priority)}</priority>`);
            }
            parts.push('  </url>');
            return parts.join('\n');
          })
          .join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlElements}\n</urlset>`;

        return new Response(xml, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
          },
        });
      },
    },
  },
});
