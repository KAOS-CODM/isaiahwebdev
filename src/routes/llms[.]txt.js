
import { createFileRoute } from '@tanstack/react-router';
import { listProjects, listServices } from '@/api/content';
import { profile, skillGroups } from '@/data/portfolio';
import { SITE_URL } from '@/config';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const [projects, services] = await Promise.all([
            listProjects(),
            listServices(),
          ]);

          const lines = [];

          lines.push(`# ${profile.name}`);
          lines.push('> Frontend Web Developer and founder of Kaostech.');
          lines.push('');

          lines.push('## Website');
          lines.push(`- [Home](${SITE_URL})`);
          lines.push(`- [About](${SITE_URL}/about)`);
          lines.push(`- [Projects](${SITE_URL}/projects)`);
          lines.push(`- [Services](${SITE_URL}/services)`);
          lines.push(`- [Certificates](${SITE_URL}/certificates)`);
          lines.push(`- [Resume](${SITE_URL}/resume)`);
          lines.push(`- [Contact](${SITE_URL}/contact)`);
          lines.push('');

          lines.push('## Projects');

          for (const project of projects) {
            if (!project.slug) continue;

            const url = `${SITE_URL}/projects/${project.slug}`;

            lines.push(
              `- [${project.name}](${url}) - ${project.description ?? ''}`,
            );
          }

          lines.push('');

          lines.push('## Services');

          for (const service of services) {
            if (!service.slug) continue;

            const url = `${SITE_URL}/services/${service.slug}`;
            const description = service.description || service.category || '';

            lines.push(
              `- [${service.title}](${url}) - ${description}`,
            );
          }

          lines.push('');

          lines.push('## Skills and Technologies');

          for (const group of skillGroups) {
            lines.push(`### ${group.title}`);

            for (const item of group.items) {
              lines.push(`- ${item}`);
            }

            lines.push('');
          }

          lines.push('## Contact');
          lines.push(`- Email: mailto:${profile.email}`);
          lines.push(`- GitHub: ${profile.github}`);
          lines.push(`- X: ${profile.x}`);
          lines.push(`- WhatsApp: ${profile.whatsapp}`);
          lines.push(`- Fiverr: ${profile.fiverr}`);
          lines.push('');

          lines.push('---');
          lines.push(
            'Generated dynamically from published portfolio content.',
          );

          return new Response(lines.join('\n'), {
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error('Failed to generate llms.txt:', err);

          const fallback = [
            `# ${profile.name}`,
            '> Frontend Web Developer and founder of Kaostech.',
            '',
            '## Website',
            `- [Home](${SITE_URL})`,
            `- [About](${SITE_URL}/about)`,
            `- [Contact](${SITE_URL}/contact)`,
          ].join('\n');

          return new Response(fallback, {
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control':
                'public, max-age=60, stale-while-revalidate=120',
            },
          });
        }
      },
    },
  },
});
