/**
 * Permanent redirects for legacy backend page URLs.
 *
 * The React/TanStack frontend owns every public website page. The backend only
 * serves APIs, CMS, authentication, and these redirects. Redirects are limited
 * to the retired page-shaped URLs; API, health, and authentication routes are
 * never matched here.
 */

'use strict';

const { frontendUrl } = require('../lib/frontend-origin');

const PROJECT_PREFIX = '/projects/';
const ADMIN_PATHS = new Set(['/admin', '/admin/']);

/**
 * Whether a pathname is a retired backend-rendered page URL.
 * @param {string} pathname
 * @returns {boolean}
 */
function isLegacyPagePath(pathname) {
  return (
    pathname === '/projects' ||
    pathname.startsWith(PROJECT_PREFIX) ||
    ADMIN_PATHS.has(pathname)
  );
}

/**
 * Extract a single project slug from a legacy `/projects/<slug>` pathname.
 * Returns '' for the listing, invalid encodings, nested paths, and unsafe values.
 * @param {string} pathname
 * @returns {string}
 */
function extractProjectSlug(pathname) {
  if (!pathname.startsWith(PROJECT_PREFIX)) return '';

  const rest = pathname.slice(PROJECT_PREFIX.length).replace(/\/+$/, '');
  if (!rest || rest.includes('/')) return '';

  let slug;
  try {
    slug = decodeURIComponent(rest);
  } catch {
    return '';
  }

  if (
    !slug ||
    slug === '.' ||
    slug === '..' ||
    slug.includes('/') ||
    slug.includes('\\') ||
    slug.includes('\0')
  ) {
    return '';
  }

  return slug;
}

function sendPlain(res, status, message, allow) {
  res.statusCode = status;
  if (allow) res.setHeader('Allow', allow);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(message);
}

function redirect(res, pathname, search) {
  res.statusCode = 301;
  res.setHeader('Location', frontendUrl(pathname, search));
  res.end();
}

/**
 * Handle a retired public page URL.
 * @param {import('http').IncomingMessage} req
 * @param {import('http').ServerResponse} res
 * @param {string} pathname
 * @param {string} [search] - Query string including the leading `?`.
 * @returns {boolean} True when the request was handled.
 */
function legacyRedirectHandler(req, res, pathname, search = '') {
  if (!isLegacyPagePath(pathname)) return false;

  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendPlain(res, 405, 'Method not allowed', 'GET, HEAD');
    return true;
  }

  if (pathname === '/projects' || pathname === '/projects/') {
    redirect(res, '/projects', search);
    return true;
  }

  if (ADMIN_PATHS.has(pathname)) {
    redirect(res, '/admin', search);
    return true;
  }

  const slug = extractProjectSlug(pathname);
  if (!slug) {
    sendPlain(res, 404, 'Not found');
    return true;
  }

  redirect(res, `/projects/${encodeURIComponent(slug)}`, search);
  return true;
}

module.exports = {
  PROJECT_PREFIX,
  ADMIN_PATHS,
  isLegacyPagePath,
  extractProjectSlug,
  legacyRedirectHandler,
};
