'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createOgc3DTilesAdapter, Earth3DTilesAdapterError } = require('../../src/earth/adapters/ogc-3d-tiles.cjs');

const mappedVolume = Object.freeze({ kind: 'bounds' });
function makeAdapter(calls = []) {
  return createOgc3DTilesAdapter({
    mapBoundingVolume(volume, context) {
      calls.push({ volume, context });
      return mappedVolume;
    }
  });
}
function tile(overrides = {}) {
  return {
    boundingVolume: { region: [0, 0, 1, 1, 0, 100] },
    geometricError: 24,
    refine: 'REPLACE',
    ...overrides
  };
}

test('OGC 3D Tiles root normalization preserves geometric error units and volume mapping', () => {
  const calls = [];
  const adapter = makeAdapter(calls);
  const result = adapter.normalizeRoot({ root: tile() });
  assert.equal(result.id, 'root');
  assert.equal(result.geometricError, 24);
  assert.equal(result.geometricErrorUnit, 'metre');
  assert.equal(result.bounds, mappedVolume);
  assert.equal(calls[0].context.scope, 'tile');
});

test('OGC ADD and REPLACE refinement normalize and omitted child refinement inherits', () => {
  const adapter = makeAdapter();
  const root = adapter.normalizeRoot({ root: tile({ refine: 'ADD', children: [tile()] }) });
  assert.equal(root.refinement, 'add');
  const child = adapter.normalizeChild(tile({ refine: undefined }), root.id, 0, root.refinement);
  assert.equal(child.refinement, 'add');
  assert.throws(() => adapter.normalizeChild(tile({ refine: undefined }), root.id, 2),
    error => error.code === 'EARTH_3DTILES_REFINEMENT_CONTEXT_REQUIRED');
  const replacement = adapter.normalizeChild(tile({ refine: 'REPLACE' }), root.id, 1, root.refinement);
  assert.equal(replacement.refinement, 'replace');
});

test('OGC multiple content resources remain separate with their own media types and bounds', () => {
  const calls = [];
  const adapter = makeAdapter(calls);
  const result = adapter.normalizeRoot({ root: tile({ contents: [
    { uri: 'mesh/0.glb', mimeType: 'model/gltf-binary', boundingVolume: { sphere: [0, 0, 0, 5] } },
    { url: 'metadata/0.json', mediaType: 'application/json' }
  ] }) });
  assert.equal(result.contents.length, 2);
  assert.deepEqual(result.contents.map(item => item.uri), ['mesh/0.glb', 'metadata/0.json']);
  assert.deepEqual(result.contents.map(item => item.mediaType), ['model/gltf-binary', 'application/json']);
  assert.equal(result.contents[0].bounds, mappedVolume);
  assert.equal(calls[0].context.scope, 'content');
});

test('OGC unsupported tile transforms, viewer volumes and implicit tiling fail explicitly', () => {
  const adapter = makeAdapter();
  assert.throws(() => adapter.normalizeRoot({ root: tile({ transform: [1, 0, 0, 0] }) }),
    error => error instanceof Earth3DTilesAdapterError && error.code === 'EARTH_3DTILES_UNSUPPORTED_TRANSFORM');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ viewerRequestVolume: { sphere: [0, 0, 0, 2] } }) }),
    error => error.code === 'EARTH_3DTILES_UNSUPPORTED_VIEWER_REQUEST_VOLUME');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ implicitTiling: { subdivisionScheme: 'QUADTREE' } }) }),
    error => error.code === 'EARTH_3DTILES_UNSUPPORTED_IMPLICIT_TILING');
});

test('OGC malformed geometric error, refinement, contents and volumes are rejected', () => {
  const adapter = makeAdapter();
  assert.throws(() => adapter.normalizeRoot({ root: tile({ geometricError: -1 }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_GEOMETRIC_ERROR');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ refine: 'MIXED' }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_REFINEMENT');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ content: { uri: '' } }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_CONTENT_URI');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ boundingVolume: { sphere: [0, 0, 0, 2], box: [] } }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_VOLUME');
});

test('OGC adapter requires an explicit CRS-aware bounding-volume mapper', () => {
  assert.throws(() => createOgc3DTilesAdapter(),
    error => error instanceof Earth3DTilesAdapterError && error.code === 'EARTH_3DTILES_MISSING_VOLUME_MAPPER');
});

test('OGC root refinement is required and content/contents are mutually exclusive', () => {
  const adapter = makeAdapter();
  assert.throws(() => adapter.normalizeRoot({ root: tile({ refine: undefined }) }),
    error => error.code === 'EARTH_3DTILES_ROOT_REFINEMENT_REQUIRED');
  assert.throws(() => adapter.normalizeRoot({ root: tile({
    content: { uri: 'one.glb' },
    contents: [{ uri: 'two.glb' }]
  }) }), error => error.code === 'EARTH_3DTILES_CONTENT_FIELDS_CONFLICT');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ contents: [] }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_CONTENTS');
});
