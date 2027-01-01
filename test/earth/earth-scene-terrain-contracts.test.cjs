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
  assert.doesNotMatch(declaration, /HTMLCanvasElement|HTMLElement|WebGLRenderingContext|GPUDevice|window\\./);
});

test('Earth scene and terrain contracts have a dedicated strict compiler entry point', () => {
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-earth-scene-terrain-contracts.cjs'), 'utf8');
  assert.match(script, /--strict/);
  assert.match(script, /scene-terrain-contracts\.d\.ts/);
  assert.match(script, /scene-terrain-contracts\.mts/);
});
