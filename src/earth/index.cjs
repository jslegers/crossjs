'use strict';

/**
 * CrossJS Earth — geospatial domain adapter (pure JS reference; optional WASM/WebGPU later).
 * Renamed product surface for the Photon-class port: public names use `earth`, not photon/luciad.
 * @publicApi
 * @module earth
 */

const VERSION = '0.0.0-earth.0';

/**
 * Runtime backend probe. CPU/JS is always available; WebGPU is optional.
 * @returns {{ version: string, name: 'earth', backends: string[], hasWebGPU: boolean, hasWASM: boolean }}
 */
function getCapabilities(options) {
  const globalRef = (options && options.global) || (typeof globalThis !== 'undefined' ? globalThis : undefined);
  const hasWebGPU = !!(globalRef && globalRef.navigator && globalRef.navigator.gpu);
  const hasWASM = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
  const backends = ['js'];
  if (hasWASM) backends.push('wasm');
  if (hasWebGPU) backends.push('webgpu');
  return Object.freeze({
    version: VERSION,
    name: 'earth',
    backends: Object.freeze(backends.slice()),
    hasWebGPU,
    hasWASM,
    note: 'Reference implementation is pure JavaScript. WASM/WebGPU providers are optional accelerators, not required.'
  });
}

/**
 * Preferred backend for paint/compute paths. Always falls back to js.
 * @param {'js'|'wasm'|'webgpu'|'auto'} [preference='auto']
 */
function resolveBackend(preference, options) {
  const caps = getCapabilities(options);
  const pref = preference == null ? 'auto' : String(preference);
  if (pref === 'js') return 'js';
  if (pref === 'webgpu') return caps.hasWebGPU ? 'webgpu' : 'js';
  if (pref === 'wasm') return caps.hasWASM ? 'wasm' : 'js';
  if (pref === 'auto') {
    if (caps.hasWebGPU) return 'webgpu';
    if (caps.hasWASM) return 'wasm';
    return 'js';
  }
  throw new TypeError('unsupported earth backend preference: ' + pref);
}

module.exports = {
  VERSION,
  getCapabilities,
  resolveBackend
};
