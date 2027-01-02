'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const earth = require('../../src/earth/index.cjs');

describe('earth scaffold (EARTH-000)', () => {
  it('exports version and freezes capability probe', () => {
    assert.equal(typeof earth.VERSION, 'string');
    assert.match(earth.VERSION, /earth/);
    const caps = earth.getCapabilities({ global: { navigator: {} } });
    assert.equal(caps.name, 'earth');
    const expectedBackends = ['js'];
    if (typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function') {
      expectedBackends.push('wasm');
    }
    assert.deepEqual(caps.backends, expectedBackends);
    assert.equal(caps.hasWebGPU, false);
    assert.equal(caps.hasWASM, expectedBackends.includes('wasm'));
    assert.equal(Object.isFrozen(caps), true);
    assert.equal(Object.isFrozen(caps.backends), true);
  });

  it('detects WebGPU when navigator.gpu is present', () => {
    const caps = earth.getCapabilities({ global: { navigator: { gpu: {} } } });
    assert.equal(caps.hasWebGPU, true);
    assert.ok(caps.backends.includes('webgpu'));
  });

  it('resolves backend preference with js fallback', () => {
    assert.equal(earth.resolveBackend('js', { global: {} }), 'js');
    assert.equal(earth.resolveBackend('webgpu', { global: { navigator: {} } }), 'js');
    assert.equal(earth.resolveBackend('webgpu', { global: { navigator: { gpu: {} } } }), 'webgpu');
  });
});
