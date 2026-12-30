// GENERATED from src/util/gpu.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Vendored GPU.js integration. The local UMD runtime is loaded only when requested.
 * @publicApi
 * @module util.gpu
 */
/**
 * Lazily load the vendored GPU.js runtime.
 * @publicApi
 * @function loadGPUJS
 * @module util.gpu
 * @param {(specifier:string)=>Promise<any>} [importer]
 * @returns {Promise<object|null>}
 */
async function loadGPUJS(importer = specifier => {
  if (specifier !== 'gpu.js') throw new Error('Unsupported vendored GPU.js provider');
  return import('../../vendor/node_modules/gpu.js/dist/gpu-browser.js');
}) {
  try {
    const packageName = 'gpu.js';
    const module = await importer(packageName);
    const GPU = module.GPU || module.default && (module.default.GPU || module.default);
    if (typeof GPU !== 'function') throw new TypeError('gpu.js does not expose a GPU constructor');
    return { module, GPU };
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  }
}
/**
 * Create a GPU.js instance.
 * @publicApi
 * @function createGPU
 * @module util.gpu
 * @param {object} [options]
 * @param {(specifier:string)=>Promise<any>} [importer]
 * @returns {Promise<GPU>}
 */
async function createGPU(options = {}, importer) {
  const loaded = await loadGPUJS(importer);
  if (!loaded) throw new Error('Vendored GPU.js runtime is unavailable');
  return new loaded.GPU(options);
}
module.exports = { loadGPUJS, createGPU };
})(module, module.exports);

export default module.exports;
export const { loadGPUJS, createGPU } = module.exports;
