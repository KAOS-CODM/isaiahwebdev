
import { createFileRoute } from '@tanstack/react-router';
import {
  listProjects,
  listServices,
  listCertificates,
} from '@/api/content';
import { profile, skillGroups } from '@/data/portfolio';
import { SITE_URL } from '@/config';

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () => {
        const baseUrl = SITE_URL.replace(/\/+$/, '');

        const addList = (lines, label, values) => {
          if (!Array.isArray(values) || values.length === 0) return;

          const validValues = values.filter(
            (value) =>
              value !== undefined &&
              value !== null &&
              value !== '',
          );

          if (!validValues.length) return;

          lines.push(`${label}:`);

          for (const value of validValues) {
            lines.push(`- ${value}`);
          }

          lines.push('');
        };

        const addField = (lines, label, value) => {
          if (
            value === undefined ||
            value === null ||
            value === ''
          ) {
            return;
          }

          lines.push(`${label}: ${value}`);
        };

        // Avoid printing the short description twice when the long
        // description begins with the same text.
        const addDescriptions = (lines, shortValue, longValue) => {
          const shortDescription = String(shortValue || '').trim();
          let fullDescription = String(longValue || '').trim();

          if (
            shortDescription &&
            fullDescription.startsWith(shortDescription)
          ) {
            fullDescription = fullDescription
              .slice(shortDescription.length)
              .trim();
          }

          if (shortDescription) {
            lines.push('');
            lines.push(shortDescription);
          }

          if (fullDescription) {
            lines.push('');
            lines.push(fullDescription);
          }
        };

        // Render service sections according to the normalized CMS
        // schema. Technologies and deliverables are sourced from
        // the parent service object.
        const addServiceSections = (lines, sections, service) => {
          if (!Array.isArray(sections) || sections.length === 0) {
            return;
          }

          const hasItems = (items) =>
            Array.isArray(items) &&
            items.some(
              (item) =>
                item !== undefined &&
                item !== null &&
                String(item).trim() !== '',
            );

          const enabledSections = sections
            .filter(
              (section) =>
                section &&
                section.enabled !== false &&
                section.type,
            )
            .sort(
              (a, b) =>
                (Number(a.order) || 0) -
                (Number(b.order) || 0) ||
                String(a.id || '').localeCompare(
                  String(b.id || ''),
                ),
            );

          const sectionHasContent = (section) => {
            const content = section.content || {};

            switch (section.type) {
              case 'richText':
              case 'callout':
                return Boolean(content.text);

              case 'bulletList':
              case 'numberedList':
                return hasItems(content.items);

              case 'featureGrid':
                return (
                  Array.isArray(content.items) &&
                  content.items.some(
                    (item) =>
                      item?.title ||
                      item?.description,
                  )
                );

              case 'technologyList':
                return hasItems(service.technologies);

              case 'deliverables':
                return hasItems(service.deliverables);

              case 'image':
                return Boolean(
                  content.src ||
                  content.alt ||
                  content.caption,
                );

              default:
                return false;
            }
          };

          // Do not render sections that have neither an intro
          // nor meaningful content. This prevents empty headings.
          const visibleSections = enabledSections.filter(
            (section) =>
              Boolean(section.intro) ||
              sectionHasContent(section),
          );

          if (!visibleSections.length) return;

          lines.push('#### Service Details');
          lines.push('');

          for (const section of visibleSections) {
            const content = section.content || {};

            if (section.heading) {
              lines.push(`##### ${section.heading}`);
              lines.push('');
            }

            if (section.intro) {
              lines.push(String(section.intro).trim());
              lines.push('');
            }

            switch (section.type) {
              case 'richText': {
                if (content.text) {
                  lines.push(String(content.text).trim());
                  lines.push('');
                }
                break;
              }

              case 'bulletList': {
                if (Array.isArray(content.items)) {
                  for (const item of content.items) {
                    if (item) {
                      lines.push(`- ${item}`);
                    }
                  }

                  lines.push('');
                }
                break;
              }

              case 'numberedList': {
                if (Array.isArray(content.items)) {
                  let number = 1;

                  for (const item of content.items) {
                    if (!item) continue;

                    lines.push(`${number}. ${item}`);
                    number += 1;
                  }

                  lines.push('');
                }
                break;
              }

              case 'featureGrid': {
                if (Array.isArray(content.items)) {
                  for (const item of content.items) {
                    if (!item) continue;

                    if (item.title) {
                      lines.push(`**${item.title}**`);
                    }

                    if (item.description) {
                      lines.push(
                        String(item.description).trim(),
                      );
                    }

                    if (
                      item.title ||
                      item.description
                    ) {
                      lines.push('');
                    }
                  }
                }
                break;
              }

              case 'technologyList': {
                for (const item of service.technologies || []) {
                  if (item) {
                    lines.push(`- ${item}`);
                  }
                }

                if (hasItems(service.technologies)) {
                  lines.push('');
                }
                break;
              }

              case 'deliverables': {
                for (const item of service.deliverables || []) {
                  if (item) {
                    lines.push(`- ${item}`);
                  }
                }

                if (hasItems(service.deliverables)) {
                  lines.push('');
                }
                break;
              }

              case 'callout': {
                if (content.text) {
                  lines.push(
                    `> ${String(content.text).trim()}`,
                  );
                  lines.push('');
                }
                break;
              }

              case 'image': {
                if (content.src) {
                  lines.push(`Image: ${content.src}`);
                }

                if (content.alt) {
                  lines.push(
                    `Image description: ${content.alt}`,
                  );
                }

                if (content.caption) {
                  lines.push(
                    `Image caption: ${content.caption}`,
                  );
                }

                if (
                  content.src ||
                  content.alt ||
                  content.caption
                ) {
                  lines.push('');
                }
                break;
              }

              default: {
                // Ignore unsupported section types.
                break;
              }
            }
          }
        };

        try {
          const [
            projects,
            services,
            certificates,
          ] = await Promise.all([
            listProjects(),
            listServices(),
            listCertificates(),
          ]);

          const lines = [];

          // Identity and professional introduction
          lines.push(`# ${profile.name || 'Isaiah Yemi Adelowo'}`);
          lines.push('');
          lines.push('> Frontend Web Developer · Founder of Kaostech');
          lines.push('');

          lines.push(
            `${profile.name || 'Isaiah Yemi Adelowo'} is a Nigerian web developer and the founder of Kaostech, a technology brand focused on building websites, web applications, and practical digital products.`,
          );
          lines.push('');

          lines.push(
            'With over three years of experience building for the web, his primary area of work is frontend engineering: turning ideas and requirements into responsive, functional, and accessible digital experiences. He works with modern web technologies to develop interfaces that are not only visually coherent but also usable, maintainable, and connected to real application functionality.',
          );
          lines.push('');

          lines.push(
            'His work extends beyond new website development. He also investigates and resolves problems in existing websites, including broken layouts, JavaScript errors, responsiveness issues, interface inconsistencies, and performance bottlenecks. His approach combines debugging, technical investigation, and targeted implementation rather than treating every problem as a reason to rebuild from scratch.',
          );
          lines.push('');

          lines.push(
            'Across his projects, he works with frontend technologies, JavaScript-based backend development, APIs, databases, and third-party integrations. His interests include web application engineering, digital product development, developer tooling, and making useful technology more accessible.',
          );
          lines.push('');

          lines.push(
            'Through Kaostech, he develops client-facing web solutions and explores independent digital products. His portfolio documents this work through practical projects spanning e-commerce, fintech, education technology, blockchain, and business websites.',
          );
          lines.push('');

          lines.push(
            'Professional focus: Website development, frontend engineering, website debugging, responsive design, usability, performance, and web application development.',
          );
          lines.push('');

          addField(lines, 'Location', profile.location);
          addField(lines, 'Availability', profile.availability);

          lines.push(
            'Education: B.Tech Computer Science, Abubakar Tafawa Balewa University (ATBU), Bauchi.',
          );
          lines.push('');

          // Professional profile
          lines.push('## Professional Profile');
          addField(lines, 'Name', profile.name);
          addField(lines, 'Professional role', profile.role);
          addField(lines, 'Location', profile.location);
          addField(lines, 'Timezone', profile.timezone);
          addField(lines, 'Availability', profile.availability);
          lines.push('');

          // Professional focus
          lines.push('## Professional Focus');
          lines.push(
            'His work is centered on building, improving, and maintaining websites and web applications.',
          );
          lines.push('');
          lines.push('Core areas of work include:');
          lines.push('- Frontend website development and implementation');
          lines.push('- Responsive web design and interface development');
          lines.push('- Website debugging and frontend troubleshooting');
          lines.push('- Identifying and resolving website issues');
          lines.push('- Usability and accessibility improvements');
          lines.push('- Website performance and optimization');
          lines.push('- API integration and dynamic data handling');
          lines.push('- Backend-connected web application development');
          lines.push('- Database and third-party service integration');
          lines.push('');

          // Development approach
          lines.push('## Development Approach');
          lines.push(
            'Isaiah approaches web development as more than visual implementation. A website should work across devices, communicate clearly, handle its intended interactions, and connect reliably to the systems behind it.',
          );
          lines.push('');
          lines.push(
            'His technical work combines interface development with practical debugging, integration, and problem-solving. He is interested in understanding why something is not working, identifying the underlying issue, and implementing a useful solution.',
          );
          lines.push('');

          // Skills and technologies
          lines.push('## Skills and Technologies');
          lines.push(
            'The following groups distinguish his primary development skills, supporting technologies, tools, and areas currently being explored.',
          );
          lines.push('');

          for (const group of skillGroups || []) {
            if (!group?.title) continue;

            lines.push(`### ${group.title}`);

            if (group.note) {
              lines.push(group.note);
              lines.push('');
            }

            addList(
              lines,
              'Technologies and skills',
              group.items,
            );
          }

          // Published projects
          lines.push('## Selected Projects');
          lines.push(
            'These projects demonstrate different aspects of Isaiah’s development work, including website development, web applications, fintech, education technology, and digital product experiences.',
          );
          lines.push('');

          if (!projects.length) {
            lines.push(
              'No published projects are currently available.',
            );
            lines.push('');
          }

          for (const project of projects) {
            if (!project.slug) continue;

            lines.push(`### ${project.name || project.slug}`);

            addField(
              lines,
              'Project page',
              `${baseUrl}/projects/${project.slug}`,
            );

            addField(lines, 'Category', project.category);
            addField(lines, 'Role', project.role);
            addField(
              lines,
              'Development status',
              project.developmentStatus,
            );
            addField(lines, 'Status', project.status);

            addDescriptions(
              lines,
              project.description,
              project.longDescription,
            );

            if (project.problemStatement) {
              lines.push('');
              lines.push('**Problem addressed**');
              lines.push(project.problemStatement);
            }

            if (project.solution) {
              lines.push('');
              lines.push('**Solution**');
              lines.push(project.solution);
            }

            addList(lines, 'Key features', project.keyFeatures);
            addList(lines, 'Technologies', project.technologies);

            addField(lines, 'Live website', project.site);
            addField(lines, 'Source code', project.github);

            lines.push('');
          }

          // Published services
          lines.push('## Professional Services');
          lines.push(
            'Isaiah offers practical website development and improvement services. These services address both new development requirements and problems affecting existing websites.',
          );
          lines.push('');

          if (!services.length) {
            lines.push(
              'No published services are currently available.',
            );
            lines.push('');
          }

          for (const service of services) {
            if (!service.slug) continue;

            lines.push(`### ${service.title || service.slug}`);

            addField(
              lines,
              'Service page',
              `${baseUrl}/services/${service.slug}`,
            );

            addField(lines, 'Category', service.category);

            addDescriptions(
              lines,
              service.description,
              service.longDescription,
            );

            // Detect whether the CMS has a corresponding section.
            // Lists are rendered inside those sections when present,
            // otherwise they appear in the service overview.
            const hasSection = (type) =>
              Array.isArray(service.sections) &&
              service.sections.some(
                (section) =>
                  section &&
                  section.enabled !== false &&
                  section.type === type,
              );

            if (!hasSection('deliverables')) {
              addList(
                lines,
                'Deliverables',
                service.deliverables,
              );
            }

            if (!hasSection('technologyList')) {
              addList(
                lines,
                'Technologies',
                service.technologies,
              );
            }

            // mapService() already returns normalized sections.
            addServiceSections(
              lines,
              service.sections,
              service,
            );

            // Service listings use the normalized mapService()
            // structure.
            if (
              Array.isArray(service.listings) &&
              service.listings.length
            ) {
              const validListings = service.listings.filter(
                (listing) => listing?.url,
              );

              if (validListings.length) {
                lines.push('Available service listings:');

                for (const listing of validListings) {
                  const label =
                    listing.label ||
                    listing.platform ||
                    'Service';

                  const preferred = listing.preferred
                    ? ' (Preferred)'
                    : '';

                  lines.push(
                    `- [${label}](${listing.url})${preferred}`,
                  );
                }

                lines.push('');
              }
            }

            lines.push('');
          }

          // Certificates and credentials
          lines.push('## Certificates and Credentials');
          lines.push(
            'The following credentials are published in the portfolio. Verification links point to the issuing platform where available.',
          );
          lines.push('');

          if (!certificates.length) {
            lines.push(
              'No published certificates are currently available.',
            );
            lines.push('');
          }

          for (const certificate of certificates) {
            if (!certificate.slug) continue;

            lines.push(
              `### ${certificate.title || certificate.name || certificate.slug}`,
            );

            addField(lines, 'Issuer', certificate.issuer);
            addField(lines, 'Category', certificate.category);

            addField(
              lines,
              'Date issued',
              certificate.issueDate || certificate.date,
            );

            addField(
              lines,
              'Expiry date',
              certificate.expiryDate || certificate.expires,
            );

            addField(
              lines,
              'Credential ID',
              certificate.credentialId,
            );

            if (certificate.description) {
              lines.push('');
              lines.push(certificate.description);
            }

            addList(
              lines,
              'Skills demonstrated',
              certificate.skills,
            );

            // Certificates do not have individual portfolio
            // detail pages. Link only to the actual verification URL.
            addField(
              lines,
              'Verification',
              certificate.verificationUrl,
            );

            lines.push('');
          }

          // Website navigation
          lines.push('## Website Navigation');

          const pages = [
            ['Home', '/'],
            ['About', '/about'],
            ['Projects', '/projects'],
            ['Services', '/services'],
            ['Certificates', '/certificates'],
            ['Résumé', '/resume'],
            ['Contact', '/contact'],
          ];

          for (const [label, path] of pages) {
            lines.push(`- [${label}](${baseUrl}${path})`);
          }

          lines.push('');

          // Contact and professional links
          lines.push('## Contact and Professional Links');

          addField(
            lines,
            'Email',
            profile.email ? `mailto:${profile.email}` : null,
          );

          addField(lines, 'GitHub', profile.github);
          addField(lines, 'X', profile.x);
          addField(lines, 'WhatsApp', profile.whatsapp);
          addField(lines, 'Fiverr', profile.fiverr);
          lines.push('');

          // Machine-readable resources
          lines.push('## Machine-Readable Resources');
          lines.push(
            'The following resources provide additional structured information about the portfolio:',
          );
          lines.push('');

          lines.push(`- [AI Catalog](${baseUrl}/ai-catalog.json)`);
          lines.push(`- [Projects JSON](${baseUrl}/data/projects.json)`);
          lines.push(`- [Services JSON](${baseUrl}/data/services.json)`);
          lines.push(`- [Certificates JSON](${baseUrl}/data/certificates.json)`);
          lines.push(`- [Skills JSON](${baseUrl}/data/skills.json)`);
          lines.push(`- [Sitemap](${baseUrl}/sitemap.xml)`);
          lines.push(`- [Robots](${baseUrl}/robots.txt)`);
          lines.push('');

          lines.push('---');
          lines.push(
            'This document is generated dynamically from the portfolio profile, skills, and published CMS content.',
          );

          return new Response(lines.join('\n'), {
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error(
            'Failed to generate llms-full.txt:',
            err,
          );

          const fallback = [
            `# ${profile.name || 'Isaiah Yemi Adelowo'}`,
            '',
            '> Frontend Web Developer · Founder of Kaostech',
            '',
            `${profile.name || 'Isaiah Yemi Adelowo'} is a Nigerian web developer and the founder of Kaostech, a technology brand focused on building websites, web applications, and practical digital products.`,
            '',
            'With over three years of experience building for the web, his primary focus is frontend engineering, responsive interfaces, accessibility, and practical user experiences.',
            '',
            'His work also includes investigating and resolving problems in existing websites, including broken layouts, JavaScript errors, responsiveness issues, and performance bottlenecks.',
            '',
            'Across his projects, he works with frontend technologies, JavaScript-based backend development, APIs, databases, and third-party integrations.',
            '',
            '## Professional Focus',
            '- Website development',
            '- Frontend engineering',
            '- Website debugging and bug fixes',
            '- Responsive design and usability',
            '- Website performance improvements',
            '- API and third-party service integrations',
            '- Web application development',
            '',
            '## Skills and Technologies',
            ...(skillGroups || []).flatMap((group) => [
              ...(group?.title
                ? [`### ${group.title}`]
                : []),
              ...(group?.note ? [group.note] : []),
              ...((group?.items || []).map(
                (item) => `- ${item}`,
              )),
              '',
            ]),
            '## Website Navigation',
            `- [Home](${baseUrl}/)`,
            `- [About](${baseUrl}/about)`,
            `- [Projects](${baseUrl}/projects)`,
            `- [Services](${baseUrl}/services)`,
            `- [Certificates](${baseUrl}/certificates)`,
            `- [Résumé](${baseUrl}/resume)`,
            `- [Contact](${baseUrl}/contact)`,
            '',
            '## Contact and Professional Links',
            ...(profile.email
              ? [`- Email: mailto:${profile.email}`]
              : []),
            ...(profile.github
              ? [`- GitHub: ${profile.github}`]
              : []),
            ...(profile.x ? [`- X: ${profile.x}`] : []),
            ...(profile.whatsapp
              ? [`- WhatsApp: ${profile.whatsapp}`]
              : []),
            ...(profile.fiverr
              ? [`- Fiverr: ${profile.fiverr}`]
              : []),
            '',
            '## Machine-Readable Resources',
            `- [AI Catalog](${baseUrl}/ai-catalog.json)`,
            `- [Projects JSON](${baseUrl}/data/projects.json)`,
            `- [Services JSON](${baseUrl}/data/services.json)`,
            `- [Certificates JSON](${baseUrl}/data/certificates.json)`,
            `- [Skills JSON](${baseUrl}/data/skills.json)`,
            '',
            'Full portfolio content is temporarily unavailable.',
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
