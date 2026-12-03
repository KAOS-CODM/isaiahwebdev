const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const {
  buildProjectPage,
  canonicalUrl,
  safeJsonLd,
} = require('../src/lib/project-page.js');
const { findPublishedProjectBySlug, isValidSlug } = require('../src/lib/project-store.js');
const { extractProjectSlug } = require('../src/routes/legacy-redirects.js');
const { loadProjectSchema } = require('../src/lib/project-schema.js');

const schemaPromise = loadProjectSchema();
const SITE_URL = 'https://isaiahweb.pages.dev';

/**
 * Tests for the project renderer retained for authenticated admin previews,
 * plus the legacy project-page redirect helper. Public project pages themselves
 * are covered in static.test.js.
 */

function mockDb(docs) {
  return {
    collection: () => ({
      find: (filter) => ({
        toArray: async () => {
          if (filter && typeof filter.slug === 'string') {
            return docs.filter((doc) => doc.slug === filter.slug);
          }
          return docs;
        },
      }),
    }),
  };
}

const PUBLISHED_PROJECT = {
  slug: 'recipe-submission-website',
  title: 'Recipe Submission Website',
  description: 'A full-stack recipe platform with authentication.',
  technologies: ['JavaScript', 'Node.js'],
  images: [
    { src: 'images/recipe/one.jpeg', alt: 'Homepage' },
    { src: 'images/recipe/two.jpeg', alt: 'Dashboard' },
  ],
  site: 'https://example.com/live',
  github: 'https://github.com/example/repo',
  status: 'published',
  featured: true,
  order: 0,
};

function jsonLdBlocks(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return blocks.map((match) => match[1]);
}

/**
 * Load the origin helper in a fresh process so PUBLIC_SITE_URL is evaluated at
 * module load exactly as it is in the deployed API service.
 */
function probeSiteUrl(siteUrl) {
  const env = { ...process.env };
  if (siteUrl === undefined) {
    delete env.PUBLIC_SITE_URL;
  } else {
    env.PUBLIC_SITE_URL = siteUrl;
  }

  const script = `
    const { resolveFrontendOrigin } = require('./src/lib/frontend-origin.js');
    const { buildProjectPage } = require('./src/lib/project-page.js');
    const siteUrl = resolveFrontendOrigin(process.env.PUBLIC_SITE_URL);
    const html = buildProjectPage(
      { slug: 'probe', title: 'Probe', description: 'Probe', images: [], technologies: [] },
      { escapeHtml: (value) => String(value), siteUrl }
    );
    const blocks = [...html.matchAll(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/g)]
      .map((match) => JSON.parse(match[1]));
    const first = (pattern) => (html.match(pattern) || [])[1];
    process.stdout.write(JSON.stringify({
      siteUrl,
      canonical: first(/<link rel="canonical" href="([^"]+)">/),
      ogUrl: first(/<meta property="og:url" content="([^"]+)">/),
      ogImage: first(/<meta property="og:image" content="([^"]+)">/),
      softwareAppId: blocks[0] && blocks[0]['@id'],
      authorId: blocks[0] && blocks[0].author && blocks[0].author['@id'],
      breadcrumbHome: blocks[1] && blocks[1].itemListElement[0].item,
      breadcrumbProjects: blocks[1] && blocks[1].itemListElement[1].item,
      breadcrumbProject: blocks[1] && blocks[1].itemListElement[2].item,
    }));
  `;

  return JSON.parse(
    execFileSync(process.execPath, ['-e', script], {
      cwd: path.resolve(__dirname, '..'),
      env,
      encoding: 'utf8',
    })
  );
}

test('extractProjectSlug reads one safe path segment and rejects nesting', () => {
  assert.strictEqual(extractProjectSlug('/projects/my-project'), 'my-project');
  assert.strictEqual(extractProjectSlug('/projects/my-project/'), 'my-project');
  assert.strictEqual(extractProjectSlug('/projects/My%20Project'), 'My Project');
  assert.strictEqual(extractProjectSlug('/projects/a/b'), '');
  assert.strictEqual(extractProjectSlug('/projects/'), '');
  assert.strictEqual(extractProjectSlug('/projects'), '');
  assert.strictEqual(extractProjectSlug('/other/x'), '');
  assert.strictEqual(extractProjectSlug('/projects/..'), '');
  assert.strictEqual(extractProjectSlug('/projects/a%2Fb'), '');
  assert.strictEqual(extractProjectSlug('/projects/%E0%A4%A'), '');
});

test('isValidSlug accepts safe slugs and rejects unsafe input', () => {
  assert.strictEqual(isValidSlug('recipe-submission-website'), true);
  assert.strictEqual(isValidSlug('a1'), true);
  assert.strictEqual(isValidSlug(''), false);
  assert.strictEqual(isValidSlug('UPPER'), false);
  assert.strictEqual(isValidSlug('has space'), false);
  assert.strictEqual(isValidSlug('../etc/passwd'), false);
  assert.strictEqual(isValidSlug('a'.repeat(81)), false);
  assert.strictEqual(isValidSlug('{"$ne":null}'), false);
  assert.strictEqual(isValidSlug(undefined), false);
});

test('buildProjectPage renders crawlable content without JavaScript', async () => {
  const { escapeHtml } = await schemaPromise;
  const html = buildProjectPage(PUBLISHED_PROJECT, { escapeHtml, siteUrl: SITE_URL });

  // Baked content (present in the initial response).
  assert.ok(html.includes('<h1 id="project-title">Recipe Submission Website</h1>'));
  assert.ok(html.includes(PUBLISHED_PROJECT.description));
  assert.ok(html.includes('Technologies:'));
  assert.ok(html.includes('JavaScript, Node.js'));
  assert.ok(html.includes('Live Demo'));
  assert.ok(html.includes('Source Code'));
  assert.ok(html.includes('Back to Projects'));

  // Gallery: main image + switchable thumbnails, resolved against the frontend.
  assert.ok(html.includes('id="project-gallery-main"'));
  assert.ok(html.includes(`src="${SITE_URL}/images/recipe/one.jpeg"`));
  assert.ok(html.includes('class="project-gallery-thumb"'));
  assert.ok(html.includes(`data-src="${SITE_URL}/images/recipe/two.jpeg"`));

  // The authenticated preview must be self-contained, not depend on the retired
  // static public assets, and must not be indexable.
  assert.ok(html.includes('<style>'));
  assert.ok(html.includes('<script>'));
  assert.ok(html.includes('<meta name="robots" content="noindex, nofollow">'));
  assert.ok(!html.includes('/css/styles.css'));
  assert.ok(!html.includes('/js/'));
  assert.ok(!html.includes('fontawesome-free'));
});

test('buildProjectPage emits project-specific SEO metadata', async () => {
  const { escapeHtml } = await schemaPromise;
  const html = buildProjectPage(PUBLISHED_PROJECT, { escapeHtml, siteUrl: SITE_URL });

  const canonical = `${SITE_URL}/projects/recipe-submission-website`;
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
  assert.ok(html.includes('<title>Recipe Submission Website | IsaiahWebDev Portfolio</title>'));
  assert.ok(html.includes(`<meta property="og:url" content="${canonical}">`));
  assert.ok(html.includes(`<meta property="og:title" content="Recipe Submission Website | IsaiahWebDev Portfolio">`));
  assert.ok(html.includes(PUBLISHED_PROJECT.description));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(html.includes(`<meta property="og:image" content="${SITE_URL}/images/recipe/one.jpeg">`));

  const blocks = jsonLdBlocks(html);
  assert.strictEqual(blocks.length, 2);
  const [softwareApp, breadcrumb] = blocks.map((block) => JSON.parse(block));

  assert.strictEqual(softwareApp['@type'], 'SoftwareApplication');
  assert.strictEqual(softwareApp.name, PUBLISHED_PROJECT.title);
  assert.strictEqual(softwareApp.url, PUBLISHED_PROJECT.site);
  assert.strictEqual(softwareApp.codeRepository, PUBLISHED_PROJECT.github);
  assert.deepStrictEqual(softwareApp.programmingLanguage, PUBLISHED_PROJECT.technologies);

  assert.strictEqual(breadcrumb['@type'], 'BreadcrumbList');
  assert.strictEqual(breadcrumb.itemListElement.length, 3);
  assert.strictEqual(breadcrumb.itemListElement[2].item, canonical);
});

test('buildProjectPage escapes HTML in project data', async () => {
  const { escapeHtml } = await schemaPromise;
  const hostile = {
    ...PUBLISHED_PROJECT,
    title: '<script>alert(1)</script>',
    description: 'A "quote" & <b>bold</b>',
  };
  const html = buildProjectPage(hostile, { escapeHtml, siteUrl: SITE_URL });

  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('&quot;quote&quot; &amp; &lt;b&gt;bold&lt;/b&gt;'));
});

test('buildProjectPage renders the structured case-study sections and badges', async () => {
  const { escapeHtml } = await schemaPromise;
  const project = {
    ...PUBLISHED_PROJECT,
    shortDescription: 'Terse summary for cards',
    category: 'Web application',
    problemStatement: 'The original problem',
    solution: 'The delivered solution',
    keyFeatures: ['Offline support', 'Keyboard shortcuts'],
    role: 'Lead developer',
    developmentStatus: 'in-progress',
    liveUrl: 'https://example.com/app',
    githubUrl: 'https://github.com/example/app',
  };
  const html = buildProjectPage(project, { escapeHtml, siteUrl: SITE_URL });

  assert.ok(html.includes('Terse summary for cards'));
  assert.ok(html.includes('Web application'));
  assert.ok(html.includes('In Progress'));
  assert.ok(html.includes('Problem statement'));
  assert.ok(html.includes('The original problem'));
  assert.ok(html.includes('The delivered solution'));
  assert.ok(html.includes('Key features'));
  assert.ok(html.includes('Offline support'));
  assert.ok(html.includes('Keyboard shortcuts'));
  assert.ok(html.includes('Lead developer'));
  // Current link field names drive the links and the JSON-LD.
  assert.ok(html.includes('href="https://example.com/app"'));
  assert.ok(html.includes('href="https://github.com/example/app"'));

  const [softwareApp] = jsonLdBlocks(html).map((block) => JSON.parse(block));
  assert.strictEqual(softwareApp.url, 'https://example.com/app');
  assert.strictEqual(softwareApp.codeRepository, 'https://github.com/example/app');
});

test('buildProjectPage omits case-study headings when their data is absent', async () => {
  const { escapeHtml } = await schemaPromise;
  const html = buildProjectPage(
    { slug: 'sparse', title: 'Sparse', description: 'Just a blurb', technologies: [], images: [] },
    { escapeHtml, siteUrl: SITE_URL }
  );

  assert.ok(!html.includes('Problem statement'));
  assert.ok(!html.includes('Key features'));
  assert.ok(!html.includes('My role'));
  assert.ok(!html.includes('project-meta'));
});

test('buildProjectPage still renders legacy case-study fields', async () => {
  const { escapeHtml } = await schemaPromise;
  const project = {
    slug: 'legacy',
    title: 'Legacy',
    description: 'blurb',
    technologies: [],
    images: [],
    summary: 'the summary',
    problem: 'the original problem',
    problemSignificance: 'why it matters',
    solution: 'the original solution',
    keyFeatures: ['a feature'],
    challenges: 'the challenge',
    tradeoffs: 'the tradeoff',
    outcomes: ['an outcome'],
    lessonsLearned: 'the lesson',
  };
  const html = buildProjectPage(project, { escapeHtml, siteUrl: SITE_URL });

  assert.ok(html.includes('the original problem'));
  assert.ok(html.includes('Why it matters'));
  assert.ok(html.includes('the original solution'));
  assert.ok(html.includes('a feature'));
  assert.ok(html.includes('the challenge'));
  assert.ok(html.includes('the tradeoff'));
  assert.ok(html.includes('an outcome'));
  assert.ok(html.includes('the lesson'));
});

test('safeJsonLd cannot break out of the script element', () => {
  const serialized = safeJsonLd({ name: '</script><script>alert(1)</script>' });
  assert.ok(!serialized.includes('</script>'));
  assert.ok(!serialized.includes('<'));
  // Still valid JSON that round-trips to the original string.
  assert.strictEqual(JSON.parse(serialized).name, '</script><script>alert(1)</script>');
});

test('canonicalUrl builds the site path', () => {
  assert.strictEqual(
    canonicalUrl('https://example.com', 'my-project'),
    'https://example.com/projects/my-project'
  );
});

test('PUBLIC_SITE_URL defaults to the preferred frontend origin when unset', () => {
  const probe = probeSiteUrl(undefined);

  assert.strictEqual(probe.siteUrl, SITE_URL);
  assert.strictEqual(probe.canonical, `${SITE_URL}/projects/probe`);
  assert.strictEqual(probe.ogUrl, `${SITE_URL}/projects/probe`);
  assert.strictEqual(probe.ogImage, `${SITE_URL}/images/profile.jpg`);
  assert.strictEqual(probe.softwareAppId, `${SITE_URL}/projects/probe#project`);
  assert.strictEqual(probe.authorId, `${SITE_URL}/#isaiah-adelowo`);
  assert.strictEqual(probe.breadcrumbHome, `${SITE_URL}/`);
  assert.strictEqual(probe.breadcrumbProjects, `${SITE_URL}/projects`);
  assert.strictEqual(probe.breadcrumbProject, `${SITE_URL}/projects/probe`);
});

test('PUBLIC_SITE_URL overrides the default across canonical, OG, JSON-LD and breadcrumbs', () => {
  const probe = probeSiteUrl('https://canonical.example.test/');
  const site = 'https://canonical.example.test'; // trailing slash is normalized

  assert.strictEqual(probe.siteUrl, site);
  assert.strictEqual(probe.canonical, `${site}/projects/probe`);
  assert.strictEqual(probe.ogUrl, `${site}/projects/probe`);
  assert.strictEqual(probe.ogImage, `${site}/images/profile.jpg`);
  assert.strictEqual(probe.softwareAppId, `${site}/projects/probe#project`);
  assert.strictEqual(probe.authorId, `${site}/#isaiah-adelowo`);
  assert.strictEqual(probe.breadcrumbHome, `${site}/`);
  assert.strictEqual(probe.breadcrumbProjects, `${site}/projects`);
  assert.strictEqual(probe.breadcrumbProject, `${site}/projects/probe`);
});

test('findPublishedProjectBySlug resolves by derived slug and hides drafts', async () => {
  const db = mockDb([
    { title: 'Recipe Submission Website', description: 'Published one.' },
    { title: 'Secret Draft', description: 'Not ready.', status: 'draft' },
  ]);

  const found = await findPublishedProjectBySlug(db, 'recipe-submission-website');
  assert.ok(found);
  assert.strictEqual(found.title, 'Recipe Submission Website');

  const draft = await findPublishedProjectBySlug(db, 'secret-draft');
  assert.strictEqual(draft, null);

  const missing = await findPublishedProjectBySlug(db, 'does-not-exist');
  assert.strictEqual(missing, null);
});

test('findPublishedProjectBySlug prefers an explicit stored slug', async () => {
  const db = mockDb([{ title: 'Whatever', slug: 'custom-slug', description: 'x' }]);
  const found = await findPublishedProjectBySlug(db, 'custom-slug');
  assert.ok(found);
  assert.strictEqual(found.slug, 'custom-slug');
});

test('findPublishedProjectBySlug rejects invalid slugs before querying', async () => {
  const db = {
    collection: () => {
      throw new Error('should not query the database');
    },
  };
  assert.strictEqual(await findPublishedProjectBySlug(db, '../bad'), null);
  assert.strictEqual(await findPublishedProjectBySlug(db, 'UPPER'), null);
});
