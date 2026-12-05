import { createFileRoute } from '@tanstack/react-router';
import { listServices } from '@/api/content';

export const Route = createFileRoute('/data/services.json')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const data = await listServices();

          return new Response(JSON.stringify(data, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error('Failed to generate services.json:', err);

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