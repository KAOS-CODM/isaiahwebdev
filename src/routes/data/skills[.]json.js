
import { createFileRoute } from '@tanstack/react-router';
import { skillGroups } from '@/data/portfolio';

export const Route = createFileRoute('/data/skills.json')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const data = {
            categories: skillGroups.map((group) => ({
              id: group.id,
              index: group.index,
              name: group.title,
              description: group.note,
              icon: group.icon,
              primary: Boolean(group.primary),
              skills: group.items,
            })),
          };

          return new Response(JSON.stringify(data, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error('Failed to generate skills.json:', err);

          return new Response(
            JSON.stringify({ categories: [] }, null, 2),
            {
              status: 503,
              headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'no-store',
              },
            },
          );
        }
      },
    },
  },
});
