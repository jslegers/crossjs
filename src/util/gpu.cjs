'use strict';

/**
 * CrossJS GPU.js and deterministic CPU mock integration.
 * The upstream GPU.js browser bundle is vendored in this component; no runtime
 * package resolution or network access is required.
 * @publicApi
 * @module util.gpu
 */
const bundledGPU = require('./gpu/vendor.cjs');
const { gpuMock } = require('./gpu/mock.cjs');

/**
 * Lazily resolve the bundled GPU.js constructor.
 * @publicApi
 * @function loadGPUJS
 * @module util.gpu
 * @param {(specifier:string)=>Promise<any>} [importer] Optional test/custom loader.
 * @returns {Promise<object|null>}
 */
async function loadGPUJS(importer) {
  try {
    const module = typeof importer === 'function'
      ? await importer('crossjs:util/gpu')
      : bundledGPU;
    const GPU = typeof module === 'function'
      ? module
      : module && (module.GPU || module.default && (module.default.GPU || module.default));
    if (typeof GPU !== 'function') throw new TypeError('CrossJS GPU.js bundle does not expose a GPU constructor');
    return { module, GPU };
  } catch (error) {
    if (error && (error.code === 'ERR_MODULE_NOT_FOUND' || error.code === 'MODULE_NOT_FOUND')) return null;
    throw error;
  }
}

/**
 * Create a GPU.js instance using CrossJS's bundled implementation.
 * @publicApi
 * @function createGPU
 * @module util.gpu
 * @param {object} [options]
 * @param {(specifier:string)=>Promise<any>} [importer] Optional test/custom loader.
 * @returns {Promise<GPU>}
 */
async function createGPU(options = {}, importer) {
  const loaded = await loadGPUJS(importer);
  if (!loaded) throw new Error('The CrossJS GPU.js runtime could not be loaded');
  return new loaded.GPU(options);
}

/**
 * Create a deterministic CPU-backed GPU.js-compatible mock kernel.
 * @publicApi
 * @function createGPUMock
 * @module util.gpu
 * @param {Function} fn Kernel function.
 * @param {object} [settings] gpu-mock.js kernel settings.
 * @returns {Function} Mock kernel with GPU.js-compatible helper methods.
 */
function createGPUMock(fn, settings = {}) {
  if (typeof fn !== 'function') throw new TypeError('Expected a GPU mock kernel function');
  return gpuMock(fn, settings);
}

module.exports = { loadGPUJS, createGPU, createGPUMock, gpuMock };
