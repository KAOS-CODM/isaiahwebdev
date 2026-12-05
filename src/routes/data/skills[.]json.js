
import { createFileRoute } from '@tanstack/react-router';
import { skillGroups } from '@/data/portfolio';

export const Route = createFileRoute('/data/skills.json')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const skillCards = skillGroups.map((group) => ({
            icon: `fas fa-${group.id}`,
            title: group.title,
            description: group.note,
          }));

          const skillCategories = skillGroups.map((group) => ({
            name: group.title,
            icon: `fas fa-${group.id}`,
            skills: group.items,
          }));

          const data = {
            skillCards,
            skillCategories,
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
            JSON.stringify(
              { skillCards: [], skillCategories: [] },
              null,
              2,
            ),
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
