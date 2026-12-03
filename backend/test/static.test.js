const test = require('node:test');
const assert = require('node:assert');

const {
  DEFAULT_FRONTEND_ORIGIN,
  resolveFrontendOrigin,
  frontendUrl,
} = require('../src/lib/frontend-origin.js');
const { setDb } = require('../src/lib/db-handle.js');

/**
 * Tests for the retired public-page routes:
 *  - legacy /projects and /admin URLs redirect to the React frontend
 *  - local and production frontend origins are selected correctly
 *  - slugs and query strings are preserved
 *  - API, health, and authentication routes are never redirected
 *  - the backend no longer serves the legacy static site or repository files
 *
 * All HTTP tests use ephemeral ports and no live MongoDB dependency.
 */

function mockDb(docs) {
  return {
    collection: () => ({
      find: () => ({
        toArray: async () => docs,
      }),
    }),
  };
}

async function withServer(fn) {
  const { createServer } = require('../src/index.js');
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://localhost:${server.address().port}`;
  try {
    return await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function withFrontendOrigin(value, fn) {
  const previous = process.env.PUBLIC_SITE_URL;
  if (value === undefined) {
    delete process.env.PUBLIC_SITE_URL;
  } else {
    process.env.PUBLIC_SITE_URL = value;
  }

  try {
    return await fn();
  } finally {
    if (previous === undefined) {
      delete process.env.PUBLIC_SITE_URL;
    } else {
      process.env.PUBLIC_SITE_URL = previous;
    }
  }
}

async function getRedirect(baseUrl, path, options = {}) {
  return fetch(`${baseUrl}${path}`, { redirect: 'manual', ...options });
}

// ---------------------------------------------------------------------------
// Frontend origin selection (pure)
// ---------------------------------------------------------------------------

test('frontend origin defaults to the production Cloudflare site', () => {
  assert.strictEqual(DEFAULT_FRONTEND_ORIGIN, 'https://isaiahweb.pages.dev');
  assert.strictEqual(resolveFrontendOrigin(undefined), DEFAULT_FRONTEND_ORIGIN);
  assert.strictEqual(resolveFrontendOrigin(''), DEFAULT_FRONTEND_ORIGIN);
});

test('frontend origin accepts local and production URLs and normalizes trailing slashes', () => {
  assert.strictEqual(resolveFrontendOrigin('http://localhost:5173/'), 'http://localhost:5173');
  assert.strictEqual(
    resolveFrontendOrigin('https://isaiahweb.pages.dev/'),
    'https://isaiahweb.pages.dev'
  );
});

test('frontend origin rejects non-http(s) values', () => {
  assert.throws(() => resolveFrontendOrigin('javascript:alert(1)'), /http/);
});

test('frontendUrl preserves the path and query string', () => {
  const env = { PUBLIC_SITE_URL: 'http://localhost:5173' };
  assert.strictEqual(
    frontendUrl('/projects/af-bookstore', '?ref=legacy&x=1', env),
    'http://localhost:5173/projects/af-bookstore?ref=legacy&x=1'
  );
});

// ---------------------------------------------------------------------------
// Legacy public page redirects
// ---------------------------------------------------------------------------

test('/projects and /projects/ redirect to the configured frontend listing', async () => {
  await withFrontendOrigin('http://localhost:5173', () =>
    withServer(async (baseUrl) => {
      for (const pathname of ['/projects', '/projects/']) {
        const res = await getRedirect(baseUrl, pathname);
        assert.strictEqual(res.status, 301, pathname);
        assert.strictEqual(res.headers.get('location'), 'http://localhost:5173/projects', pathname);
      }
    })
  );
});

test('/projects/:slug redirects to the frontend and preserves the slug and query string', async () => {
  await withFrontendOrigin('http://localhost:5173', () =>
    withServer(async (baseUrl) => {
      const cases = [
        ['/projects/af-bookstore', 'http://localhost:5173/projects/af-bookstore'],
        [
          '/projects/My%20Project?ref=legacy&x=1',
          'http://localhost:5173/projects/My%20Project?ref=legacy&x=1',
        ],
        [
          '/projects/recipe-submission-website/?utm=test',
          'http://localhost:5173/projects/recipe-submission-website?utm=test',
        ],
      ];

      for (const [pathname, location] of cases) {
        const res = await getRedirect(baseUrl, pathname);
        assert.strictEqual(res.status, 301, pathname);
        assert.strictEqual(res.headers.get('location'), location, pathname);
      }
    })
  );
});

test('/admin and /admin/ redirect to the frontend admin entry and preserve the query string', async () => {
  await withFrontendOrigin('http://localhost:5173', () =>
    withServer(async (baseUrl) => {
      for (const pathname of ['/admin', '/admin/']) {
        const res = await getRedirect(baseUrl, pathname);
        assert.strictEqual(res.status, 301, pathname);
        assert.strictEqual(res.headers.get('location'), 'http://localhost:5173/admin', pathname);
      }

      const withQuery = await getRedirect(baseUrl, '/admin/?returnTo=%2Fadmin%2Fdashboard');
      assert.strictEqual(withQuery.status, 301);
      assert.strictEqual(
        withQuery.headers.get('location'),
        'http://localhost:5173/admin?returnTo=%2Fadmin%2Fdashboard'
      );
    })
  );
});

test('legacy redirects use the production frontend origin when PUBLIC_SITE_URL is unset', async () => {
  await withFrontendOrigin(undefined, () =>
    withServer(async (baseUrl) => {
      const res = await getRedirect(baseUrl, '/projects/af-bookstore?x=1');
      assert.strictEqual(res.status, 301);
      assert.strictEqual(
        res.headers.get('location'),
        'https://isaiahweb.pages.dev/projects/af-bookstore?x=1'
      );
    })
  );
});

test('HEAD legacy redirects return headers without a body', async () => {
  await withFrontendOrigin('http://localhost:5173', () =>
    withServer(async (baseUrl) => {
      const res = await getRedirect(baseUrl, '/projects/af-bookstore', { method: 'HEAD' });
      assert.strictEqual(res.status, 301);
      assert.strictEqual(
        res.headers.get('location'),
        'http://localhost:5173/projects/af-bookstore'
      );
      assert.strictEqual(await res.text(), '');
    })
  );
});

test('non-GET/HEAD legacy page requests return 405 with Allow', async () => {
  await withServer(async (baseUrl) => {
    const res = await getRedirect(baseUrl, '/projects/af-bookstore', { method: 'POST' });
    assert.strictEqual(res.status, 405);
    assert.strictEqual(res.headers.get('allow'), 'GET, HEAD');
    assert.strictEqual(res.headers.get('location'), null);
  });
});

test('nested legacy project paths return 404 instead of redirecting', async () => {
  await withServer(async (baseUrl) => {
    const res = await getRedirect(baseUrl, '/projects/one/two');
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.headers.get('location'), null);
  });
});

// ---------------------------------------------------------------------------
// Non-page routes and backend boundaries
// ---------------------------------------------------------------------------

test('API, health, and admin authentication routes are not redirected', async () => {
  setDb(mockDb([]));
  try {
    await withServer(async (baseUrl) => {
      const projects = await fetch(`${baseUrl}/api/content/projects`);
      assert.strictEqual(projects.status, 200);
      assert.deepStrictEqual((await projects.json()).projects, []);

      const health = await fetch(`${baseUrl}/health`);
      assert.strictEqual(health.status, 200);

      const session = await fetch(`${baseUrl}/api/admin/session`);
      assert.strictEqual(session.status, 401);

      const unknown = await fetch(`${baseUrl}/api/unknown`, {
        headers: { Origin: 'http://localhost:5173' },
      });
      assert.strictEqual(unknown.status, 404);
    });
  } finally {
    setDb(null);
  }
});

test('the backend no longer serves the legacy static site or repository files', async () => {
  await withServer(async (baseUrl) => {
    for (const pathname of ['/', '/css/styles.css', '/backend/.env']) {
      const withOrigin = await fetch(`${baseUrl}${pathname}`, {
        headers: { Origin: 'http://localhost:5173' },
      });
      assert.strictEqual(withOrigin.status, 404, pathname);
      assert.ok(withOrigin.headers.get('content-type').includes('application/json'), pathname);

      const noOrigin = await fetch(`${baseUrl}${pathname}`);
      assert.strictEqual(noOrigin.status, 403, pathname);
    }
  });
});
