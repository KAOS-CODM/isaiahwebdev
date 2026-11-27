const test = require('node:test');
const assert = require('node:assert/strict');

const media = require('../src/lib/media-service.js');

function mockDb({ projects = [], services = [] } = {}) {
  return {
    collection(name) {
      const docs = name === 'services' ? services : projects;
      return { find: () => ({ toArray: async () => docs.map((doc) => ({ ...doc })) }) };
    },
  };
}

test('folderFor uses the hardcoded Services folder and preserves Projects behavior', () => {
  const config = { folder: 'isaiahwebdev/projects' };
  assert.equal(media.folderFor(config, 'web-development', 'services'), 'isaiahwebdev/services/web-development');
  assert.equal(media.folderFor(config, '', 'services'), 'isaiahwebdev/services');
  assert.equal(media.folderFor(config, 'my-project'), 'isaiahwebdev/projects/my-project');
  assert.equal(media.folderFor(config, 'bad slug'), 'isaiahwebdev/projects');
});

test('referencedPublicIds includes cover images from both Projects and Services', async () => {
  const db = mockDb({
    projects: [
      {
        images: [
          { src: 'https://example.com/a', publicId: 'shared-asset' },
          { src: '/b.jpg' },
        ],
      },
    ],
    services: [
      { image: { src: 'https://example.com/c', publicId: 'service-only' } },
      { image: { src: 'https://example.com/d' } },
    ],
  });

  const ids = await media.referencedPublicIds(db);
  assert.deepEqual([...ids].sort(), ['service-only', 'shared-asset']);
  assert.equal(await media.isPublicIdReferenced(db, 'shared-asset'), true);
  assert.equal(await media.isPublicIdReferenced(db, 'service-only'), true);
  assert.equal(await media.isPublicIdReferenced(db, 'unused-asset'), false);
});

test('cleanup never deletes an asset still referenced by a Service', async () => {
  const db = mockDb({
    projects: [],
    services: [{ image: { src: 'https://example.com/c', publicId: 'service-only' } }],
  });
  const deleted = [];
  const client = {
    deleteAsset: async (publicId) => {
      deleted.push(publicId);
    },
  };

  const result = await media.cleanupProjectAssets({
    db,
    publicIds: ['service-only', 'unused-asset'],
    client,
  });

  assert.deepEqual(result.deleted, ['unused-asset']);
  assert.deepEqual(deleted, ['unused-asset']);
  assert.deepEqual(result.failed, []);
});
