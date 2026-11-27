import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  NEW_CONTENT_LASTMOD,
  buildSitemapXml,
  generate,
  validateSitemapXml,
} from '../scripts/generate-services-sitemap.mjs';

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_PATH = path.join(ROOT, 'tests', 'fixtures', 'production-services-api.json');
const SCRIPT_PATH = path.join(ROOT, 'scripts', 'generate-services-sitemap.mjs');
const ORIGINAL_SITEMAP = readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');

const EXISTING_LOCS = [
  'https://isaiahweb.pages.dev/',
  'https://isaiahweb.pages.dev/about',
  'https://isaiahweb.pages.dev/projects',
  'https://isaiahweb.pages.dev/certificates',
  'https://isaiahweb.pages.dev/contact',
  'https://isaiahweb.pages.dev/resume',
];

async function tempRoot() {
  const dir = await mkdtemp(path.join(tmpdir(), 'services-sitemap-'));
  await writeFile(path.join(dir, 'sitemap.xml'), ORIGINAL_SITEMAP, 'utf8');
  return dir;
}

test('validateSitemapXml accepts generated XML and rejects malformed XML', () => {
  assert.equal(validateSitemapXml(buildSitemapXml({ source: ORIGINAL_SITEMAP, services: [] })), true);
  assert.throws(
    () => validateSitemapXml(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">&broken;</urlset>'
    ),
    /unescaped ampersand/
  );
  assert.throws(
    () => validateSitemapXml(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url></urlset>'
    ),
    /mismatched closing tag/
  );
});

test('buildSitemapXml preserves existing URLs and adds only published Service URLs', () => {
  const fixture = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
  const xml = buildSitemapXml({ source: ORIGINAL_SITEMAP, services: fixture.services });

  for (const loc of EXISTING_LOCS) {
    assert.ok(xml.includes(`<loc>${loc}</loc>`), loc);
  }
  assert.ok(xml.includes('<loc>https://isaiahweb.pages.dev/services</loc>'));
  assert.ok(
    xml.includes('<loc>https://isaiahweb.pages.dev/service?slug=web-development</loc>')
  );
  assert.ok(xml.includes('<loc>https://isaiahweb.pages.dev/service?slug=ui-design</loc>'));
  assert.doesNotMatch(xml, /slug=draft-service/);
  assert.equal((xml.match(/<url>/g) || []).length, 9);
  assert.ok(xml.includes(`<lastmod>${NEW_CONTENT_LASTMOD}</lastmod>`));
  validateSitemapXml(xml);
});

test('buildSitemapXml de-duplicates previously generated Service URLs', () => {
  const fixture = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
  const first = buildSitemapXml({ source: ORIGINAL_SITEMAP, services: fixture.services });
  const second = buildSitemapXml({ source: first, services: fixture.services });
  assert.equal(second, first);
});

test('generate writes from the fixture and is idempotent', async () => {
  const root = await tempRoot();
  const first = await generate({ root, inputPath: FIXTURE_PATH, fetchImpl: async () => {
    throw new Error('network must not be used with --input');
  } });
  assert.deepEqual(first.changed, ['sitemap.xml']);

  const written = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
  assert.ok(written.includes('/service?slug=web-development'));
  validateSitemapXml(written);

  const second = await generate({ root, inputPath: FIXTURE_PATH });
  assert.deepEqual(second.changed, []);
  assert.equal(await readFile(path.join(root, 'sitemap.xml'), 'utf8'), written);
});

test('generate fails closed and leaves the sitemap untouched when the API is unavailable', async () => {
  const root = await tempRoot();
  const before = await readFile(path.join(root, 'sitemap.xml'), 'utf8');

  await assert.rejects(
    generate({
      root,
      fetchImpl: async () => {
        throw new Error('ECONNRESET');
      },
    }),
    /ECONNRESET/
  );

  assert.equal(await readFile(path.join(root, 'sitemap.xml'), 'utf8'), before);
});

test('CLI --input and --check report a stale sitemap without writing', async () => {
  const root = await tempRoot();
  const writeResult = await run(process.execPath, [SCRIPT_PATH, '--input', FIXTURE_PATH], { cwd: root });
  assert.match(writeResult.stdout, /Generated sitemap\.xml/);

  const generated = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
  const stale = await run(process.execPath, [SCRIPT_PATH, '--check', '--input', FIXTURE_PATH], { cwd: root });
  assert.match(stale.stdout, /up to date/);

  await writeFile(path.join(root, 'sitemap.xml'), `${generated}\n<!-- stale -->\n`, 'utf8');
  let staleError = null;
  try {
    await run(process.execPath, [SCRIPT_PATH, '--check', '--input', FIXTURE_PATH], { cwd: root });
  } catch (error) {
    staleError = error;
  }
  assert.ok(staleError, 'expected --check to exit non-zero for a stale sitemap');
  assert.equal(staleError.code, 1);
  assert.match(staleError.stderr, /sitemap\.xml is stale/);
  assert.match(await readFile(path.join(root, 'sitemap.xml'), 'utf8'), /<!-- stale -->/);
});
