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
 * @module util.webgpu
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
 * @module util.webgpu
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
 * @module util.webgpu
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
 * @module util.webgpu
 * @param {GPUAdapter} adapter
 * @param {GPUDeviceDescriptor} [descriptor]
 * @returns {Promise<GPUDevice>}
 */
async function requestGPUDevice(adapter, descriptor = {}) {
  if (!adapter || typeof adapter.requestDevice !== 'function') throw new TypeError('Expected a WebGPU adapter');
  return adapter.requestDevice(descriptor);
}

/**
 * Lazily load the vendored Dawn/WebGPU Node wrapper and its host-native binary.
 * @publicApi
 * @function loadDawn
 * @module util.webgpu
 * @param {(specifier:string)=>Promise<any>} [importer]
 * @returns {Promise<object|null>}
 */
async function loadDawn(importer = specifier => {
  if (specifier !== 'webgpu') throw new Error('Unsupported vendored WebGPU provider');
  return import('../../vendor/node_modules/webgpu/index.js');
}) {
  const candidates = ['webgpu'];
  for (const name of candidates) {
    try {
      const module = await importer(name);
      if (typeof module.create === 'function') {
        return { module, source: name, kind: 'dawn-node', create: module.create, globals: module.globals || {} };
      }
      if (typeof module.createGPU === 'function') {
        return { module, source: name, kind: 'webgpu-node', createGPU: module.createGPU, installGlobals: module.installGlobals };
      }
      const gpu = module.gpu || module.default && module.default.gpu;
      if (gpu) return { module, source: name, kind: 'gpu-export', gpu };
    } catch {
      // Optional peer not installed or native binding unavailable; try the next provider.
    }
  }
  return null;
}

function setNavigatorGPU(target, gpu) {
  let navigator = target.navigator;
  if (!navigator) {
    navigator = {};
    Object.defineProperty(target, 'navigator', { configurable: true, writable: true, value: navigator });
  }
  try {
    navigator.gpu = gpu;
  } catch {
    const replacement = Object.create(navigator);
    Object.defineProperty(replacement, 'gpu', { configurable: true, enumerable: true, value: gpu });
    Object.defineProperty(target, 'navigator', { configurable: true, writable: true, value: replacement });
    navigator = replacement;
  }
  return navigator.gpu;
}

/**
 * Install and return a Dawn-backed GPU provider on a target.
 * @publicApi
 * @function createDawnGPU
 * @module util.webgpu
 * @param {object} [target]
 * @param {string[]} [options]
 * @param {(specifier:string)=>Promise<any>} [importer]
 * @param {object} [loadedDawn]
 * @returns {Promise<GPU|null>}
 */
async function createDawnGPU(target = globalThis, options = [], importer, loadedDawn) {
  const dawn = loadedDawn || await loadDawn(importer);
  if (!dawn) return null;
  const existing = getWebGPU(target);
  if (existing) return existing;
  if (dawn.globals && typeof dawn.globals === 'object') {
    for (const [name, value] of Object.entries(dawn.globals)) {
      if (!(name in target)) Object.defineProperty(target, name, { configurable: true, writable: true, value });
    }
  }
  let gpu;
  if (dawn.kind === 'dawn-node' && typeof dawn.create === 'function') {
    gpu = dawn.create(Array.isArray(options) ? options : []);
  } else if (dawn.kind === 'webgpu-node' && typeof dawn.createGPU === 'function') {
    gpu = dawn.createGPU();
    if (typeof dawn.installGlobals === 'function') dawn.installGlobals({ gpu });
  } else if (dawn.kind === 'gpu-export') {
    gpu = dawn.gpu;
  }
  if (!gpu) return null;
  return setNavigatorGPU(target, gpu);
}

module.exports = { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU };
})(module, module.exports);

export default module.exports;
export const { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU } = module.exports;
