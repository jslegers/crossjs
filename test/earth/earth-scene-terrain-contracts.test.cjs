'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Earth scene and terrain contracts remain host-neutral', () => {
  const declaration = fs.readFileSync(path.join(__dirname, '../../conformance/earth/scene-terrain-contracts.d.ts'), 'utf8');
  for (const name of ['EarthViewState', 'EarthViewTransform', 'EarthSceneModel', 'EarthTerrainSource', 'EarthTerrainTile']) {
    assert.match(declaration, new RegExp('interface ' + name + '\\b'));
  }
  assert.doesNotMatch(declaration, /HTMLCanvasElement|HTMLElement|WebGLRenderingContext|GPUDevice|window\./);
});

test('Earth scene and terrain contracts have a dedicated strict compiler entry point', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-scene-terrain-contracts.cjs'), 'utf8');
  assert.match(script, /--strict/);
  assert.match(script, /scene-terrain-contracts\.d\.ts/);
  assert.match(script, /scene-terrain-contracts\.mts/);
});

test('Earth scene tiles preserve hierarchy, content identity, units and explicit spatial volumes', () => {
  const declaration = fs.readFileSync(path.join(__dirname, '../../conformance/earth/scene-terrain-contracts.d.ts'), 'utf8');
  for (const name of ['EarthSceneTileDescriptor', 'EarthSceneTileContentDescriptor', 'EarthSceneTilePayload', 'EarthSceneTileSource', 'EarthSpatialVolume']) {
    assert.match(declaration, new RegExp('(?:interface|type) ' + name + '\\b'));
  }
  assert.match(declaration, /geometricErrorUnit: 'metre'/);
  assert.match(declaration, /readonly refinement: 'add' \\| 'replace'/);
  assert.match(declaration, /readonly contents: readonly EarthSceneTileContentDescriptor\[\]/);
  assert.match(declaration, /getChildren\(tileId: EarthSceneTileId/);
  assert.match(declaration, /getContent\(tileId: EarthSceneTileId, contentId: EarthSceneTileContentId/);
  assert.match(declaration, /kind: 'sphere'/);
  assert.match(declaration, /kind: 'oriented-box'/);
});

test('Earth tile transform and implicit tiling extensions are separate strict contract inputs', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-scene-terrain-contracts.cjs'), 'utf8');
  assert.match(script, /scene-tile-transform-contracts\.d\.ts/);
  assert.match(script, /implicit-tiling-contracts\.d\.ts/);
  const transforms = fs.readFileSync(path.join(__dirname, '../../conformance/earth/scene-tile-transform-contracts.d.ts'), 'utf8');
  assert.match(transforms, /layout: 'column-major'/);
  assert.match(transforms, /relativeTo: 'tileset' \| 'parent'/);
  const implicit = fs.readFileSync(path.join(__dirname, '../../conformance/earth/implicit-tiling-contracts.d.ts'), 'utf8');
  assert.match(implicit, /subdivisionScheme: 'quadtree'/);
  assert.match(implicit, /subdivisionScheme: 'octree'/);
  assert.match(implicit, /tileAvailability/);
  assert.match(implicit, /childSubtreeAvailability/);
});

test('Earth scene tile contracts include world transforms and viewer request volumes', () => {
  const declaration = fs.readFileSync(path.join(__dirname, '../../conformance/earth/scene-terrain-contracts.d.ts'), 'utf8');
  assert.match(declaration, /readonly worldTransform: EarthSceneTileMatrix4/);
  assert.match(declaration, /readonly viewerRequestVolume\?: EarthSpatialVolume/);
  assert.match(declaration, /interface EarthMetadataEntity/);
  assert.match(declaration, /interface EarthFeatureIdentity/);
});

test('Earth implicit source contract exposes availability-driven child traversal', () => {
  const declaration = fs.readFileSync(path.join(__dirname, '../../conformance/earth/implicit-tiling-contracts.d.ts'), 'utf8');
  assert.match(declaration, /getChildren\(address: EarthImplicitTileAddress/);
  assert.match(declaration, /propertyTables\?: readonly unknown\[\]/);
  assert.match(declaration, /contentMetadata\?: readonly \(number \| null\)\[\]/);
});

test('Earth metadata and feature identity contracts have strict TypeScript fixtures', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-scene-terrain-contracts.cjs'), 'utf8');
  assert.match(script, /ogc-3d-tiles-metadata-contracts\.d\.ts/);
  assert.match(script, /ogc-3d-tiles-metadata-contracts\.mts/);
  const metadata = fs.readFileSync(path.join(__dirname, '../../conformance/earth/ogc-3d-tiles-metadata-contracts.d.ts'), 'utf8');
  assert.match(metadata, /interface EarthFeatureIdSetDescriptor/);
  assert.match(metadata, /interface EarthFeatureIdentityResolver/);
});
