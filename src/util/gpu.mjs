// GENERATED from src/util/gpu.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Optional GPU.js integration. GPU.js is loaded only when requested.
 * @publicApi
 * @module util.gpu
 */
/**\n * Lazily load the optional GPU.js package.\n * @publicApi\n * @function loadGPUJS\n * @returns {Promise<object|null>}\n */\nasync function loadGPUJS() {
  try {
    const packageName = 'gpu.js';\n    const module = await import(packageName);
    const GPU = module.GPU || module.default && (module.default.GPU || module.default);
    if (typeof GPU !== 'function') throw new TypeError('gpu.js does not expose a GPU constructor');
    return { module, GPU };
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  }
}
/**\n * Create a GPU.js instance.\n * @publicApi\n * @function createGPU\n * @param {object} [options]\n * @returns {Promise<GPU>}\n */\nasync function createGPU(options = {}) {
  const loaded = await loadGPUJS();
  if (!loaded) throw new Error('GPU.js is not installed. Install it with: npm install gpu.js');
  return new loaded.GPU(options);
}
module.exports = { loadGPUJS, createGPU };
})(module, module.exports);

export default module.exports;
export const { loadGPUJS, createGPU } = module.exports;
