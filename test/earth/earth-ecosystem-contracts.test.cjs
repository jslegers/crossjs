'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Earth ecosystem contracts keep portable data capabilities separate from server operations', () => {
  const declaration = fs.readFileSync(path.join(__dirname, '../../conformance/earth/ecosystem-interoperability-contracts.d.ts'), 'utf8') + fs.readFileSync(path.join(__dirname, '../../conformance/earth/scene-terrain-contracts.d.ts'), 'utf8');
  for (const name of ['EarthFeatureSource', 'EarthRasterSource', 'EarthMapImageSource', 'EarthElevationSource', 'EarthTerrainSource', 'EarthTileSource', 'EarthSceneTileSource', 'EarthPointCloudSource', 'EarthDataCatalog', 'EarthServiceCatalog', 'EarthDataProvider']) {
    assert.match(declaration, new RegExp('interface ' + name + '\\b'));
  }
  assert.doesNotMatch(declaration, /deployServer|serverAdministration|jobOrchestration|userManagement/);
});

test('Earth ecosystem contracts have a dedicated strict compiler entry point', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-ecosystem-contracts.cjs'), 'utf8');
  assert.match(script, /--strict/);
  assert.match(script, /ecosystem-interoperability-contracts\.d\.ts/);
  assert.match(script, /ecosystem-interoperability-contracts\.mts/);
});
