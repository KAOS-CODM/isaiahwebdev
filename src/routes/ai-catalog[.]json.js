
import { createFileRoute } from '@tanstack/react-router';
import {
  listProjects,
  listServices,
  listCertificates,
} from '@/api/content';
import { SITE_URL } from '@/config';

const AIR_CONTEXT =
  'https://agenticresourcediscovery.org/context/v1';

const baseUrl = SITE_URL.replace(/\/+$/, '');

const createIdentifier = (resource) => {
  const hostname = new URL(baseUrl).hostname;

  return `urn:air:${hostname}:portfolio:${resource}`;
};

const createEntry = ({
  identifier,
  displayName,
  type,
  url,
  description,
  tags,
  representativeQueries,
}) => ({
  '@context': AIR_CONTEXT,
  identifier,
  displayName,
  type,
  url,
  description,
  tags,
  representativeQueries,
});

const discoveryEntries = () => [
  createEntry({
    identifier: createIdentifier('llms-txt'),
    displayName: 'Isaiah Yemi Adelowo Portfolio llms.txt',
    type: 'text/plain',
    url: `${baseUrl}/llms.txt`,
    description:
      'Concise Markdown overview of the portfolio with links to its public pages and machine-readable resources.',
    tags: ['portfolio', 'documentation', 'llms.txt'],
    representativeQueries: [
      "give me an overview of Isaiah Yemi Adelowo's portfolio",
      "where can I find links to Isaiah Adelowo's public pages",
      'what kind of developer is Isaiah Adelowo',
    ],
  }),

  createEntry({
    identifier: createIdentifier('llms-full-txt'),
    displayName: 'Isaiah Yemi Adelowo Portfolio llms-full.txt',
    type: 'text/plain',
    url: `${baseUrl}/llms-full.txt`,
    description:
      'Expanded Markdown document containing the actual available public portfolio content.',
    tags: ['portfolio', 'documentation', 'llms-full.txt'],
    representativeQueries: [
      "give me a detailed overview of Isaiah Yemi Adelowo's portfolio",
      "show me all published projects and services from Isaiah Adelowo's portfolio",
      'what learning credentials and certificates does Isaiah Adelowo hold',
    ],
  }),

  createEntry({
    identifier: createIdentifier('projects-json'),
    displayName: 'Isaiah Yemi Adelowo Portfolio Projects JSON',
    type: 'application/json',
    url: `${baseUrl}/data/projects.json`,
    description:
      "Public JSON containing published portfolio projects, descriptions, technologies and public links.",
    tags: ['portfolio', 'projects', 'json'],
    representativeQueries: [
      'what projects has Isaiah Adelowo built',
      "show the web applications in Isaiah Adelowo's portfolio",
      "which technologies are used in Isaiah Adelowo's projects",
    ],
  }),

  createEntry({
    identifier: createIdentifier('services-json'),
    displayName: 'Isaiah Yemi Adelowo Portfolio Services JSON',
    type: 'application/json',
    url: `${baseUrl}/data/services.json`,
    description:
      'Public JSON containing published services with descriptions, deliverables, technologies and features.',
    tags: ['portfolio', 'services', 'json'],
    representativeQueries: [
      'what services does Isaiah Adelowo provide',
      'show the services offered by Isaiah Adelowo',
      "what deliverables does Isaiah Adelowo's service include",
    ],
  }),

  createEntry({
    identifier: createIdentifier('certificates-json'),
    displayName: 'Isaiah Yemi Adelowo Portfolio Certificates JSON',
    type: 'application/json',
    url: `${baseUrl}/data/certificates.json`,
    description:
      'Public JSON containing learning credentials and certificates with issuers, dates and verification details.',
    tags: ['portfolio', 'certificates', 'json'],
    representativeQueries: [
      'what certificates does Isaiah Adelowo hold',
      'show the learning credentials of Isaiah Adelowo',
      "which skills are verified by Isaiah Adelowo's certificates",
    ],
  }),

  createEntry({
    identifier: createIdentifier('skills-json'),
    displayName: 'Isaiah Yemi Adelowo Portfolio Skills JSON',
    type: 'application/json',
    url: `${baseUrl}/data/skills.json`,
    description:
      "Public JSON containing Isaiah Adelowo's technical skills and skill categories.",
    tags: ['portfolio', 'skills', 'json'],
    representativeQueries: [
      'what technical skills does Isaiah Adelowo have',
      'show the skill categories for Isaiah Adelowo',
      'what technologies is Isaiah Adelowo proficient in',
    ],
  }),

  createEntry({
    identifier: createIdentifier('sitemap-xml'),
    displayName: 'Isaiah Yemi Adelowo Sitemap XML',
    type: 'application/xml',
    url: `${baseUrl}/sitemap.xml`,
    description:
      'Public XML sitemap listing main portfolio pages and published content.',
    tags: ['portfolio', 'sitemap', 'xml'],
    representativeQueries: [
      "what pages are included in Isaiah Adelowo's sitemap",
      "show the site map for Isaiah Adelowo's portfolio",
    ],
  }),

  createEntry({
    identifier: createIdentifier('robots-txt'),
    displayName: 'Isaiah Yemi Adelowo robots.txt',
    type: 'text/plain',
    url: `${baseUrl}/robots.txt`,
    description:
      'Public robots.txt configuration controlling crawler access to the portfolio.',
    tags: ['portfolio', 'robots.txt'],
    representativeQueries: [
      "what is disallowed for crawlers on Isaiah Adelowo's portfolio",
      "show the robots.txt for Isaiah Adelowo's portfolio",
    ],
  }),
];

export const Route = createFileRoute('/ai-catalog.json')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const [projects, services, certificates] = await Promise.all([
            listProjects(),
            listServices(),
            listCertificates(),
          ]);

          // Published project entries.
          const projectEntries = projects
            .filter((project) => project.slug)
            .map((project) =>
              createEntry({
                identifier: createIdentifier(
                  `projects-${project.slug}`,
                ),
                displayName: `Isaiah Yemi Adelowo Portfolio Projects - ${project.name}`,
                type: 'text/html',
                url: `${baseUrl}/projects/${project.slug}`,
                description:
                  project.description ||
                  'Portfolio project by Isaiah Adelowo',
                tags: [
                  'portfolio',
                  'projects',
                  project.category || 'project',
                ],
                representativeQueries: [
                  'what projects has Isaiah Adelowo built',
                  "show the web applications in Isaiah Adelowo's portfolio",
                  "which technologies are used in Isaiah Adelowo's projects",
                ],
              }),
            );

          // Published service entries.
          const serviceEntries = services
            .filter((service) => service.slug)
            .map((service) =>
              createEntry({
                identifier: createIdentifier(
                  `services-${service.slug}`,
                ),
                displayName: `Isaiah Yemi Adelowo Portfolio Services - ${service.title}`,
                type: 'text/html',
                url: `${baseUrl}/services/${service.slug}`,
                description:
                  service.description || 'Service by Isaiah Adelowo',
                tags: [
                  'portfolio',
                  'services',
                  service.category || 'service',
                ],
                representativeQueries: [
                  'what services does Isaiah Adelowo provide',
                  'show the services offered by Isaiah Adelowo',
                  "what deliverables does Isaiah Adelowo's service include",
                ],
              }),
            );

          // Certificates open in portfolio modals, not individual detail pages.
          // Only actual issuer verification URLs are used as certificate links.
          const certificateEntries = certificates
            .filter(
              (certificate) =>
                certificate.slug &&
                (certificate.verificationUrl || certificate.verifyUrl),
            )
            .map((certificate) => {
              const verificationUrl =
                certificate.verificationUrl || certificate.verifyUrl;

              return createEntry({
                identifier: createIdentifier(
                  `certificates-${certificate.slug}`,
                ),
                displayName: `Isaiah Yemi Adelowo Portfolio Certificates - ${certificate.title || certificate.name}`,
                type: 'text/html',
                url: verificationUrl,
                description: [
                  certificate.issuer
                    ? `Issued by ${certificate.issuer}.`
                    : '',
                  certificate.description ||
                  'Certificate by Isaiah Adelowo',
                  certificate.credentialId
                    ? `Credential ID: ${certificate.credentialId}.`
                    : '',
                ]
                  .filter(Boolean)
                  .join(' '),
                tags: [
                  'portfolio',
                  'certificates',
                  certificate.category || 'credential',
                  ...(Array.isArray(certificate.skills)
                    ? certificate.skills
                    : []),
                ],
                representativeQueries: [
                  'what certificates does Isaiah Adelowo hold',
                  'show the learning credentials of Isaiah Adelowo',
                  "which skills are verified by Isaiah Adelowo's certificates",
                ],
              });
            });

          const catalog = {
            '@context': AIR_CONTEXT,
            entries: [
              ...projectEntries,
              ...serviceEntries,
              ...certificateEntries,
              ...discoveryEntries(),
            ],
          };

          return new Response(JSON.stringify(catalog, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control':
                'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
            },
          });
        } catch (err) {
          console.error('Failed to generate ai-catalog.json:', err);

          const fallbackCatalog = {
            '@context': AIR_CONTEXT,
            entries: discoveryEntries(),
          };

          return new Response(
            JSON.stringify(fallbackCatalog, null, 2),
            {
              status: 503,
              headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control':
                  'public, max-age=60, stale-while-revalidate=120',
              },
            },
          );
        }
      },
    },
  },
});
