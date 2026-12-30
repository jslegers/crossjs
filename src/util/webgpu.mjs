// GENERATED from src/util/webgpu.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Shared WebGPU capability and device helpers.
 * Platform-specific bindings are loaded lazily by adapters.
 * @publicApi
 * @module util.webgpu
 */
/**\n * Resolve a target's WebGPU provider.\n * @publicApi\n * @function getWebGPU\n * @param {object} [target]\n * @returns {GPU|null}\n */\nfunction getWebGPU(target = globalThis) {
  return target && target.navigator && target.navigator.gpu || null;
}
/**\n * Check whether a target exposes navigator.gpu.\n * @publicApi\n * @function webGPUAvailable\n * @param {object} [target]\n * @returns {boolean}\n */\nfunction webGPUAvailable(target = globalThis) {
  const gpu = getWebGPU(target);
  return !!gpu && typeof gpu.requestAdapter === 'function';
}
/**\n * Request a compatible GPU adapter.\n * @publicApi\n * @function requestGPUAdapter\n * @param {GPU|object} [gpuOrTarget]\n * @param {GPURequestAdapterOptions} [options]\n * @returns {Promise<GPUAdapter>}\n */\nasync function requestGPUAdapter(gpuOrTarget = globalThis, options = {}) {
  const gpu = gpuOrTarget && typeof gpuOrTarget.requestAdapter === 'function'
    ? gpuOrTarget : getWebGPU(gpuOrTarget);
  if (!gpu) throw new Error('WebGPU is unavailable');
  const adapter = await gpu.requestAdapter(options);
  if (!adapter) throw new Error('No compatible WebGPU adapter is available');
  return adapter;
}
/**\n * Request a device from a GPU adapter.\n * @publicApi\n * @function requestGPUDevice\n * @param {GPUAdapter} adapter\n * @param {GPUDeviceDescriptor} [descriptor]\n * @returns {Promise<GPUDevice>}\n */\nasync function requestGPUDevice(adapter, descriptor = {}) {
  if (!adapter || typeof adapter.requestDevice !== 'function') throw new TypeError('Expected a WebGPU adapter');
  return adapter.requestDevice(descriptor);
}
/**\n * Lazily load the optional Dawn Node binding.\n * @publicApi\n * @function loadDawn\n * @returns {Promise<object|null>}\n */\nasync function loadDawn() {
  try {
    const packageName = 'webgpu';\n    const module = await import(packageName);
    if (typeof module.create !== 'function') throw new TypeError('The webgpu package does not expose create()');
    return { module, create: module.create, globals: module.globals || {} };
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  }
}
/**\n * Install and return a Dawn-backed GPU provider on a target.\n * @publicApi\n * @function createDawnGPU\n * @param {object} [target]\n * @param {string[]} [options]\n * @returns {Promise<GPU|null>}\n */\nasync function createDawnGPU(target = globalThis, options = []) {
  const dawn = await loadDawn();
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
