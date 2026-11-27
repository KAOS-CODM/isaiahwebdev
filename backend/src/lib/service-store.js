/**
 * Native MongoDB store for Services.
 *
 * Services are an independent CMS content type. Public reads are restricted to
 * `status === 'published'`; admin reads include drafts. All shapes are
 * normalized through the local Services schema before leaving this module.
 */

'use strict';

const { HttpError } = require('./errors');
const schema = require('./services-schema');

const COLLECTION_NAME = 'services';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = schema.LIMITS.slug;

/** Index creation is attempted once per Db instance. */
const indexesReady = new WeakMap();

function isValidSlug(slug) {
  return (
    typeof slug === 'string' &&
    slug.length > 0 &&
    slug.length <= MAX_SLUG_LENGTH &&
    SLUG_PATTERN.test(slug)
  );
}

function assertSlug(slug) {
  if (!isValidSlug(slug)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'A valid service slug is required');
  }
}

function notFound() {
  return new HttpError(404, 'NOT_FOUND', 'Service not found');
}

function toStoredService(doc) {
  if (!doc) return null;
  const service = schema.normalizeService(doc);
  if (doc._id !== undefined) service._id = doc._id;
  return service;
}

function toStoredServices(docs) {
  return (Array.isArray(docs) ? docs : []).map(toStoredService).filter(Boolean);
}

async function findDocs(collection, filter, sort) {
  let cursor = collection.find(filter);
  if (sort && typeof cursor.sort === 'function') cursor = cursor.sort(sort);
  return cursor.toArray();
}

/** Ensure the unique slug and public-listing indexes exist. Fail-soft at startup. */
async function ensureServiceIndexes(db) {
  if (!db || indexesReady.get(db)) return;
  const collection = db.collection(COLLECTION_NAME);
  await collection.createIndex({ slug: 1 }, { unique: true, name: 'slug_unique' });
  await collection.createIndex(
    { status: 1, order: 1, title: 1 },
    { name: 'status_order_title_idx' }
  );
  indexesReady.set(db, true);
}

/** All services including drafts, in display order. */
async function listAllServices(db) {
  const docs = await findDocs(db.collection(COLLECTION_NAME), {}, { order: 1, title: 1 });
  const services = toStoredServices(docs);
  return services.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title);
  });
}

/** Published services only. The schema filter is a second line of defence. */
async function listPublishedServices(db) {
  const docs = await findDocs(
    db.collection(COLLECTION_NAME),
    { status: schema.PUBLISHED_STATUS },
    { order: 1, title: 1 }
  );
  return schema.publishedServices(docs).map(toStoredService);
}

async function findServiceBySlug(db, slug) {
  assertSlug(slug);
  const doc = await db.collection(COLLECTION_NAME).findOne({ slug });
  return toStoredService(doc);
}

async function findPublishedServiceBySlug(db, slug) {
  assertSlug(slug);
  const doc = await db.collection(COLLECTION_NAME).findOne({
    slug,
    status: schema.PUBLISHED_STATUS,
  });
  const service = toStoredService(doc);
  return service && service.status === schema.PUBLISHED_STATUS ? service : null;
}

function isDuplicateKeyError(error) {
  return Boolean(error && (error.code === 11000 || error.codeName === 'DuplicateKey'));
}

function translateWriteError(error, slug) {
  if (isDuplicateKeyError(error)) {
    return new HttpError(409, 'SLUG_CONFLICT', `A service with slug "${slug}" already exists`);
  }
  return error;
}

async function createService(db, doc) {
  const slug = doc && doc.slug;
  assertSlug(slug);
  try {
    const result = await db.collection(COLLECTION_NAME).insertOne(doc);
    return toStoredService({ ...doc, _id: result && result.insertedId });
  } catch (error) {
    throw translateWriteError(error, slug);
  }
}

async function updateService(db, slug, patch) {
  assertSlug(slug);
  const existing = await db.collection(COLLECTION_NAME).findOne({ slug });
  if (!existing) throw notFound();

  try {
    await db.collection(COLLECTION_NAME).updateOne({ slug }, { $set: patch });
  } catch (error) {
    throw translateWriteError(error, patch && patch.slug ? patch.slug : slug);
  }
  return findServiceBySlug(db, slug);
}

async function deleteService(db, slug) {
  assertSlug(slug);
  const existing = await db.collection(COLLECTION_NAME).findOne({ slug });
  if (!existing) throw notFound();
  await db.collection(COLLECTION_NAME).deleteOne({ slug });
  return toStoredService(existing);
}

async function setServiceStatus(db, slug, status) {
  if (!schema.STATUSES.includes(status)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Status must be draft or published');
  }
  return updateService(db, slug, {
    status,
    updatedAt: new Date().toISOString(),
  });
}

/** Apply an explicit order to each service. Used by the admin reorder action. */
async function reorderServices(db, items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'At least one service is required');
  }

  const seen = new Set();
  for (const item of items) {
    if (!item || !isValidSlug(item.slug)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'A valid service slug is required');
    }
    if (seen.has(item.slug)) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Duplicate service slug in reorder request');
    }
    seen.add(item.slug);
    if (!Number.isFinite(Number(item.order))) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'A numeric order is required');
    }
  }

  for (const item of items) {
    const result = await db.collection(COLLECTION_NAME).updateOne(
      { slug: item.slug },
      {
        $set: {
          order: Math.max(0, Math.floor(Number(item.order))),
          updatedAt: new Date().toISOString(),
        },
      }
    );
    if (result && result.matchedCount === 0) throw notFound();
  }

  return listAllServices(db);
}

async function nextOrder(db) {
  const services = await listAllServices(db);
  return services.reduce((max, service) => Math.max(max, service.order), -1) + 1;
}

module.exports = {
  COLLECTION_NAME,
  SLUG_PATTERN,
  MAX_SLUG_LENGTH,
  isValidSlug,
  toStoredService,
  toStoredServices,
  ensureServiceIndexes,
  listAllServices,
  listPublishedServices,
  findServiceBySlug,
  findPublishedServiceBySlug,
  createService,
  updateService,
  deleteService,
  setServiceStatus,
  reorderServices,
  nextOrder,
  isDuplicateKeyError,
};
