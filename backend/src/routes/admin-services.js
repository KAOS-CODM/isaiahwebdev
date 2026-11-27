/**
 * Admin Services routes.
 *
 * Kept in a dedicated module so the main admin dispatcher stays readable. The
 * auth function is injected to avoid a circular import with routes/admin.js.
 */

'use strict';

const { getDb } = require('../lib/db-handle');
const { Errors, HttpError, sendJson, sendJsonError } = require('../lib/errors');
const { readJsonBody } = require('../lib/request-body');
const {
  assertValidServiceInput,
  assertPublishable,
  buildServiceDoc,
  deriveSlug,
} = require('../lib/admin-services');
const store = require('../lib/service-store');
const schema = require('../lib/services-schema');
const { getMediaClient } = require('../lib/media-client');
const media = require('../lib/media-service');

const PREFIX = '/api/admin/services';
const REORDER_PATH = `${PREFIX}/reorder`;

function methodNotAllowed(res, allow) {
  res.setHeader('Allow', allow);
  sendJsonError(res, Errors.methodNotAllowed());
}

function imagePublicId(service) {
  return service && service.image && typeof service.image.publicId === 'string'
    ? service.image.publicId.trim()
    : '';
}

async function cleanupRemovedImage(db, publicId) {
  if (!publicId) return null;
  const client = getMediaClient();
  if (!client || typeof client.deleteAsset !== 'function') return null;
  return media.cleanupProjectAssets({
    db,
    publicIds: [publicId],
    client,
  });
}

function mediaSummary(cleanup) {
  return cleanup ? { ...cleanup } : undefined;
}

/**
 * Create the handler.
 * @param {{ requireAuth: (req: object, res: object) => Promise<object|null> }} deps
 */
function createAdminServicesHandler({ requireAuth }) {
  async function handleList(req, res) {
    const payload = await requireAuth(req, res);
    if (!payload) return;

    const db = getDb();
    if (!db) {
      sendJsonError(res, Errors.serviceUnavailable('Content is temporarily unavailable'));
      return;
    }

    if (req.method === 'GET') {
      const services = await store.listAllServices(db);
      sendJson(res, 200, { services });
      return;
    }

    if (req.method !== 'POST') {
      methodNotAllowed(res, 'GET, POST');
      return;
    }

    const input = await readJsonBody(req);
    assertValidServiceInput(input, { existing: null });

    const slug = deriveSlug(input);
    if (!store.isValidSlug(slug)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'A valid slug or title is required');
    }
    const existing = await store.findServiceBySlug(db, slug);
    if (existing) {
      throw new HttpError(409, 'SLUG_CONFLICT', `A service with slug "${slug}" already exists`);
    }

    const order = input.order === undefined ? await store.nextOrder(db) : input.order;
    const doc = buildServiceDoc(input, { order, isCreate: true });
    const service = await store.createService(db, doc);
    sendJson(res, 201, { service });
  }

  async function handleReorder(req, res) {
    const payload = await requireAuth(req, res);
    if (!payload) return;

    if (req.method !== 'PATCH') {
      methodNotAllowed(res, 'PATCH');
      return;
    }

    const db = getDb();
    if (!db) {
      sendJsonError(res, Errors.serviceUnavailable('Content is temporarily unavailable'));
      return;
    }

    const body = await readJsonBody(req);
    const services = await store.reorderServices(db, body && body.items);
    sendJson(res, 200, { services });
  }

  async function handleItem(req, res, slug, action) {
    const payload = await requireAuth(req, res);
    if (!payload) return;

    const db = getDb();
    if (!db) {
      sendJsonError(res, Errors.serviceUnavailable('Content is temporarily unavailable'));
      return;
    }
    if (!store.isValidSlug(slug)) {
      sendJsonError(res, Errors.notFound('Service not found'));
      return;
    }

    const existing = await store.findServiceBySlug(db, slug);
    if (!existing) {
      sendJsonError(res, Errors.notFound('Service not found'));
      return;
    }

    if (action === 'publish' || action === 'unpublish') {
      if (req.method !== 'POST') {
        methodNotAllowed(res, 'POST');
        return;
      }
      if (action === 'publish') assertPublishable(existing);
      const service = await store.setServiceStatus(
        db,
        slug,
        action === 'publish' ? schema.PUBLISHED_STATUS : schema.DEFAULT_STATUS
      );
      sendJson(res, 200, { service });
      return;
    }

    if (action) {
      sendJsonError(res, Errors.notFound('Admin route not found'));
      return;
    }

    if (req.method === 'GET') {
      sendJson(res, 200, { service: existing });
      return;
    }

    if (req.method === 'PUT') {
      const input = await readJsonBody(req);
      assertValidServiceInput(input, { existing });

      const newSlug = deriveSlug({ ...existing, ...input });
      if (!store.isValidSlug(newSlug)) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'A valid slug or title is required');
      }
      if (newSlug !== slug) {
        const conflict = await store.findServiceBySlug(db, newSlug);
        if (conflict) {
          throw new HttpError(409, 'SLUG_CONFLICT', `A service with slug "${newSlug}" already exists`);
        }
      }

      const order = input.order === undefined ? existing.order : input.order;
      const doc = buildServiceDoc(input, { existing, order });
      const service = await store.updateService(db, slug, doc);

      const oldPublicId = imagePublicId(existing);
      const newPublicId = imagePublicId(service);
      const cleanup =
        oldPublicId && oldPublicId !== newPublicId
          ? await cleanupRemovedImage(db, oldPublicId)
          : null;

      const body = { service };
      const mediaResult = mediaSummary(cleanup);
      if (mediaResult) body.media = mediaResult;
      sendJson(res, 200, body);
      return;
    }

    if (req.method === 'DELETE') {
      await store.deleteService(db, slug);
      const cleanup = await cleanupRemovedImage(db, imagePublicId(existing));
      const body = { ok: true };
      const mediaResult = mediaSummary(cleanup);
      if (mediaResult) body.media = mediaResult;
      sendJson(res, 200, body);
      return;
    }

    methodNotAllowed(res, 'GET, PUT, DELETE');
  }

  return async function adminServicesHandler(req, res, pathname) {
    try {
      if (pathname === PREFIX) {
        await handleList(req, res);
        return;
      }
      if (pathname === REORDER_PATH) {
        await handleReorder(req, res);
        return;
      }
      if (pathname.startsWith(`${PREFIX}/`)) {
        const remainder = pathname.slice(PREFIX.length + 1);
        const segments = remainder.split('/').filter(Boolean);
        const slug = segments[0] || '';
        const action = segments.length === 2 ? segments[1] : '';
        if (segments.length > 2) {
          sendJsonError(res, Errors.notFound('Admin route not found'));
          return;
        }
        await handleItem(req, res, slug, action);
        return;
      }
      sendJsonError(res, Errors.notFound('Admin route not found'));
    } catch (err) {
      if (err instanceof HttpError) {
        sendJsonError(res, err.toError());
        return;
      }
      console.error('Admin Services API error:', err && err.message ? err.message : 'unknown error');
      sendJsonError(res, Errors.internalError());
    }
  };
}

module.exports = { createAdminServicesHandler, PREFIX, REORDER_PATH };
