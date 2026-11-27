/**
 * Public read-only Services API.
 *
 * Only published services are exposed. Drafts and unknown slugs use the same
 * 404 response so a non-published record cannot be probed through this route.
 */

'use strict';

const { getDb } = require('../lib/db-handle');
const { Errors, sendJson, sendJsonError } = require('../lib/errors');
const store = require('../lib/service-store');
const { toApiService } = require('../lib/admin-services');

const COLLECTION_NAME = store.COLLECTION_NAME;

async function servicesHandler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJsonError(res, Errors.methodNotAllowed());
    return;
  }

  const db = getDb();
  if (!db) {
    sendJsonError(res, Errors.serviceUnavailable('Content is temporarily unavailable'));
    return;
  }

  try {
    const services = await store.listPublishedServices(db);
    sendJson(res, 200, {
      services: services.map(toApiService).filter(Boolean),
    });
  } catch (error) {
    console.error('Failed to load published services:', error && error.message ? error.message : error);
    sendJsonError(res, Errors.internalError());
  }
}

async function serviceItemHandler(req, res, rawSlug) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJsonError(res, Errors.methodNotAllowed());
    return;
  }

  let slug = '';
  try {
    slug = decodeURIComponent(String(rawSlug || ''));
  } catch {
    slug = String(rawSlug || '');
  }

  if (!store.isValidSlug(slug)) {
    sendJsonError(res, Errors.notFound('Service not found'));
    return;
  }

  const db = getDb();
  if (!db) {
    sendJsonError(res, Errors.serviceUnavailable('Content is temporarily unavailable'));
    return;
  }

  try {
    const service = await store.findPublishedServiceBySlug(db, slug);
    const apiService = toApiService(service);
    if (!apiService) {
      // 404 for both missing and draft services.
      sendJsonError(res, Errors.notFound('Service not found'));
      return;
    }
    sendJson(res, 200, { service: apiService });
  } catch (error) {
    console.error('Failed to load service:', error && error.message ? error.message : error);
    sendJsonError(res, Errors.internalError());
  }
}

module.exports = {
  COLLECTION_NAME,
  servicesHandler,
  serviceItemHandler,
  toApiService,
};
