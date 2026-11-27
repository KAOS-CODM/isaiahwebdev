#!/usr/bin/env node
/**
 * generate-services-sitemap.mjs
 * Regenerate sitemap.xml from the existing hand-maintained URLs plus published
 * Services from the production content API.
 *
 * The generator is manual: it never deploys, never writes on fetch/validation
 * failure, and never includes draft services. The six existing static URLs are
 * preserved verbatim; /services and /service?slug=<slug> URLs are appended and
 * de-duplicated.
 *
 * Usage:
 *   node scripts/generate-services-sitemap.mjs
 *   node scripts/generate-services-sitemap.mjs --check
 *   node scripts/generate-services-sitemap.mjs --input tests/fixtures/production-services-api.json
 *
 * See docs/services-phase1.md for the operating procedure.
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  normalizeServices,
  publishedServices,
  servicePagePath,
} from '../js/services-schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const SITE_ORIGIN = 'https://isaiahweb.pages.dev';
export const SERVICES_API_URL =
  'https://isaiahwebdev-api.onrender.com/api/content/services';
export const SITEMAP_FILE = 'sitemap.xml';
export const NEW_CONTENT_LASTMOD = '2026-11-27';

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>';
const XML_STYLESHEET = '<?xml-stylesheet type="text/css" href="/css/sitemap.css"?>';
const URLSET_OPEN = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
const URLSET_CLOSE = '</urlset>';

/** Escape the five XML predefined entities. */
export function escapeXml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function indent(block) {
  // Preserve the existing block verbatim (including its four-space children).
  return String(block).trim();
}

/** Extract the existing <url> blocks without changing their content. */
export function extractExistingUrls(xml) {
  const source = String(xml || '');
  const blocks = source.match(/<url>[\s\S]*?<\/url>/g) || [];
  return blocks.map((block) => indent(block));
}

function locOf(block) {
  const match = String(block || '').match(/<loc>([\s\S]*?)<\/loc>/);
  return match ? match[1].trim() : '';
}

function isServiceUrl(loc) {
  return (
    loc === `${SITE_ORIGIN}/services` ||
    loc.startsWith(`${SITE_ORIGIN}/service?slug=`)
  );
}

function urlEntry(loc, lastmod, changefreq, priority) {
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

/**
 * Lightweight well-formedness check. It is deliberately dependency-free and
 * covers the constructs this generator emits: declaration, processing
 * instruction, nested elements, attributes, text and predefined entities.
 */
export function validateSitemapXml(xml) {
  const source = String(xml || '');
  if (!source.startsWith(XML_HEADER)) {
    throw new Error('INVALID_XML: missing XML declaration');
  }
  if (!source.includes(URLSET_OPEN) || !source.includes(URLSET_CLOSE)) {
    throw new Error('INVALID_XML: missing urlset element');
  }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(source)) {
    throw new Error('INVALID_XML: control character in document');
  }
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(source)) {
    throw new Error('INVALID_XML: unescaped ampersand');
  }

  const stack = [];
  const tags = /<\/?([A-Za-z_][\w:.-]*)([^>]*?)(\/?)>/g;
  let match;
  while ((match = tags.exec(source)) !== null) {
    const token = match[0];
    if (token.startsWith('<?')) continue;
    const closing = token.startsWith('</');
    const selfClosing = match[3] === '/';
    const name = match[1];

    if (closing) {
      const open = stack.pop();
      if (open !== name) {
        throw new Error(`INVALID_XML: mismatched closing tag ${name}`);
      }
    } else if (!selfClosing) {
      stack.push(name);
    }
  }

  if (stack.length !== 0) {
    throw new Error('INVALID_XML: unclosed element');
  }
  return true;
}

function lastmodForService(service, fallback) {
  const value = String((service && service.updatedAt) || '').trim();
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : fallback;
}

/**
 * Build the complete sitemap. Existing non-Service URLs keep their order and
 * values; generated Service URLs are sorted by CMS order then title.
 */
export function buildSitemapXml({
  source,
  services,
  listingLastmod = NEW_CONTENT_LASTMOD,
  origin = SITE_ORIGIN,
} = {}) {
  const site = String(origin || SITE_ORIGIN).replace(/\/+$/, '');
  const existing = extractExistingUrls(source).filter((block) => !isServiceUrl(locOf(block)));

  const generated = [
    urlEntry(`${site}/services`, listingLastmod, 'weekly', '0.7'),
    ...publishedServices(services).map((service) =>
      urlEntry(
        `${site}${servicePagePath(service.slug)}`,
        lastmodForService(service, listingLastmod),
        'monthly',
        '0.6'
      )
    ),
  ];

  const seen = new Set();
  const entries = [...existing, ...generated].filter((block) => {
    const loc = locOf(block);
    if (!loc || seen.has(loc)) return false;
    seen.add(loc);
    return true;
  });

  const xml = [
    XML_HEADER,
    XML_STYLESHEET,
    URLSET_OPEN,
    entries.join('\n'),
    URLSET_CLOSE,
    '',
  ].join('\n');

  validateSitemapXml(xml);
  return xml;
}

function extractServices(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.services)) return payload.services;
  throw new Error('API_INVALID_SHAPE: expected an array or { services: [] }');
}

async function loadPayload({ inputPath, apiUrl, fetchImpl }) {
  if (inputPath) {
    return JSON.parse(await readFile(inputPath, 'utf8'));
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('No fetch implementation available to read the production Services API');
  }

  const response = await fetchImpl(apiUrl, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`API_HTTP_${response.status}`);

  const contentType = (response.headers && response.headers.get('content-type')) || '';
  if (!contentType.includes('application/json')) {
    throw new Error('API_INVALID_CONTENT_TYPE');
  }
  return response.json();
}

/** Load and normalize published Services. An unusable shape fails closed. */
export async function loadSourceServices({
  inputPath = null,
  apiUrl = SERVICES_API_URL,
  fetchImpl = globalThis.fetch,
} = {}) {
  const payload = await loadPayload({ inputPath, apiUrl, fetchImpl });
  return normalizeServices(extractServices(payload));
}

/**
 * Generate or check sitemap.xml.
 * @returns {Promise<{ ok: boolean, changed: string[], stale: string[] }>}
 */
export async function generate({
  root = ROOT,
  inputPath = null,
  apiUrl = SERVICES_API_URL,
  check = false,
  fetchImpl = globalThis.fetch,
  listingLastmod = NEW_CONTENT_LASTMOD,
  sitemapPath = null,
} = {}) {
  const target = sitemapPath || path.join(root, SITEMAP_FILE);

  // Read the source before any write. Fetch failures leave the sitemap intact.
  const source = await readFile(target, 'utf8');
  const services = await loadSourceServices({ inputPath, apiUrl, fetchImpl });
  const expected = buildSitemapXml({ source, services, listingLastmod });

  if (check) {
    if (expected !== source) {
      console.error('sitemap.xml is stale. Run: node scripts/generate-services-sitemap.mjs');
      return { ok: false, changed: [], stale: [path.relative(root, target)] };
    }
    console.log('sitemap.xml is up to date.');
    return { ok: true, changed: [], stale: [] };
  }

  if (expected === source) {
    console.log('sitemap.xml is already up to date.');
    return { ok: true, changed: [], stale: [] };
  }

  await writeFile(target, expected, 'utf8');
  console.log(`Generated ${path.relative(root, target)} from the production Services API.`);
  return { ok: true, changed: [path.relative(root, target)], stale: [] };
}

function usage() {
  return [
    'Usage: node scripts/generate-services-sitemap.mjs [options]',
    '',
    'Options:',
    '  --check              Verify sitemap.xml matches the source without writing',
    '  --input <file>       Read a recorded API response instead of fetching (testing)',
    '  --help               Show this help',
    '',
    'Documentation: docs/services-phase1.md',
  ].join('\n');
}

function parseArgs(argv) {
  const options = { check: false, inputPath: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--check') {
      options.check = true;
    } else if (arg === '--input') {
      const value = argv[index + 1];
      if (!value) throw new Error('--input requires a file path');
      options.inputPath = path.resolve(value);
      index += 1;
    } else if (arg.startsWith('--input=')) {
      options.inputPath = path.resolve(arg.slice('--input='.length));
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(usage());
    return;
  }

  const result = await generate({
    // The CLI operates on the directory it was invoked from, not the script's
    // installation directory. Repository usage is still `node scripts/...`.
    root: process.cwd(),
    inputPath: options.inputPath,
    check: options.check,
  });
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`Sitemap generation failed: ${error && error.message ? error.message : error}`);
    process.exitCode = 1;
  });
}
