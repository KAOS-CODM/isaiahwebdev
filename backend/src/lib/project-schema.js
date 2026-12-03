/**
 * Loader for the single shared project schema.
 *
 * The canonical schema is backend-owned at `./projects-schema.mjs` (ESM) and is
 * loaded from CommonJS via a cached dynamic `import()`. This preserves the
 * original schema behavior/exports after the legacy `js/` frontend directory
 * was removed during migration.
 *
 * Resolution order (first existing path wins):
 *   1. PROJECTS_SCHEMA_PATH environment override (deployment/layout override)
 *   2. <backend>/src/lib/projects-schema.mjs (backend-owned canonical copy)
 *   3. <repo-root>/js/projects-schema.js (legacy fallback for old checkouts;
 *      this file is not present in the current repository)
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const CANDIDATE_PATHS = [
  process.env.PROJECTS_SCHEMA_PATH,
  path.resolve(__dirname, 'projects-schema.mjs'),
  path.resolve(__dirname, '..', '..', '..', 'js', 'projects-schema.js'),
].filter(Boolean);

const SCHEMA_PATH = CANDIDATE_PATHS.find((candidate) => fs.existsSync(candidate)) || CANDIDATE_PATHS[0];

let schemaPromise = null;

/**
 * Load (once) and return the shared schema module.
 * @returns {Promise<{ normalizeProject: Function, normalizeProjects: Function,
 *   publishedProjects: Function, escapeHtml: Function, isValidUrl: Function,
 *   projectPagePath: Function, slugify: Function, DEFAULT_STATUS: string }>}
 */
function loadProjectSchema() {
  if (!schemaPromise) {
    schemaPromise = import(pathToFileURL(SCHEMA_PATH).href).catch((error) => {
      // Allow a later retry instead of caching a rejected promise forever.
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

module.exports = {
  loadProjectSchema,
  SCHEMA_PATH,
  CANDIDATE_PATHS,
};
