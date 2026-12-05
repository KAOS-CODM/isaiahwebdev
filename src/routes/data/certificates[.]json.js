import { createFileRoute } from '@tanstack/react-router';
import { listCertificates } from '@/api/content';

export const Route = createFileRoute('/data/certificates.json')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const data = await listCertificates();

          return new Response(JSON.stringify(data, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error('Failed to generate certificates.json:', err);

          return new Response(JSON.stringify([], null, 2), {
            status: 503,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          });
        }
      },
    },
  },
});