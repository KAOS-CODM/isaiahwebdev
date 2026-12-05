import { createFileRoute } from '@tanstack/react-router';
import { listProjects } from '@/api/content';

export const Route = createFileRoute('/data/projects.json')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const data = await listProjects();

          return new Response(JSON.stringify(data, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error('Failed to generate projects.json:', err);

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