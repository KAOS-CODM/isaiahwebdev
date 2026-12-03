/**
 * Loader for the single shared certificate schema.
 *
 * The canonical schema is backend-owned at `./certificates-schema.mjs` (ESM) and
 * is loaded from CommonJS via a cached dynamic `import()`. This preserves the
 * original schema behavior/exports after the legacy `js/` frontend directory
 * was removed during migration.
 *
 * Resolution order (first existing path wins):
 *   1. CERTIFICATES_SCHEMA_PATH environment override (deployment/layout override)
 *   2. <backend>/src/lib/certificates-schema.mjs (backend-owned canonical copy)
 *   3. <repo-root>/js/certificates-schema.js (legacy fallback, if present)
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const CANDIDATE_PATHS = [
  process.env.CERTIFICATES_SCHEMA_PATH,
  path.resolve(__dirname, 'certificates-schema.mjs'),
  path.resolve(__dirname, '..', '..', '..', 'js', 'certificates-schema.js'),
].filter(Boolean);

const SCHEMA_PATH = CANDIDATE_PATHS.find((candidate) => fs.existsSync(candidate)) || CANDIDATE_PATHS[0];

let schemaPromise = null;

/**
 * Load (once) and return the shared schema module.
 * @returns {Promise<{ normalizeCertificate: Function, normalizeCertificates: Function,
 *   publishedCertificates: Function, sortCertificates: Function, certificatePagePath: Function,
 *   isValidUrl: Function, slugify: Function, DEFAULT_STATUS: string }>}
 */
function loadCertificateSchema() {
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
  loadCertificateSchema,
  SCHEMA_PATH,
  CANDIDATE_PATHS,
};