'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseOgcSubtree } = require('../../src/earth/adapters/ogc-3d-tiles-subtree.cjs');

const address = { subdivisionScheme: 'quadtree', level: 0, x: 0, y: 0 };
const response = bytes => ({ ok: true, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });

test('JSON subtree resolves external buffers relative to its own URI and normalizes availability', async () => {
  const json = {
    buffers: [{ uri: 'availability.bin', byteLength: 8 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
    tileAvailability: { constant: 1 },
    contentAvailability: [{ bitstream: 0, availableCount: 2 }],
    childSubtreeAvailability: { bitstream: 0, availableCount: 2 },
    propertyTables: [{ class: 'building' }],
    tileMetadata: 0,
    contentMetadata: [0],
    subtreeMetadata: { class: 'subtree', properties: { version: 1 } }
  };
  const bytes = new Uint8Array([0b00000011, 0, 0, 0, 0, 0, 0, 0]);
  const result = await parseOgcSubtree(JSON.stringify(json), {
    address, subdivisionScheme: 'quadtree', subtreeLevels: 2, contentCount: 1,
    baseUrl: 'https://example.test/subtrees/0/0/0.subtree',
    fetch: async url => {
      assert.equal(url, 'https://example.test/subtrees/0/0/availability.bin');
      return response(bytes);
    }
  });
  assert.equal(result.tileAvailability.available, true);
  assert.equal(result.contentAvailability[0].bitLength, 5);
  assert.equal(result.childSubtreeAvailability.bitLength, 16);
  assert.equal(result.tileMetadata, 0);
  assert.deepEqual(result.contentMetadata, [0]);
  assert.equal(result.propertyTables.length, 1);
  assert.deepEqual(result.subtreeMetadata, { classId: 'subtree', properties: { version: 1 } });
});

test('binary subtree reads the 24-byte little-endian header and internal buffer', async () => {
  const json = {
    buffers: [{ byteLength: 8 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
    tileAvailability: { bitstream: 0, availableCount: 1 },
    childSubtreeAvailability: { constant: 0 }
  };
  const jsonText = JSON.stringify(json);
  const jsonLength = Math.ceil(jsonText.length / 8) * 8;
  const bytes = new Uint8Array(24 + jsonLength + 8);
  bytes.set([0x73, 0x75, 0x62, 0x74], 0);
  const view = new DataView(bytes.buffer);
  view.setUint32(4, 1, true);
  view.setBigUint64(8, BigInt(jsonLength), true);
  view.setBigUint64(16, 8n, true);
  bytes.fill(0x20, 24, 24 + jsonLength);
  bytes.set(new TextEncoder().encode(jsonText), 24);
  bytes[24 + jsonLength] = 1;
  const result = await parseOgcSubtree(bytes, {
    address, subdivisionScheme: 'quadtree', subtreeLevels: 1, contentCount: 0
  });
  assert.equal(result.tileAvailability.bitLength, 1);
  assert.equal(result.tileAvailability.bytes[0], 1);
});

test('subtree availability enforces expected content count and bitstream lengths', async () => {
  await assert.rejects(parseOgcSubtree(JSON.stringify({
    tileAvailability: { constant: 1 }, childSubtreeAvailability: { constant: 1 },
    contentAvailability: [{ constant: 1 }]
  }), { address, subdivisionScheme: 'quadtree', subtreeLevels: 1, contentCount: 0 }),
  error => error.code === 'EARTH_3DTILES_UNEXPECTED_CONTENT_AVAILABILITY');
  await assert.rejects(parseOgcSubtree(JSON.stringify({
    buffers: [{ uri: 'a.bin', byteLength: 8 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 1 }],
    tileAvailability: { bitstream: 0 }, childSubtreeAvailability: { constant: 1 }
  }), { address, subdivisionScheme: 'quadtree', subtreeLevels: 3, contentCount: 0,
    fetch: async () => response(new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0])) }),
  error => error.code === 'EARTH_3DTILES_INVALID_AVAILABILITY');
});

test('subtree parser rejects invalid binary headers, alignment and unavailable buffers', async () => {
  await assert.rejects(parseOgcSubtree(new Uint8Array([0x73, 0x75, 0x62, 0x74]), {
    address, subdivisionScheme: 'quadtree', subtreeLevels: 1
  }), error => error.code === 'EARTH_3DTILES_INVALID_SUBTREE_HEADER');
  await assert.rejects(parseOgcSubtree(JSON.stringify({
    buffers: [{ byteLength: 8 }], bufferViews: [],
    tileAvailability: { constant: 1 }, childSubtreeAvailability: { constant: 1 }
  }), { address, subdivisionScheme: 'quadtree', subtreeLevels: 1 }),
  error => error.code === 'EARTH_3DTILES_MISSING_SUBTREE_BUFFER_URI');
});

test('subtree external buffer fetch honors cancellation', async () => {
  const controller = new AbortController();
  await assert.rejects(parseOgcSubtree(JSON.stringify({
    buffers: [{ uri: 'a.bin', byteLength: 8 }],
    tileAvailability: { constant: 1 }, childSubtreeAvailability: { constant: 1 }
  }), {
    address, subdivisionScheme: 'quadtree', subtreeLevels: 1, signal: controller.signal,
    fetch: async () => { controller.abort(); throw new Error('aborted'); }
  }), error => error.code === 'EARTH_CANCELLED');
});

test('subtree parser rejects available children without parents and content on unavailable tiles', async () => {
  const bytes = new Uint8Array([0b00000010, 0, 0, 0, 0, 0, 0, 0]);
  const fetch = async () => response(bytes);
  await assert.rejects(parseOgcSubtree(JSON.stringify({
    buffers: [{ uri: 'tiles.bin', byteLength: 8 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
    tileAvailability: { bitstream: 0 },
    childSubtreeAvailability: { constant: 0 }
  }), { address, subdivisionScheme: 'quadtree', subtreeLevels: 2, contentCount: 0, fetch }),
  error => error.code === 'EARTH_3DTILES_INVALID_TILE_AVAILABILITY_HIERARCHY');
  const contentBytes = new Uint8Array(16);
  contentBytes[0] = 0b00000001; // Root tile is available; its child is not.
  contentBytes[8] = 0b00000010; // Content is incorrectly marked available on that child.
  await assert.rejects(parseOgcSubtree(JSON.stringify({
    buffers: [{ uri: 'content.bin', byteLength: 16 }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: 8 },
      { buffer: 0, byteOffset: 8, byteLength: 8 }
    ],
    tileAvailability: { bitstream: 0 },
    contentAvailability: [{ bitstream: 1 }],
    childSubtreeAvailability: { constant: 0 }
  }), { address, subdivisionScheme: 'quadtree', subtreeLevels: 2, contentCount: 1,
    fetch: async () => response(contentBytes) }),
  error => error.code === 'EARTH_3DTILES_INVALID_CONTENT_AVAILABILITY_HIERARCHY');
});

test('octree subtree availability uses eight child-subtree slots', async () => {
  const result = await parseOgcSubtree(JSON.stringify({
    tileAvailability: { constant: 1 },
    childSubtreeAvailability: { constant: 0 }
  }), {
    address: { subdivisionScheme: 'octree', level: 0, x: 0, y: 0, z: 0 },
    subdivisionScheme: 'octree',
    subtreeLevels: 1,
    contentCount: 0
  });
  assert.equal(result.tileAvailability.available, true);
  assert.equal(result.childSubtreeAvailability.available, false);
});
