import test from 'node:test';
import assert from 'node:assert/strict';

import { createAdminApi } from '../js/admin-api.js';

function captureFetch(body = {}) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => body,
    };
  };
  return { calls, fetchImpl };
}

test('service CRUD methods use the authenticated admin service routes', async () => {
  const { calls, fetchImpl } = captureFetch({ ok: true });
  const api = createAdminApi({ base: 'https://api.example.test', fetch: fetchImpl });

  await api.listServices();
  await api.getService('web-development');
  await api.createService({ title: 'Web Development' });
  await api.updateService('web-development', { title: 'Updated' });
  await api.deleteService('web-development');
  await api.publishService('web-development');
  await api.unpublishService('web-development');
  await api.reorderServices([{ slug: 'web-development', order: 0 }]);

  assert.deepEqual(
    calls.map((call) => call.options.method || 'GET'),
    ['GET', 'GET', 'POST', 'PUT', 'DELETE', 'POST', 'POST', 'PATCH']
  );
  assert.deepEqual(
    calls.map((call) => call.url),
    [
      'https://api.example.test/api/admin/services',
      'https://api.example.test/api/admin/services/web-development',
      'https://api.example.test/api/admin/services',
      'https://api.example.test/api/admin/services/web-development',
      'https://api.example.test/api/admin/services/web-development',
      'https://api.example.test/api/admin/services/web-development/publish',
      'https://api.example.test/api/admin/services/web-development/unpublish',
      'https://api.example.test/api/admin/services/reorder',
    ]
  );
  assert.equal(calls[0].options.credentials, 'include');
  assert.equal(calls[2].options.body, JSON.stringify({ title: 'Web Development' }));
});

test('uploadImage sends collection=services for Service covers', async () => {
  const { calls, fetchImpl } = captureFetch({ image: { src: '/x.png', publicId: 'x' } });
  const api = createAdminApi({ base: 'https://api.example.test', fetch: fetchImpl });

  await api.uploadImage('fake-file', {
    alt: 'Cover',
    slug: 'web-development',
    collection: 'services',
  });

  const url = new URL(calls[0].url);
  assert.equal(url.pathname, '/api/admin/media/images');
  assert.equal(url.searchParams.get('collection'), 'services');
  assert.equal(url.searchParams.get('slug'), 'web-development');
  assert.equal(calls[0].options.method, 'POST');
});
