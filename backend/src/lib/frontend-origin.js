/**
 * Frontend origin resolution for legacy redirects and admin preview URLs.
 *
 * The React/TanStack application is the sole owner of public pages. The backend
 * uses this origin to send legacy page requests to the frontend and to build
 * canonical URLs in authenticated preview output.
 */

'use strict';

const DEFAULT_FRONTEND_ORIGIN = 'https://isaiahweb.pages.dev';

/**
 * Normalize a configured frontend URL to a canonical http(s) origin.
 * @param {unknown} value
 * @returns {string}
 * @throws {Error} When the value is not a valid http(s) URL
 */
function resolveFrontendOrigin(value) {
  const raw = typeof value === 'string' && value.trim() ? value.trim() : DEFAULT_FRONTEND_ORIGIN;
  const parsed = new URL(raw);

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('PUBLIC_SITE_URL must use http: or https:');
  }
  if (parsed.username || parsed.password) {
    throw new Error('PUBLIC_SITE_URL must not contain credentials');
  }

  return parsed.origin;
}

/**
 * Resolve the frontend origin from the environment at call time.
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string}
 */
function getFrontendOrigin(env = process.env) {
  return resolveFrontendOrigin(env.PUBLIC_SITE_URL);
}

/**
 * Build an absolute frontend URL while preserving an optional query string.
 * @param {string} pathname
 * @param {string} [search] - Query string including the leading `?`.
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string}
 */
function frontendUrl(pathname, search = '', env = process.env) {
  const target = new URL(pathname, `${getFrontendOrigin(env)}/`);
  if (search) target.search = search;
  return target.toString();
}

module.exports = {
  DEFAULT_FRONTEND_ORIGIN,
  resolveFrontendOrigin,
  getFrontendOrigin,
  frontendUrl,
};
