const test = require('node:test');
const assert = require('node:assert/strict');

const auth = require('../src/lib/admin-auth.js');
const { resetLoginRateLimit, resetSetupRateLimit } = require('../src/lib/rate-limit.js');
const { setDb } = require('../src/lib/db-handle.js');
const { createServer } = require('../src/index.js');

const TEST_USERNAME = 'services-admin';
const TEST_PASSWORD = 'services-admin-password';
const TEST_TOKEN_SECRET = 'services-test-token-secret-not-a-real-one';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function matches(filter) {
  return (doc) => {
    if (!filter) return true;
    return Object.entries(filter).every(([key, value]) => String(doc[key]) === String(value));
  };
}

function duplicateKeyError() {
  const error = new Error('E11000 duplicate key');
  error.code = 11000;
  return error;
}

function createMockDb(initial = {}) {
  const store = new Map();

  function stateFor(name) {
    if (!store.has(name)) store.set(name, { docs: [], counter: 0 });
    return store.get(name);
  }
  for (const [name, docs] of Object.entries(initial)) {
    const state = stateFor(name);
    for (const doc of docs) state.docs.push({ ...doc, _id: doc._id || `seed-${++state.counter}` });
  }

  function collection(name) {
    const state = stateFor(name);
    return {
      find(filter) {
        const rows = state.docs.filter(matches(filter)).map(clone);
        return {
          toArray: async () => rows,
          sort() {
            return this;
          },
        };
      },
      async findOne(filter) {
        const found = state.docs.find(matches(filter));
        return found ? clone(found) : null;
      },
      async insertOne(doc) {
        if (doc.slug && state.docs.some((item) => item.slug === doc.slug)) throw duplicateKeyError();
        const stored = { ...clone(doc), _id: `gen-${++state.counter}` };
        state.docs.push(stored);
        return { insertedId: stored._id };
      },
      async updateOne(filter, update) {
        const target = state.docs.find(matches(filter));
        if (!target) return { matchedCount: 0, modifiedCount: 0 };
        Object.assign(target, clone(update.$set || {}));
        return { matchedCount: 1, modifiedCount: 1 };
      },
      async deleteOne(filter) {
        const before = state.docs.length;
        state.docs = state.docs.filter((doc) => !matches(filter)(doc));
        return { deletedCount: before - state.docs.length };
      },
    };
  }

  return { collection, store };
}

function createAdminDoc() {
  return {
    _id: 'admin',
    username: TEST_USERNAME,
    passwordHash: auth.hashPassword(TEST_PASSWORD),
    tokenSecret: TEST_TOKEN_SECRET,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://localhost:${server.address().port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function request(baseUrl, endpoint, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: options.method || 'GET',
    headers,
    body:
      options.body === undefined
        ? undefined
        : typeof options.body === 'string'
          ? options.body
          : JSON.stringify(options.body),
  });
  const contentType = response.headers.get('content-type') || '';
  return {
    response,
    body: contentType.includes('application/json') ? await response.json() : await response.text(),
  };
}

function login(baseUrl) {
  return request(baseUrl, '/api/admin/login', {
    method: 'POST',
    body: { username: TEST_USERNAME, password: TEST_PASSWORD },
  });
}

async function adminToken(baseUrl) {
  const result = await login(baseUrl);
  assert.equal(result.response.status, 200);
  return result.body.token;
}

function validPayload(overrides = {}) {
  return {
    title: 'Web Development',
    category: 'Web development',
    shortDescription: 'Responsive websites and web applications.',
    description: 'A longer description of the service.',
    deliverables: ['Responsive implementation', 'Handover notes'],
    technologies: ['JavaScript', 'Node.js'],
    image: null,
    seo: {
      metaTitle: 'Web Development Services',
      metaDescription: 'Web development services by Isaiah Adelowo.',
      ogImage: '',
    },
    listings: [
      {
        platform: 'Freelancer',
        label: 'Freelancer profile',
        url: 'https://www.freelancer.com/u/isaiahwebdev',
        preferred: true,
        order: 0,
      },
    ],
    ...overrides,
  };
}

test.beforeEach(() => {
  resetLoginRateLimit();
  resetSetupRateLimit();
  setDb(createMockDb({ admins: [createAdminDoc()], services: [] }));
});

test.after(() => {
  setDb(null);
});

test('admin service routes require authentication', async () => {
  await withServer(async (baseUrl) => {
    const result = await request(baseUrl, '/api/admin/services');
    assert.equal(result.response.status, 401);
    assert.equal(result.body.error.code, 'UNAUTHORIZED');
  });
});

test('create defaults to draft, assigns listing ids and keeps drafts out of public responses', async () => {
  await withServer(async (baseUrl) => {
    const token = await adminToken(baseUrl);
    const created = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload(),
    });

    assert.equal(created.response.status, 201);
    assert.equal(created.body.service.status, 'draft');
    assert.equal(created.body.service.slug, 'web-development');
    assert.ok(created.body.service.listings[0].id);
    assert.equal(created.body.service.order, 0);

    const publicList = await request(baseUrl, '/api/content/services');
    assert.equal(publicList.response.status, 200);
    assert.deepEqual(publicList.body.services, []);

    const publicDetail = await request(baseUrl, '/api/content/services/web-development');
    assert.equal(publicDetail.response.status, 404);
  });
});

test('publish and unpublish require a preferred listing and control public visibility', async () => {
  await withServer(async (baseUrl) => {
    const token = await adminToken(baseUrl);

    const noListing = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload({ title: 'No Listing Service', listings: [] }),
    });
    assert.equal(noListing.response.status, 201);

    const blocked = await request(baseUrl, '/api/admin/services/no-listing-service/publish', {
      method: 'POST',
      token,
    });
    assert.equal(blocked.response.status, 400);
    assert.match(blocked.body.error.message, /at least one listing/i);

    const created = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload(),
    });
    assert.equal(created.response.status, 201);

    const published = await request(baseUrl, '/api/admin/services/web-development/publish', {
      method: 'POST',
      token,
    });
    assert.equal(published.response.status, 200);
    assert.equal(published.body.service.status, 'published');

    const publicDetail = await request(baseUrl, '/api/content/services/web-development');
    assert.equal(publicDetail.response.status, 200);
    assert.equal(publicDetail.body.service.slug, 'web-development');
    assert.equal(publicDetail.body.service.status, 'published');
    assert.equal(publicDetail.body.service.image, null);

    const publicList = await request(baseUrl, '/api/content/services');
    assert.equal(publicList.body.services.length, 1);

    const unpublished = await request(baseUrl, '/api/admin/services/web-development/unpublish', {
      method: 'POST',
      token,
    });
    assert.equal(unpublished.response.status, 200);
    assert.equal(unpublished.body.service.status, 'draft');

    const hiddenAgain = await request(baseUrl, '/api/content/services/web-development');
    assert.equal(hiddenAgain.response.status, 404);
  });
});

test('validation rejects duplicate URLs, invalid URLs and multiple preferred listings', async () => {
  await withServer(async (baseUrl) => {
    const token = await adminToken(baseUrl);

    const duplicate = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload({
        title: 'Duplicate URLs',
        listings: [
          validPayload().listings[0],
          {
            ...validPayload().listings[0],
            label: 'Second',
            url: 'https://www.freelancer.com/u/isaiahwebdev/',
            preferred: false,
          },
        ],
      }),
    });
    assert.equal(duplicate.response.status, 400);
    assert.match(duplicate.body.error.message, /duplicate listing URLs/i);

    const invalidUrl = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload({
        title: 'Invalid URL',
        listings: [{ ...validPayload().listings[0], url: 'javascript:alert(1)' }],
      }),
    });
    assert.equal(invalidUrl.response.status, 400);
    assert.match(invalidUrl.body.error.message, /valid HTTP\(S\) URL/i);

    const twoPreferred = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload({
        title: 'Two Preferred',
        listings: [
          validPayload().listings[0],
          {
            ...validPayload().listings[0],
            label: 'Second',
            url: 'https://www.upwork.com/freelancers/isaiahwebdev',
            preferred: true,
          },
        ],
      }),
    });
    assert.equal(twoPreferred.response.status, 400);
    assert.match(twoPreferred.body.error.message, /exactly one preferred/i);
  });
});

test('update enforces slug uniqueness and delete removes the service', async () => {
  await withServer(async (baseUrl) => {
    const token = await adminToken(baseUrl);

    const first = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload(),
    });
    const second = await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload({ title: 'Second Service', listings: [] }),
    });
    assert.equal(first.response.status, 201);
    assert.equal(second.response.status, 201);

    const conflict = await request(baseUrl, '/api/admin/services/second-service', {
      method: 'PUT',
      token,
      body: { slug: 'web-development' },
    });
    assert.equal(conflict.response.status, 409);
    assert.equal(conflict.body.error.code, 'SLUG_CONFLICT');

    const updated = await request(baseUrl, '/api/admin/services/web-development', {
      method: 'PUT',
      token,
      body: { shortDescription: 'Updated summary' },
    });
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.service.shortDescription, 'Updated summary');
    assert.equal(updated.body.service.title, 'Web Development');

    const deleted = await request(baseUrl, '/api/admin/services/web-development', {
      method: 'DELETE',
      token,
    });
    assert.equal(deleted.response.status, 200);
    assert.equal(deleted.body.ok, true);

    const missing = await request(baseUrl, '/api/admin/services/web-development', { token });
    assert.equal(missing.response.status, 404);
  });
});

test('PATCH /api/admin/services/reorder is matched before the :slug route', async () => {
  await withServer(async (baseUrl) => {
    const token = await adminToken(baseUrl);
    for (const [title, order] of [
      ['First Service', 0],
      ['Second Service', 1],
    ]) {
      const created = await request(baseUrl, '/api/admin/services', {
        method: 'POST',
        token,
        body: validPayload({ title, order, listings: [] }),
      });
      assert.equal(created.response.status, 201);
    }

    const reorder = await request(baseUrl, '/api/admin/services/reorder', {
      method: 'PATCH',
      token,
      body: {
        items: [
          { slug: 'first-service', order: 1 },
          { slug: 'second-service', order: 0 },
        ],
      },
    });
    assert.equal(reorder.response.status, 200);
    assert.deepEqual(
      reorder.body.services.map((service) => service.slug),
      ['second-service', 'first-service']
    );
    assert.deepEqual(
      reorder.body.services.map((service) => service.order),
      [0, 1]
    );
  });
});

test('public detail route rejects malformed slugs without exposing drafts', async () => {
  await withServer(async (baseUrl) => {
    const token = await adminToken(baseUrl);
    await request(baseUrl, '/api/admin/services', {
      method: 'POST',
      token,
      body: validPayload(),
    });

    const badSlug = await request(baseUrl, '/api/content/services/Web_Development');
    assert.equal(badSlug.response.status, 404);

    const draft = await request(baseUrl, '/api/content/services/web-development');
    assert.equal(draft.response.status, 404);
  });
});
