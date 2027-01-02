'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createOgcImplicitTileSource } = require('../../src/earth/adapters/ogc-3d-tiles-implicit-source.cjs');

const tiling = {
  subdivisionScheme: 'quadtree',
  subtreeLevels: 2,
  availableLevels: 4,
  subtreeUriTemplate: 'subtrees/{level}/{x}/{y}.json',
  contentUriTemplates: ['content/{level}/{x}/{y}.bin']
};
const jsonResponse = value => {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  return { ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
};
const binaryResponse = bytes => ({
  ok: true,
  headers: { get: name => name === 'content-type' ? 'application/octet-stream' : name === 'etag' ? 'W/"tile-1"' : null },
  arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
});
const subtree = (childAvailability = { constant: 0 }) => ({
  tileAvailability: { constant: 1 },
  contentAvailability: [{ constant: 1 }],
  childSubtreeAvailability: childAvailability
});

test('implicit source connects subtree availability to child traversal and content retrieval', async () => {
  const requests = [];
  const rootWorldTransform = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 20, 30, 1];
  const source = createOgcImplicitTileSource({
    implicitTiling: tiling,
    rootWorldTransform,
    baseUrl: 'https://example.test/tileset.json',
    createTileDescriptor(address, context) {
      assert.deepEqual(context.worldTransform, rootWorldTransform);
      if (context.subtree.childSubtreeAvailability.kind === 'bitstream') context.subtree.childSubtreeAvailability.bytes[0] = 0;
      return {
        id: [address.level, address.x, address.y].join('/'),
        worldTransform: context.worldTransform,
        contents: [{ id: [address.level, address.x, address.y].join('/') + '#0', mediaType: 'application/octet-stream' }]
      };
    },
    async fetch(url) {
      requests.push(url);
      if (url === 'https://example.test/subtrees/0/0/0.json') {
        return jsonResponse({
          buffers: [{ uri: 'availability.bin', byteLength: 8 }],
          bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
          tileAvailability: { constant: 1 },
          contentAvailability: [{ constant: 1 }],
          childSubtreeAvailability: { bitstream: 0, availableCount: 1 }
        });
      }
      if (url === 'https://example.test/subtrees/0/0/availability.bin') {
        return binaryResponse(new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0]));
      }
      if (url === 'https://example.test/subtrees/2/0/0.json') return jsonResponse(subtree());
      if (url === 'https://example.test/content/0/0/0.bin') return binaryResponse(new Uint8Array([1, 2, 3]));
      throw new Error('Unexpected request: ' + url);
    }
  });
  const rootAddress = { subdivisionScheme: 'quadtree', level: 0, x: 0, y: 0 };
  const root = await source.getTile(rootAddress);
  assert.equal(root.id, '0/0/0');
  const firstLevel = await source.getChildren(rootAddress);
  assert.deepEqual(firstLevel.map(tile => tile.id), ['1/0/0', '1/1/0', '1/0/1', '1/1/1']);
  const grandchildren = await source.getChildren({ subdivisionScheme: 'quadtree', level: 1, x: 0, y: 0 });
  assert.deepEqual(grandchildren.map(tile => tile.id), ['2/0/0']);
  const payload = await source.getContent(rootAddress, 0);
  assert.equal(payload.tileId, root.id);
  assert.equal(payload.contentId, '0/0/0#0');
  assert.equal(payload.mediaType, 'application/octet-stream');
  assert.deepEqual(Array.from(new Uint8Array(payload.data)), [1, 2, 3]);
  assert.equal(payload.etag, 'W/"tile-1"');
  assert.ok(requests.includes('https://example.test/subtrees/0/0/availability.bin'));
});

test('implicit source returns absent tiles and content without issuing payload requests', async () => {
  const requests = [];
  const source = createOgcImplicitTileSource({
    implicitTiling: { ...tiling, contentUriTemplates: [] },
    baseUrl: 'https://example.test/tileset.json',
    createTileDescriptor: (address, context) => ({ id: String(address.level), worldTransform: context.worldTransform, contents: [] }),
    fetch: async url => {
      requests.push(url);
      if (url.endsWith('/tiles.bin')) return binaryResponse(new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0]));
      return jsonResponse({
        buffers: [{ uri: 'tiles.bin', byteLength: 8 }],
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
        tileAvailability: { bitstream: 0 },
        childSubtreeAvailability: { constant: 0 }
      });
    }
  });
  assert.ok(await source.getTile({ subdivisionScheme: 'quadtree', level: 0, x: 0, y: 0 }));
  assert.equal(await source.getTile({ subdivisionScheme: 'quadtree', level: 1, x: 1, y: 1 }), undefined);
  assert.equal(requests.length, 2);
});

test('implicit source enforces available level limit and cancellation', async () => {
  const source = createOgcImplicitTileSource({
    implicitTiling: tiling,
    createTileDescriptor: (address, context) => ({ id: String(address.level), worldTransform: context.worldTransform, contents: [] }),
    fetch: async () => { throw new Error('should not fetch'); }
  });
  assert.equal(await source.getTile({ subdivisionScheme: 'quadtree', level: 4, x: 0, y: 0 }), undefined);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(source.getSubtree({ subdivisionScheme: 'quadtree', level: 0, x: 0, y: 0 }, { signal: controller.signal }),
    error => error.code === 'EARTH_CANCELLED');
});
