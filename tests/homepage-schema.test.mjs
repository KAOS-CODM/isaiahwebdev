import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const INDEX_HTML = fileURLToPath(new URL('../index.html', import.meta.url));
const PERSON_ID = 'https://isaiahweb.pages.dev/#isaiah-adelowo';

function jsonLdBlocks(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return blocks.map((match) => JSON.parse(match[1]));
}

test('homepage ProfilePage uses mainEntity and references the existing Person node', () => {
  const nodes = jsonLdBlocks(readFileSync(INDEX_HTML, 'utf8'));

  const profilePages = nodes.filter((node) => node['@type'] === 'ProfilePage');
  assert.equal(profilePages.length, 1, 'expected exactly one ProfilePage node');

  const profilePage = profilePages[0];
  assert.ok(profilePage.mainEntity, 'ProfilePage must have mainEntity');
  assert.equal(Object.hasOwn(profilePage, 'author'), false, 'ProfilePage must not have author');
  assert.equal(profilePage.mainEntity['@id'], PERSON_ID);

  const person = nodes.find(
    (node) => node['@type'] === 'Person' && node['@id'] === PERSON_ID
  );
  assert.ok(person, 'mainEntity @id must resolve to a Person node on the homepage');
});
