// GENERATED from src/util/webgpu.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
'use strict';
/**
 * Shared WebGPU capability and device helpers.
 * Platform-specific bindings are loaded lazily by adapters.
 * @publicApi
 * @module util.webgpu
 */
function getWebGPU(target = globalThis) {
  return target && target.navigator && target.navigator.gpu || null;
}
function webGPUAvailable(target = globalThis) {
  const gpu = getWebGPU(target);
  return !!gpu && typeof gpu.requestAdapter === 'function';
}
async function requestGPUAdapter(gpuOrTarget = globalThis, options = {}) {
  const gpu = gpuOrTarget && typeof gpuOrTarget.requestAdapter === 'function'
    ? gpuOrTarget : getWebGPU(gpuOrTarget);
  if (!gpu) throw new Error('WebGPU is unavailable');
  const adapter = await gpu.requestAdapter(options);
  if (!adapter) throw new Error('No compatible WebGPU adapter is available');
  return adapter;
}
async function requestGPUDevice(adapter, descriptor = {}) {
  if (!adapter || typeof adapter.requestDevice !== 'function') throw new TypeError('Expected a WebGPU adapter');
  return adapter.requestDevice(descriptor);
}
async function loadDawn() {
  try {
    const module = await import('webgpu');
    if (typeof module.create !== 'function') throw new TypeError('The webgpu package does not expose create()');
    return { module, create: module.create, globals: module.globals || {} };
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') return null;
    throw error;
  }
}
async function createDawnGPU(target = globalThis, options = []) {
  const dawn = await loadDawn();
  if (!dawn) return null;
  for (const [name, value] of Object.entries(dawn.globals)) {
    if (!(name in target)) Object.defineProperty(target, name, { configurable: true, writable: true, value });
  }
  if (!target.navigator) target.navigator = {};
  if (!target.navigator.gpu) target.navigator.gpu = dawn.create(Array.isArray(options) ? options : []);
  return target.navigator.gpu;
}
module.exports = { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU };
})(module, module.exports);

export default module.exports;
export const { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU } = module.exports;
