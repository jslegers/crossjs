'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeOgcFeatureIdentity,
  normalizeOgcFeatureReference
} = require('../../src/earth/adapters/ogc-3d-tiles-metadata.cjs');

test('feature identity is stable within a content and feature-ID-set namespace', () => {
  assert.deepEqual(normalizeOgcFeatureIdentity('tile-content-1', 'mesh-feature-ids', 42), {
    contentId: 'tile-content-1', featureIdSetId: 'mesh-feature-ids', featureId: 42
  });
  assert.deepEqual(normalizeOgcFeatureIdentity('tile-content-1', 'mesh-feature-ids', 'building-42'), {
    contentId: 'tile-content-1', featureIdSetId: 'mesh-feature-ids', featureId: 'building-42'
  });
});

test('feature references preserve associated metadata entities', () => {
  const reference = normalizeOgcFeatureReference('content-1', 'feature-set-0', 7, {
    class: 'building', properties: { height: 12.5 }
  });
  assert.deepEqual(reference, {
    identity: { contentId: 'content-1', featureIdSetId: 'feature-set-0', featureId: 7 },
    metadata: { classId: 'building', properties: { height: 12.5 } }
  });
});

test('feature identity rejects missing namespaces and unstable IDs', () => {
  assert.throws(() => normalizeOgcFeatureIdentity('', 'set', 1),
    error => error.code === 'EARTH_3DTILES_INVALID_FEATURE_IDENTITY');
  assert.throws(() => normalizeOgcFeatureIdentity('content', 'set', -1),
    error => error.code === 'EARTH_3DTILES_INVALID_FEATURE_IDENTITY');
  assert.throws(() => normalizeOgcFeatureIdentity('content', 'set', 1.5),
    error => error.code === 'EARTH_3DTILES_INVALID_FEATURE_IDENTITY');
  assert.throws(() => normalizeOgcFeatureReference('content', 'set', 1, { properties: {} }),
    error => error.code === 'EARTH_3DTILES_INVALID_FEATURE_METADATA');
});
