// GENERATED from src/util/webgpu.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Shared WebGPU capability and device helpers.
 * Platform-specific bindings are loaded lazily by adapters.
 * @publicApi
 * @module util.webgpu
 */
/**
 * Resolve a target's WebGPU provider.
 * @publicApi
 * @function getWebGPU
 * @param {object} [target]
 * @returns {GPU|null}
 */
function getWebGPU(target = globalThis) {
  return target && target.navigator && target.navigator.gpu || null;
}
/**
 * Check whether a target exposes navigator.gpu.
 * @publicApi
 * @function webGPUAvailable
 * @param {object} [target]
 * @returns {boolean}
 */
function webGPUAvailable(target = globalThis) {
  const gpu = getWebGPU(target);
  return !!gpu && typeof gpu.requestAdapter === 'function';
}
/**
 * Request a compatible GPU adapter.
 * @publicApi
 * @function requestGPUAdapter
 * @param {GPU|object} [gpuOrTarget]
 * @param {GPURequestAdapterOptions} [options]
 * @returns {Promise<GPUAdapter>}
 */
async function requestGPUAdapter(gpuOrTarget = globalThis, options = {}) {
  const gpu = gpuOrTarget && typeof gpuOrTarget.requestAdapter === 'function'
    ? gpuOrTarget : getWebGPU(gpuOrTarget);
  if (!gpu) throw new Error('WebGPU is unavailable');
  const adapter = await gpu.requestAdapter(options);
  if (!adapter) throw new Error('No compatible WebGPU adapter is available');
  return adapter;
}
/**
 * Request a device from a GPU adapter.
 * @publicApi
 * @function requestGPUDevice
 * @param {GPUAdapter} adapter
 * @param {GPUDeviceDescriptor} [descriptor]
 * @returns {Promise<GPUDevice>}
 */
async function requestGPUDevice(adapter, descriptor = {}) {
  if (!adapter || typeof adapter.requestDevice !== 'function') throw new TypeError('Expected a WebGPU adapter');
  return adapter.requestDevice(descriptor);
}
/**
 * Lazily load the optional Dawn Node binding.
 * @publicApi
 * @function loadDawn
 * @param {(specifier:string)=>Promise<any>} [importer]
 * @returns {Promise<object|null>}
 */
async function loadDawn(importer = specifier => import(specifier)) {
  try {
    const packageName = 'webgpu';
    const module = await importer(packageName);
    if (typeof module.create !== 'function') throw new TypeError('The webgpu package does not expose create()');
    return { module, create: module.create, globals: module.globals || {} };
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  }
}
/**
 * Install and return a Dawn-backed GPU provider on a target.
 * @publicApi
 * @function createDawnGPU
 * @param {object} [target]
 * @param {string[]} [options]
 * @param {(specifier:string)=>Promise<any>} [importer]
 * @returns {Promise<GPU|null>}
 */
async function createDawnGPU(target = globalThis, options = [], importer) {
  const dawn = await loadDawn(importer);
  if (!dawn) return null;
  for (const [name, value] of Object.entries(dawn.globals)) {
    if (!(name in target)) Object.defineProperty(target, name, { configurable: true, writable: true, value });
  }
  let navigator = target.navigator;
  if (!navigator) {
    navigator = {};
    Object.defineProperty(target, 'navigator', { configurable: true, writable: true, value: navigator });
  }
  if (!navigator.gpu) {
    const gpu = dawn.create(Array.isArray(options) ? options : []);
    try {
      navigator.gpu = gpu;
    } catch {
      const replacement = Object.create(navigator);
      Object.defineProperty(replacement, 'gpu', { configurable: true, enumerable: true, value: gpu });
      Object.defineProperty(target, 'navigator', { configurable: true, writable: true, value: replacement });
      navigator = replacement;
    }
  }
  return navigator.gpu;
}
module.exports = { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU };
})(module, module.exports);

export default module.exports;
export const { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU } = module.exports;
