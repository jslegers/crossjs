'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const profilePath = path.join(__dirname, '../../conformance/earth/ecosystem-adapter-profiles.json');
const profiles = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

test('Earth adapter profiles cover the four declared ecosystems without claiming compatibility', () => {
  assert.equal(profiles.id, 'EARTH-ECOSYSTEM-ADAPTER-PROFILES-001');
  assert.equal(profiles.status, 'draft');
  assert.ok(Array.isArray(profiles.sharedMappings));
  assert.deepEqual(profiles.profiles.map(profile => profile.ecosystem).sort(),
    ['cesiumjs', 'luciad-fusion', 'luciad-lightspeed', 'luciad-ria']);
  for (const profile of profiles.profiles) {
    assert.equal(profile.compatibilityClaim, 'none');
    assert.equal(profile.profileStatus, 'draft');
    assert.ok(profile.mappings.length > 0);
    for (const mapping of profile.mappings) {
      assert.ok(['candidate', 'partial', 'verified', 'not-assessed', 'out-of-scope'].includes(mapping.readiness));
      assert.ok(mapping.evidence.every(item => item.evidenceStage === 'public-documentation'));
    }
  }
});

test('Luciad profiles enforce clean-room boundaries and Fusion remains data-delivery scoped', () => {
  for (const ecosystem of ['luciad-ria', 'luciad-lightspeed', 'luciad-fusion']) {
    const profile = profiles.profiles.find(item => item.ecosystem === ecosystem);
    assert.equal(profile.implementationPolicy, 'clean-room-public-api-only');
  }
  const fusion = profiles.profiles.find(item => item.ecosystem === 'luciad-fusion');
  for (const capability of ['camera-and-view', 'scene-and-layer-composition']) {
    assert.equal(fusion.mappings.find(item => item.capability === capability).readiness, 'out-of-scope');
  }
  const cesium = profiles.profiles.find(item => item.ecosystem === 'cesiumjs');
  assert.equal(cesium.implementationPolicy, 'license-permitted-reference');
});

test('Earth adapter profile types have a dedicated strict compiler entry point', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-adapter-profiles.cjs'), 'utf8');
  assert.match(script, /--strict/);
  assert.match(script, /ecosystem-adapter-profiles\.d\.ts/);
  assert.match(script, /ecosystem-adapter-profiles\.mts/);
});

test('the first shared OGC 3D Tiles mapping preserves semantics and records open gaps', () => {
  const mapping = profiles.sharedMappings.find(item => item.id === 'EARTH-SHARED-3DTILES-001');
  assert.ok(mapping);
  assert.equal(mapping.standardVersion, '1.1 (OGC 22-025r4)');
  assert.equal(mapping.compatibilityClaim, 'none');
  assert.ok(mapping.earthContracts.includes('ogc-3d-tiles-metadata-contracts'));
  assert.deepEqual(mapping.participatingEcosystems.sort(),
    ['cesiumjs', 'luciad-fusion', 'luciad-lightspeed', 'luciad-ria']);
  assert.equal(mapping.conformancePlan.length, 10);
  assert.ok(mapping.conformancePlan.every(item => item.status === 'planned'));
  for (const gap of ['3DTILES-GAP-001', '3DTILES-GAP-002', '3DTILES-GAP-003', '3DTILES-GAP-004', '3DTILES-GAP-005']) {
    assert.ok(mapping.knownGaps.some(item => item.id === gap), 'missing known gap ' + gap);
  }
  assert.ok(mapping.semantics.some(item => item.sourceConcept.includes('geometricError')));
  assert.ok(mapping.semantics.some(item => item.sourceConcept.includes('refinement')));
});

test('OGC 3D Tiles mappings resolve to concrete neutral scene-tile contracts', () => {
  const declaration = fs.readFileSync(path.join(__dirname, '../../conformance/earth/scene-terrain-contracts.d.ts'), 'utf8');
  for (const contract of ['EarthSceneTileDescriptor', 'EarthSceneTileContentDescriptor', 'EarthSceneTilePayload', 'EarthSceneTileSource', 'EarthSpatialVolume']) {
    assert.match(declaration, new RegExp('(?:interface|type) ' + contract + '\\b'));
  }
  assert.match(declaration, /geometricErrorUnit: 'metre'/);
  assert.match(declaration, /readonly refinement: 'add' \\| 'replace'/);
  assert.match(declaration, /readonly contents: readonly EarthSceneTileContentDescriptor\[\]/);
  assert.match(declaration, /getChildren\(tileId: EarthSceneTileId/);
  assert.match(declaration, /getContent\(tileId: EarthSceneTileId, contentId: EarthSceneTileContentId/);
});

test('OGC 3D Tiles adapter implementation has JSON/binary subtree traversal and metadata boundaries', () => {
  const root = path.join(__dirname, '../../src/earth/adapters');
  for (const file of ['ogc-3d-tiles-subtree.cjs', 'ogc-3d-tiles-implicit-source.cjs', 'ogc-3d-tiles-metadata.cjs']) {
    assert.ok(require('node:fs').existsSync(path.join(root, file)), 'missing adapter module ' + file);
  }
  const subtree = require('node:fs').readFileSync(path.join(root, 'ogc-3d-tiles-subtree.cjs'), 'utf8');
  assert.match(subtree, /getBigUint64\(8, true\)/);
  assert.match(subtree, /parseOgcSubtree/);
  const source = require('node:fs').readFileSync(path.join(root, 'ogc-3d-tiles-implicit-source.cjs'), 'utf8');
  assert.match(source, /getChildren/);
  assert.match(source, /childSubtreeAvailability/);
  const mapping = profiles.sharedMappings[0];
  assert.ok(mapping.semantics.some(item => item.sourceConcept === 'Viewer request volumes'));
  assert.ok(mapping.semantics.some(item => item.sourceConcept === 'Feature identity'));
  assert.ok(mapping.knownGaps.some(item => item.id === '3DTILES-GAP-004'));
});
