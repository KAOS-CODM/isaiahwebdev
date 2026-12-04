import { createFileRoute } from '@tanstack/react-router';
import { SITE_URL } from '@/config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const base = SITE_URL.replace(/\/+$/, '');

        // Build the sitemap declaration from SITE_URL
        const sitemapUrl = `${base}/sitemap.xml`;

        // Robots policy content. Only paths that exist in this application are
        // disallowed; the admin panel is the only private area on this origin.
        const content = [
          'User-agent: *',
          'Allow: /',
          'Disallow: /admin',
          'Disallow: /admin/',
          `Sitemap: ${sitemapUrl}`,
        ].join('\n');

        return new Response(content, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          },
        });
      },
    },
  },
});