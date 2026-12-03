/**
 * Server-side HTML rendering retained for authenticated admin project previews.
 *
 * Public project pages are owned by the React frontend; the API only renders
 * saved projects here for the authenticated preview endpoint. The document is
 * deliberately self-contained: it inlines its preview styles and gallery script
 * so it never depends on the retired static `/css` or `/js` files. All project
 * data is interpolated as escaped HTML, and structured data is serialized
 * safely.
 *
 * Pure functions: everything needed (escapeHtml, the frontend origin) is passed
 * in, which keeps the renderer trivially unit-testable.
 */

'use strict';

/** Same author node the rest of the site uses in JSON-LD. */
const AUTHOR_HANDLE = 'isaiah-adelowo';

/**
 * Self-contained preview styling. Mirrors the current frontend's warm-charcoal
 * and amber visual language while staying independent of the frontend build.
 */
const PREVIEW_STYLES = `
    :root {
      color-scheme: dark;
      --obsidian: #080808;
      --surface: #0e0e0e;
      --surface-raised: #141414;
      --ink: #f5f5f5;
      --ink-soft: #a3a39b;
      --amber: #f5b942;
      --gold: #fde68a;
      --line: rgba(255, 255, 255, 0.08);
      --font-body: "Exo 2", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-display: "Orbitron", "Exo 2", system-ui, sans-serif;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(circle at 15% 0%, rgba(245, 185, 66, 0.12), transparent 34rem),
        radial-gradient(circle at 85% 10%, rgba(253, 230, 138, 0.06), transparent 30rem),
        var(--obsidian);
      color: var(--ink);
      font-family: var(--font-body);
      line-height: 1.65;
    }
    a { color: inherit; }
    img { max-width: 100%; }
    h1, h2 { font-family: var(--font-display); line-height: 1.1; letter-spacing: -0.025em; }
    h1 { margin: 0; font-size: clamp(2rem, 6vw, 4.5rem); }
    h2 { margin: 2rem 0 0.75rem; color: var(--gold); font-size: clamp(1.15rem, 2.5vw, 1.55rem); }
    p { margin: 0 0 1rem; }
    .container { width: min(1100px, calc(100% - 2rem)); margin: 0 auto; }
    .content-wrapper { max-width: 850px; }
    .text-left { text-align: left; }
    .text-text-dim { color: var(--ink-soft); }
    .large-text { color: var(--gold); font-size: 1.1rem; }
    .section-padding { padding: clamp(2.5rem, 7vw, 5rem) 0; }
    .section-header { margin: 0 auto 2rem; max-width: 900px; text-align: center; }
    .mt-16 { margin-top: 4rem; }
    .navbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.9rem clamp(1rem, 4vw, 2rem);
      border-bottom: 1px solid var(--line);
      background: rgba(8, 8, 8, 0.88);
      backdrop-filter: blur(18px);
    }
    .logo {
      font-family: var(--font-display);
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-decoration: none;
    }
    .logo span { color: var(--amber); }
    .nav-links { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; }
    .nav-link {
      color: var(--ink-soft);
      font-size: 0.82rem;
      letter-spacing: 0.03em;
      text-decoration: none;
    }
    .nav-link:hover, .nav-link.active { color: var(--gold); }
    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      z-index: 100;
      padding: 0.75rem 1rem;
      background: var(--gold);
      color: var(--obsidian);
    }
    .skip-link:focus { left: 1rem; top: 1rem; }
    #project-hero { padding: clamp(3rem, 8vw, 6rem) 0 1rem; }
    #project-hero .content-wrapper,
    #project-hero .section-header { text-align: center; margin-inline: auto; }
    #project-hero .content-wrapper { margin-bottom: 1.5rem; }
    #project-description { max-width: 60ch; margin: 1rem auto 0; color: var(--ink-soft); font-size: 1.05rem; }
    #project-technologies { text-align: center; }
    .project-gallery img { box-shadow: 0 24px 70px rgba(0, 0, 0, 0.42); }
    .project-gallery-thumbs { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 0.65rem; margin-top: 0.75rem; }
    .btn-group { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .center-buttons { justify-content: center; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 2.65rem;
      padding: 0.65rem 1.1rem;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--surface-raised);
      color: var(--ink);
      font: inherit;
      font-size: 0.88rem;
      text-decoration: none;
    }
    .btn:hover { border-color: rgba(245, 185, 66, 0.5); color: var(--gold); }
    .btn-primary { border-color: rgba(245, 185, 66, 0.55); background: var(--amber); color: var(--obsidian); font-weight: 700; }
    .btn-primary:hover { background: var(--gold); color: var(--obsidian); }
    .project-case-study { border-top: 1px solid var(--line); padding-top: 1rem; }
    .project-case-study ul { margin: 0 0 1.5rem; padding-left: 1.25rem; color: var(--ink-soft); }
    .back-to-top {
      position: fixed;
      right: 1.25rem;
      bottom: 1.25rem;
      display: grid;
      width: 2.75rem;
      height: 2.75rem;
      place-items: center;
      border: 1px solid rgba(245, 185, 66, 0.45);
      border-radius: 999px;
      background: var(--surface-raised);
      color: var(--gold);
      cursor: pointer;
      opacity: 0;
      pointer-events: none;
      transform: translateY(0.5rem);
      transition: opacity 160ms ease, transform 160ms ease;
    }
    .back-to-top.is-visible { opacity: 1; pointer-events: auto; transform: translateY(0); }
    #main-footer { min-height: 4rem; border-top: 1px solid var(--line); }
    @media (max-width: 640px) {
      .navbar { align-items: flex-start; }
      .nav-links { gap: 0.35rem 0.75rem; }
      .nav-link { font-size: 0.76rem; }
    }
`;

/**
 * Self-contained gallery behaviour for the preview. The public frontend owns
 * the real project page; this only keeps the authenticated preview interactive.
 */
const PREVIEW_SCRIPT = `
    (() => {
      const main = document.getElementById('project-gallery-main');
      document.querySelectorAll('.project-gallery-thumb').forEach((button) => {
        button.addEventListener('click', () => {
          if (!main) return;
          const next = button.getAttribute('data-src');
          if (!next) return;
          main.setAttribute('src', next);
          const alt = button.getAttribute('data-alt');
          if (alt) main.setAttribute('alt', alt);
        });
      });
      const toTop = document.getElementById('backToTop');
      if (!toTop) return;
      const update = () => toTop.classList.toggle('is-visible', window.scrollY > 320);
      window.addEventListener('scroll', update, { passive: true });
      toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      update();
    })();
`;

/**
 * Serialize structured data without allowing a `</script>` breakout.
 * `<`, `>` and `&` are emitted as JSON unicode escapes, which keeps the JSON
 * valid while making the payload inert inside a <script> element.
 * @param {object} value
 * @returns {string}
 */
function safeJsonLd(value) {
  return JSON.stringify(value, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/** Normalize every image to { src, alt }, dropping entries without a src. */
function normalizeImages(images) {
  if (!Array.isArray(images)) return [];
  return images
    .map((image) => {
      if (typeof image === 'string') return image.trim() ? { src: image.trim(), alt: '' } : null;
      if (image && typeof image === 'object') {
        const src = typeof image.src === 'string' ? image.src.trim() : '';
        const alt = typeof image.alt === 'string' ? image.alt.trim() : '';
        return src ? { src, alt } : null;
      }
      return null;
    })
    .filter(Boolean);
}

function asText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function asList(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === 'string' && item.trim() !== '').map((item) => item.trim());
}

/** Human-readable labels for the development lifecycle states. */
const DEVELOPMENT_STATUS_LABELS = {
  'in-progress': 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
};

/** The card/hero blurb, preferring the current field over the legacy names. */
function projectSummary(project) {
  return asText(project.shortDescription) || asText(project.description) || asText(project.summary);
}

/** The live demo URL, preferring the current field name. */
function liveUrlOf(project) {
  return asText(project.liveUrl) || asText(project.site);
}

/** The repository URL, preferring the current field name. */
function githubUrlOf(project) {
  return asText(project.githubUrl) || asText(project.github);
}

/**
 * Category and development-status badges shown under the project title.
 * Development status is display-only and never affects publication, which is
 * decided upstream by `status`.
 * @param {object} project
 * @param {(value: unknown) => string} escapeHtml
 * @returns {string}
 */
function renderProjectMeta(project, escapeHtml) {
  const parts = [];

  const category = asText(project.category);
  if (category) {
    parts.push(
      `<span class="project-meta-badge" style="display:inline-block;padding:2px 10px;border:1px solid rgba(255,0,60,0.35);border-radius:999px;font-size:0.8rem;color:#ff5c7a;">${escapeHtml(category)}</span>`
    );
  }

  const developmentStatus = asText(project.developmentStatus).toLowerCase();
  if (DEVELOPMENT_STATUS_LABELS[developmentStatus]) {
    parts.push(
      `<span class="project-meta-badge" style="display:inline-block;padding:2px 10px;border:1px solid rgba(255,255,255,0.2);border-radius:999px;font-size:0.8rem;color:#c9ccd3;">${escapeHtml(DEVELOPMENT_STATUS_LABELS[developmentStatus])}</span>`
    );
  }

  if (!parts.length) return '';
  return `<div class="project-meta" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 0.75rem;">${parts.join('')}</div>`;
}

/**
 * The canonical (crawlable) URL for a project page.
 * @param {string} siteUrl
 * @param {string} slug
 * @returns {string}
 */
function canonicalUrl(siteUrl, slug) {
  return `${siteUrl}/projects/${encodeURIComponent(slug)}`;
}

function toAbsolute(siteUrl, src) {
  const value = asText(src);
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `${siteUrl}${value.startsWith('/') ? value : `/${value}`}`;
}

function renderGallery(project, escapeHtml, siteUrl) {
  const images = normalizeImages(project.images);
  if (!images.length) return '';

  const main = images[0];
  const mainSrc = escapeHtml(toAbsolute(siteUrl, main.src));
  const mainAlt = escapeHtml(main.alt || `${project.title} screenshot 1`);

  const thumbs = images.length > 1
    ? `
        <div class="project-gallery-thumbs">
          ${images
            .map((image, index) => {
              const src = escapeHtml(toAbsolute(siteUrl, image.src));
              const alt = escapeHtml(image.alt || `${project.title} screenshot ${index + 1}`);
              return `
          <button
            type="button"
            class="project-gallery-thumb"
            data-src="${src}"
            data-alt="${alt}"
            aria-label="Show screenshot ${index + 1}"
            style="padding:0;border:1px solid rgba(245,185,66,0.25);border-radius:10px;background:transparent;cursor:pointer;overflow:hidden;"
          >
            <img src="${src}" alt="${alt}" loading="lazy" style="width:100%;display:block;">
          </button>`;
            })
            .join('')}
        </div>`
    : '';

  return `
        <figure class="project-gallery" style="margin:0;">
          <img
            id="project-gallery-main"
            src="${mainSrc}"
            alt="${mainAlt}"
            loading="eager"
            style="width:100%;max-height:65vh;object-fit:contain;border-radius:12px;background:rgba(0,0,0,0.25);"
          >
        </figure>${thumbs}`;
}

function renderLinks(project, escapeHtml) {
  const links = [];
  const liveUrl = liveUrlOf(project);
  const githubUrl = githubUrlOf(project);

  if (liveUrl) {
    links.push(`
          <a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            Live Demo
          </a>`);
  }

  if (githubUrl) {
    links.push(`
          <a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn">
            Source Code
          </a>`);
  }

  links.push(`
          <a href="/projects" class="btn">
            Back to Projects
          </a>`);

  return links.join('');
}

/**
 * Optional long-form case-study content, rendered only when the source supplies it.
 */
function renderCaseStudy(project, escapeHtml) {
  const blocks = [];

  const summary = asText(project.summary);
  const shortDescription = projectSummary(project);
  if (summary && summary !== shortDescription) {
    blocks.push(`<p class="large-text">${escapeHtml(summary)}</p>`);
  }

  const sections = [
    { heading: 'Problem statement', body: asText(project.problemStatement) || asText(project.problem) },
    { heading: 'Solution', body: asText(project.solution) },
    { heading: 'Key features', items: asList(project.keyFeatures) },
    { heading: 'My role', body: asText(project.role) },
    // Legacy long-form content, preserved for records created before this milestone.
    { heading: 'Why it matters', body: asText(project.problemSignificance) },
    { heading: 'Challenges', body: asText(project.challenges) },
    { heading: 'Trade-offs', body: asText(project.tradeoffs) },
    { heading: 'Lessons learned', body: asText(project.lessonsLearned) },
    { heading: 'Outcomes', items: asList(project.outcomes) },
  ];

  for (const section of sections) {
    if (section.items && section.items.length) {
      blocks.push(
        `<h2>${escapeHtml(section.heading)}</h2>\n        <ul class="text-text-dim">${section.items
          .map((item) => `\n          <li>${escapeHtml(item)}</li>`)
          .join('')}\n        </ul>`
      );
    } else if (section.body) {
      blocks.push(
        `<h2>${escapeHtml(section.heading)}</h2>\n        <p class="text-text-dim">${escapeHtml(section.body)}</p>`
      );
    }
  }

  if (!blocks.length) return '';
  return `
                    <div class="project-case-study mt-16 text-left">
        ${blocks.join('\n        ')}
                    </div>`;
}

/**
 * Build the full HTML document for one published project.
 * @param {object} project - A project normalized by the shared schema.
 * @param {{ escapeHtml: (value: unknown) => string, siteUrl: string }} options
 * @returns {string}
 */
function buildProjectPage(project, { escapeHtml, siteUrl }) {
  const canonical = canonicalUrl(siteUrl, project.slug);
  const pageTitle = `${project.title} | IsaiahWebDev Portfolio`;
  const liveUrl = liveUrlOf(project);
  const githubUrl = githubUrlOf(project);
  const description =
    projectSummary(project) || `${project.title} — a project by Isaiah Adelowo.`;
  const technologies = asList(project.technologies);
  const firstImage = normalizeImages(project.images)[0];
  const ogImage = firstImage ? toAbsolute(siteUrl, firstImage.src) : `${siteUrl}/images/profile.jpg`;
  const ogImageAlt = firstImage ? firstImage.alt || `${project.title} screenshot` : project.title;

  const softwareApp = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${canonical}#project`,
    name: project.title,
    description,
    author: { '@id': `${siteUrl}/#${AUTHOR_HANDLE}` },
    applicationCategory: 'WebApplication',
    operatingSystem: 'Web',
  };
  if (liveUrl) softwareApp.url = liveUrl;
  if (githubUrl) softwareApp.codeRepository = githubUrl;
  if (firstImage) softwareApp.image = ogImage;
  if (technologies.length) softwareApp.programmingLanguage = technologies;

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${siteUrl}/projects` },
      { '@type': 'ListItem', position: 3, name: project.title, item: canonical },
    ],
  };

  const title = escapeHtml(project.title);
  const escDescription = escapeHtml(description);
  const escPageTitle = escapeHtml(pageTitle);

  const technologiesBlock = technologies.length
    ? `
                    <p id="project-technologies" class="text-text-dim mt-16">
                      <strong>Technologies:</strong> ${escapeHtml(technologies.join(', '))}
                    </p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>${escPageTitle}</title>
    <meta name="description" content="${escDescription}">
    <meta name="author" content="IsaiahWebDev">
    <link rel="canonical" href="${canonical}">
    <meta property="og:site_name" content="IsaiahWebDev">
    <meta property="og:title" content="${escPageTitle}">
    <meta property="og:description" content="${escDescription}">
    <meta property="og:type" content="article">
    <meta property="og:url" content="${canonical}">
    <meta property="og:locale" content="en_NG">
    <meta property="og:image" content="${escapeHtml(ogImage)}">
    <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escPageTitle}">
    <meta name="twitter:description" content="${escDescription}">
    <meta name="twitter:image" content="${escapeHtml(ogImage)}">
    <script type="application/ld+json">
${safeJsonLd(softwareApp)}
    </script>
    <script type="application/ld+json">
${safeJsonLd(breadcrumb)}
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,100..900;1,100..900&family=Orbitron:wght@400..900&display=swap" rel="stylesheet">
    <style>${PREVIEW_STYLES}</style>
</head>
<body>
    <main>
        <nav class="navbar">
            <a href="/" class="logo">ISAIAH<span>WEB</span>DEV</a>
            <div class="nav-links">
                <a href="/" class="nav-link">Home</a>
                <a href="/about" class="nav-link">About</a>
                <a href="/projects" class="nav-link active">Projects</a>
                <a href="/certificates" class="nav-link">Certificates</a>
                <a href="/resume" class="nav-link">Resume</a>
                <a href="/contact" class="nav-link">Contact</a>
            </div>
        </nav>
        <a href="#project-content" class="skip-link">Skip to main content</a>

        <section id="project-hero" data-reveal="up">
            <div class="container">
                <div class="content-wrapper text-left">
                    <p class="text-text-dim">
                        <a href="/">Home</a> / <a href="/projects">Projects</a> / ${title}
                    </p>
                </div>
                <div class="section-header">
                    <h1 id="project-title">${title}</h1>
                    ${renderProjectMeta(project, escapeHtml)}
                    <p id="project-description">${escDescription}</p>
                </div>
            </div>
        </section>

        <section id="project-content" class="section-padding" data-reveal="up">
            <div class="container" data-project-detail data-project-slug="${escapeHtml(project.slug)}">
                <div class="content-wrapper text-left">
${renderGallery(project, escapeHtml, siteUrl)}${technologiesBlock}${renderCaseStudy(project, escapeHtml)}
                    <div class="btn-group center-buttons mt-16">${renderLinks(project, escapeHtml)}
                    </div>
                </div>
            </div>
        </section>

        <footer id="main-footer">
            <!-- Footer will be loaded here dynamically -->
        </footer>

        <div class="back-to-top" id="backToTop">
            <i class="fas fa-chevron-up" aria-hidden="true"></i>
        </div>
    </main>

    <script>${PREVIEW_SCRIPT}</script>
</body>
</html>
`;
}

/**
 * Build a small, styled HTML error page. Only static text is interpolated, so
 * no user input is ever reflected.
 * @param {{ title: string, message: string }} options
 * @returns {string}
 */
function buildProjectErrorPage({ title, message }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title>${title} | IsaiahWebDev</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,100..900;1,100..900&family=Orbitron:wght@400..900&display=swap" rel="stylesheet">
    <style>${PREVIEW_STYLES}</style>
</head>
<body>
    <main>
        <nav class="navbar">
            <a href="/" class="logo">ISAIAH<span>WEB</span>DEV</a>
            <div class="nav-links">
                <a href="/" class="nav-link">Home</a>
                <a href="/projects" class="nav-link active">Projects</a>
            </div>
        </nav>
        <section class="section-padding">
            <div class="container">
                <div class="section-header">
                    <h1>${title}</h1>
                    <p>${message}</p>
                </div>
                <div class="btn-group center-buttons">
                    <a href="/projects" class="btn btn-primary">View all projects</a>
                </div>
            </div>
        </section>
        <footer id="main-footer">
            <!-- Footer will be loaded here dynamically -->
        </footer>
    </main>
</body>
</html>
`;
}

module.exports = {
  buildProjectPage,
  buildProjectErrorPage,
  canonicalUrl,
  normalizeImages,
  renderGallery,
  renderCaseStudy,
  renderProjectMeta,
  safeJsonLd,
};
