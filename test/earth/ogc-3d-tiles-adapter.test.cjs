'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createOgc3DTilesAdapter, createOgc3DTilesVolumeMapper, composeOgc3DTilesTransforms, isOgcViewerRequestAllowed, Earth3DTilesAdapterError } = require('../../src/earth/adapters/ogc-3d-tiles.cjs');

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

test('OGC viewer request volumes are preserved as separately mapped request gates', () => {
  const calls = [];
  const adapter = makeAdapter(calls);
  const result = adapter.normalizeRoot({ root: tile({ viewerRequestVolume: { sphere: [0, 0, 0, 2] } }) });
  assert.equal(result.viewerRequestVolume, mappedVolume);
  assert.equal(calls.find(call => call.context.scope === 'viewer-request').volume.sphere[3], 2);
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

test('OGC content retrieval resolves relative URIs and preserves payload metadata', async () => {
  const calls = [];
  const bytes = Uint8Array.from([1, 2, 3]).buffer;
  const adapter = createOgc3DTilesAdapter({
    mapBoundingVolume: () => mappedVolume,
    baseUrl: 'https://tiles.example.test/data/tileset.json',
    fetch: async (url, init) => {
      calls.push({ url, init });
      return {
        ok: true,
        arrayBuffer: async () => bytes,
        headers: { get(name) {
          return name === 'content-type' ? 'model/gltf-binary; charset=binary'
            : name === 'etag' ? '"tile-v1"' : null;
        } }
      };
    }
  });
  const root = adapter.normalizeRoot({ root: tile({ content: { uri: '../content/tile.glb' } }) });
  const payload = await adapter.getContent(root.id, root.contents[0].id);
  assert.equal(calls[0].url, 'https://tiles.example.test/content/tile.glb');
  assert.equal(payload.tileId, root.id);
  assert.equal(payload.contentId, root.contents[0].id);
  assert.equal(payload.mediaType, 'model/gltf-binary');
  assert.equal(payload.data, bytes);
  assert.equal(payload.etag, '"tile-v1"');
});

test('OGC content retrieval uses response media type when descriptor omits it', async () => {
  const adapter = createOgc3DTilesAdapter({
    mapBoundingVolume: () => mappedVolume,
    fetch: async () => ({
      ok: true, arrayBuffer: async () => new ArrayBuffer(0),
      headers: { get: name => name === 'content-type' ? 'application/json' : null }
    })
  });
  const root = adapter.normalizeRoot({ root: tile({ content: { uri: 'metadata.json' } }) });
  const payload = await adapter.getContent(root.id, root.contents[0].id);
  assert.equal(payload.mediaType, 'application/json');
});

test('OGC content retrieval forwards AbortSignal and reports cancellation', async () => {
  const controller = new AbortController();
  let forwarded;
  const adapter = createOgc3DTilesAdapter({
    mapBoundingVolume: () => mappedVolume,
    fetch: async (_url, init) => {
      forwarded = init.signal;
      controller.abort();
      const error = new Error('aborted');
      throw error;
    }
  });
  const root = adapter.normalizeRoot({ root: tile({ content: { uri: 'tile.glb' } }) });
  await assert.rejects(adapter.getContent(root.id, root.contents[0].id, { signal: controller.signal }),
    error => error.code === 'EARTH_CANCELLED');
  assert.equal(forwarded, controller.signal);
});

test('OGC content retrieval distinguishes missing descriptors and failed responses', async () => {
  const adapter = createOgc3DTilesAdapter({
    mapBoundingVolume: () => mappedVolume,
    fetch: async () => ({ ok: false, status: 404 })
  });
  const root = adapter.normalizeRoot({ root: tile({ content: { uri: 'missing.glb' } }) });
  assert.equal(await adapter.getContent(root.id, 'unknown-content'), undefined);
  await assert.rejects(adapter.getContent(root.id, root.contents[0].id),
    error => error.code === 'EARTH_3DTILES_CONTENT_HTTP_ERROR');
});

const regionCrsLonLatHeight = {
  id: 'fixture:WGS84-3D', name: 'Fixture WGS84 lon-lat-height',
  kind: 'geographic',
  axes: [
    { name: 'longitude', direction: 'east', kind: 'angular', unit: 'radian' },
    { name: 'latitude', direction: 'north', kind: 'angular', unit: 'radian' },
    { name: 'ellipsoidal height', direction: 'up', kind: 'linear', unit: 'metre' }
  ]
};
const regionCrsLatLonHeight = {
  ...regionCrsLonLatHeight,
  id: 'fixture:WGS84-lat-lon-height',
  axes: [regionCrsLonLatHeight.axes[1], regionCrsLonLatHeight.axes[0], regionCrsLonLatHeight.axes[2]]
};

test('OGC region fixture converts radians and heights into CRS axis order', () => {
  const mapVolume = createOgc3DTilesVolumeMapper({ regionCRS: regionCrsLatLonHeight });
  const result = mapVolume({ region: [-1, -0.5, 1, 0.75, -20, 180] });
  assert.equal(result.kind, 'bounds');
  assert.deepEqual(result.bounds.minimum, [-0.5, -1, -20]);
  assert.deepEqual(result.bounds.maximum, [0.75, 1, 180]);
  assert.equal(result.bounds.crs, regionCrsLatLonHeight);
  assert.equal(result.bounds.wrapsAxes, undefined);
});

test('OGC anti-meridian region fixture preserves a wrapped longitude interval', () => {
  const mapVolume = createOgc3DTilesVolumeMapper({ regionCRS: regionCrsLonLatHeight });
  const result = mapVolume({ region: [2.8, -0.2, -2.9, 0.2, 0, 100] });
  assert.deepEqual(result.bounds.wrapsAxes, [0]);
  assert.deepEqual(result.bounds.minimum, [2.8, -0.2, 0]);
  assert.deepEqual(result.bounds.maximum, [-2.9, 0.2, 100]);
});

test('OGC sphere and box fixture conversion delegates without losing source values', () => {
  const source = [];
  const sphere = { sphere: [10, 20, 30, 40] };
  const box = { box: [1, 2, 3, 4, 0, 0, 0, 5, 0, 0, 0, 6] };
  const mapVolume = createOgc3DTilesVolumeMapper({
    regionCRS: regionCrsLonLatHeight,
    mapCartesianVolume(value, context) {
      source.push({ value, context });
      return value.sphere
        ? { kind: 'sphere', crs: regionCrsLonLatHeight, center: { crs: regionCrsLonLatHeight, ordinates: [10, 20, 30] }, radius: 40, radiusUnit: 'metre' }
        : { kind: 'oriented-box', crs: regionCrsLonLatHeight, center: { crs: regionCrsLonLatHeight, ordinates: [1, 2, 3] }, halfAxes: [4,0,0,0,5,0,0,0,6], axisUnit: 'metre' };
    }
  });
  assert.equal(mapVolume(sphere).kind, 'sphere');
  assert.equal(mapVolume(box).kind, 'oriented-box');
  assert.deepEqual(source.map(item => item.value), [sphere, box]);
});

test('OGC invalid region fixtures fail rather than normalizing malformed coordinates', () => {
  const mapVolume = createOgc3DTilesVolumeMapper({ regionCRS: regionCrsLonLatHeight });
  assert.throws(() => mapVolume({ region: [0, 0, 1, 1, 0] }),
    error => error.code === 'EARTH_3DTILES_INVALID_REGION');
  assert.throws(() => mapVolume({ region: [0, 2, 1, 1, 0, 10] }),
    error => error.code === 'EARTH_3DTILES_INVALID_REGION');
  assert.throws(() => createOgc3DTilesVolumeMapper({ regionCRS: { ...regionCrsLonLatHeight, axes: [] } }),
    error => error.code === 'EARTH_3DTILES_INVALID_REGION_CRS');
});

test('OGC tile transforms are preserved with explicit root and child reference frames', () => {
  const adapter = makeAdapter();
  const matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 12, 13, 14, 1];
  const root = adapter.normalizeRoot({ root: tile({ transform: matrix }) });
  assert.deepEqual(root.transform, { matrix, layout: 'column-major', relativeTo: 'tileset' });
  const child = adapter.normalizeChild(tile({ transform: matrix }), root.id, 0, root.refinement);
  assert.deepEqual(child.transform, { matrix, layout: 'column-major', relativeTo: 'parent' });
});

test('OGC malformed tile transforms fail without truncation or coercion', () => {
  const adapter = makeAdapter();
  assert.throws(() => adapter.normalizeRoot({ root: tile({ transform: [1, 0, 0, 0] }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_TRANSFORM');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ transform: Array(16).fill(0).map((v, i) => i === 3 ? NaN : 0) }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_TRANSFORM');
});

test('OGC implicit tiling root descriptor preserves scheme, levels and URI templates', async () => {
  const adapter = makeAdapter();
  const root = adapter.normalizeRoot({ root: tile({
    content: { uri: 'content/{level}/{x}/{y}.glb' },
    implicitTiling: {
      subdivisionScheme: 'QUADTREE', subtreeLevels: 4, availableLevels: 12,
      subtrees: { uri: 'subtrees/{level}/{x}/{y}.subtree' }
    }
  }) });
  assert.deepEqual(root.implicitTiling, {
    subdivisionScheme: 'quadtree',
    subtreeLevels: 4,
    availableLevels: 12,
    subtreeUriTemplate: 'subtrees/{level}/{x}/{y}.subtree',
    contentUriTemplates: ['content/{level}/{x}/{y}.glb']
  });
  await assert.rejects(adapter.getContent(root.id, root.contents[0].id),
    error => error.code === 'EARTH_3DTILES_IMPLICIT_CONTENT_ADDRESS_REQUIRED');
});

test('OGC implicit tiling rejects malformed subdivision and level metadata', () => {
  const adapter = makeAdapter();
  assert.throws(() => adapter.normalizeRoot({ root: tile({
    implicitTiling: { subdivisionScheme: 'TRIANGLE', subtreeLevels: 0, availableLevels: 2, subtrees: { uri: 's/{level}.subtree' } }
  }) }), error => error.code === 'EARTH_3DTILES_INVALID_IMPLICIT_TILING');
  assert.throws(() => adapter.normalizeRoot({ root: tile({
    children: [tile()],
    implicitTiling: { subdivisionScheme: 'QUADTREE', subtreeLevels: 2, availableLevels: 8, subtrees: { uri: 's/{level}/{x}/{y}.subtree' } }
  }) }), error => error.code === 'EARTH_3DTILES_INVALID_IMPLICIT_ROOT');

});

test('OGC region fixture converts radians to degree-valued CRS axes', () => {
  const degreeCrs = {
    ...regionCrsLonLatHeight,
    id: 'fixture:WGS84-degrees',
    axes: [
      { name: 'longitude', direction: 'east', kind: 'angular', unit: 'degree' },
      { name: 'latitude', direction: 'north', kind: 'angular', unit: 'degree' },
      regionCrsLonLatHeight.axes[2]
    ]
  };
  const result = createOgc3DTilesVolumeMapper({ regionCRS: degreeCrs })({
    region: [-Math.PI / 2, -Math.PI / 4, Math.PI / 2, Math.PI / 4, 0, 100]
  });
  assert.deepEqual(result.bounds.minimum, [-90, -45, 0]);
  assert.deepEqual(result.bounds.maximum, [90, 45, 100]);
});

test('OGC sphere and box fixtures reject malformed source tuples', () => {
  const mapVolume = createOgc3DTilesVolumeMapper({
    regionCRS: regionCrsLonLatHeight,
    mapCartesianVolume: () => ({ kind: 'sphere' })
  });
  assert.throws(() => mapVolume({ sphere: [0, 0, 0, -1] }),
    error => error.code === 'EARTH_3DTILES_INVALID_SPHERE');
  assert.throws(() => mapVolume({ box: [0, 0, 0] }),
    error => error.code === 'EARTH_3DTILES_INVALID_BOX');
  assert.throws(() => mapVolume(null), error => error.code === 'EARTH_3DTILES_INVALID_VOLUME');
});

test('OGC tile transform composition applies parent-world multiplied by child-local', () => {
  const parentWorld = [2, 0, 0, 0, 0, 3, 0, 0, 0, 0, 4, 0, 10, 20, 30, 1];
  const childLocal = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 3, 4, 5, 1];
  const world = composeOgc3DTilesTransforms(parentWorld, childLocal);
  assert.deepEqual(world, [2, 0, 0, 0, 0, 3, 0, 0, 0, 0, 4, 0, 16, 32, 50, 1]);
});

test('OGC transform composition rejects malformed matrices', () => {
  assert.throws(() => composeOgc3DTilesTransforms([], Array(16).fill(0)),
    error => error.code === 'EARTH_3DTILES_INVALID_TRANSFORM');
});

test('OGC content retrieval does not report success when cancelled during body reading', async () => {
  const controller = new AbortController();
  const adapter = createOgc3DTilesAdapter({
    mapBoundingVolume: () => mappedVolume,
    fetch: async () => ({
      ok: true,
      arrayBuffer: async () => {
        controller.abort();
        return new ArrayBuffer(1);
      },
      headers: { get: name => name === 'content-type' ? 'application/octet-stream' : null }
    })
  });
  const root = adapter.normalizeRoot({ root: tile({ content: { uri: 'tile.bin' } }) });
  await assert.rejects(adapter.getContent(root.id, root.contents[0].id, { signal: controller.signal }),
    error => error.code === 'EARTH_CANCELLED');
});

test('OGC tile normalization propagates composed world transforms through descendants', () => {
  const adapter = makeAdapter();
  const rootLocal = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 0, 0, 1];
  const childLocal = [2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 3, 0, 0, 1];
  const root = adapter.normalizeRoot({ root: tile({ transform: rootLocal }) });
  assert.deepEqual(root.worldTransform, rootLocal);
  root.worldTransform[12] = 999;
  const child = adapter.normalizeChild(tile({ transform: childLocal }), root.id, 0, root.refinement);
  assert.deepEqual(child.worldTransform, [2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 13, 0, 0, 1]);
  const grandchild = adapter.normalizeChild(tile(), child.id, 0, child.refinement);
  assert.deepEqual(grandchild.worldTransform, child.worldTransform);
});

test('OGC tile and content metadata entities and groups are preserved in neutral form', () => {
  const adapter = makeAdapter();
  const root = adapter.normalizeRoot({
    schema: { id: 'buildings', classes: { building: { properties: {} } } },
    metadata: { class: 'building', properties: { city: 'Ghent' } },
    groups: [{ class: 'building', properties: { category: 'residential' } }],
    root: tile({
      metadata: { class: 'building', properties: { height: 12.5 } },
      contents: [{
        uri: 'building.glb', group: 0,
        metadata: { class: 'building', properties: { source: 'survey' } }
      }]
    })
  });
  assert.deepEqual(root.metadata, { classId: 'building', properties: { height: 12.5 } });
  assert.equal(root.contents[0].group, 0);
  assert.deepEqual(root.contents[0].metadata, { classId: 'building', properties: { source: 'survey' } });
  assert.deepEqual(adapter.getMetadataContext().metadata, { classId: 'building', properties: { city: 'Ghent' } });
  assert.equal(adapter.getMetadataContext().groups[0].classId, 'building');
});

test('OGC metadata group references and malformed entities are rejected', () => {
  const adapter = makeAdapter();
  assert.throws(() => adapter.normalizeRoot({ groups: [], root: tile({ content: { uri: 'a.glb', group: 0 } }) }),
    error => error.code === 'EARTH_3DTILES_CONTENT_GROUP_OUT_OF_RANGE');
  assert.throws(() => adapter.normalizeRoot({ root: tile({ metadata: { properties: {} } }) }),
    error => error.code === 'EARTH_3DTILES_INVALID_METADATA_ENTITY');
});

test('OGC implicit tiling may begin at a child tile and enforces implicit-root restrictions', () => {
  const adapter = makeAdapter();
  const root = adapter.normalizeRoot({ root: tile({ children: [tile({
    refine: undefined,
    content: { uri: 'content/{level}/{x}/{y}.glb' },
    implicitTiling: {
      subdivisionScheme: 'QUADTREE', subtreeLevels: 2, availableLevels: 4,
      subtrees: { uri: 'subtrees/{level}/{x}/{y}.subtree' }
    }
  })] }) });
  const implicit = adapter.normalizeChild({
    ...tile({ refine: undefined, content: { uri: 'content/{level}/{x}/{y}.glb' } }),
    implicitTiling: {
      subdivisionScheme: 'QUADTREE', subtreeLevels: 2, availableLevels: 4,
      subtrees: { uri: 'subtrees/{level}/{x}/{y}.subtree' }
    }
  }, root.id, 0, root.refinement);
  assert.equal(implicit.implicitTiling.subdivisionScheme, 'quadtree');
  assert.throws(() => adapter.normalizeChild({
    ...tile({ refine: undefined, children: [] }),
    implicitTiling: {
      subdivisionScheme: 'QUADTREE', subtreeLevels: 2, availableLevels: 4,
      subtrees: { uri: 'subtrees/{level}/{x}/{y}.subtree' }
    }
  }, root.id, 1, root.refinement), error => error.code === 'EARTH_3DTILES_INVALID_IMPLICIT_ROOT');
});

test('viewer request volume evaluation delegates CRS-aware containment explicitly', () => {
  assert.equal(isOgcViewerRequestAllowed(undefined), true);
  const volume = { kind: 'sphere' };
  const camera = { crs: 'fixture:world', coordinates: [0, 0, 0] };
  assert.equal(isOgcViewerRequestAllowed(volume, camera, (point, candidate) => point.coordinates[0] === 0 && candidate === volume), true);
  assert.equal(isOgcViewerRequestAllowed(volume, camera, () => false), false);
  assert.throws(() => isOgcViewerRequestAllowed(volume),
    error => error.code === 'EARTH_3DTILES_VIEWER_REQUEST_CONTEXT_REQUIRED');
  assert.throws(() => isOgcViewerRequestAllowed(volume, camera, () => 'inside'),
    error => error.code === 'EARTH_3DTILES_INVALID_VIEWER_REQUEST_RESULT');
});
