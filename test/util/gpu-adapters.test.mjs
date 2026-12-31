import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice,
  loadDawn, createDawnGPU
} from "../../src/util/webgpu.mjs";
import { loadGPUJS, createGPU, getGPUCapabilities, resolveComputeBackend } from "../../src/util/gpu.mjs";
const require = createRequire(import.meta.url);
const webgpuCjs = require("../../src/util/webgpu.cjs");
const gpuCjs = require("../../src/util/gpu.cjs");

test("GPU utility CommonJS and ESM exports remain in parity", () => {
  assert.deepEqual(Object.keys(webgpuCjs).sort(), ["getWebGPU", "webGPUAvailable", "requestGPUAdapter", "requestGPUDevice", "loadDawn", "createDawnGPU"].sort());
  assert.deepEqual(Object.keys(gpuCjs).sort(), ["loadGPUJS", "createGPU", "createGPUMock", "gpuMock", "getGPUCapabilities", "resolveComputeBackend"].sort());
  assert.equal(typeof getGPUCapabilities, "function");
  assert.equal(typeof resolveComputeBackend, "function");
});

test("shared WebGPU helpers resolve native providers and request adapters/devices", async () => {
  const device = { label: "device" };
  const adapter = { requestDevice: async descriptor => ({ ...device, descriptor }) };
  const gpu = { requestAdapter: async options => ({ ...adapter, options }) };
  const target = { navigator: { gpu } };
  assert.equal(getWebGPU(target), gpu);
  assert.equal(webGPUAvailable(target), true);
  const resolved = await requestGPUAdapter(target, { powerPreference: "low-power" });
  assert.equal(resolved.options.powerPreference, "low-power");
  assert.deepEqual(await requestGPUDevice(resolved, { requiredFeatures: [] }), { ...device, descriptor: { requiredFeatures: [] } });
});

test("shared WebGPU helpers reject missing or invalid providers", async () => {
  assert.equal(webGPUAvailable({}), false);
  await assert.rejects(requestGPUAdapter({}), /WebGPU is unavailable/);
  await assert.rejects(requestGPUDevice(null), /WebGPU adapter/);
});

test("optional Dawn and GPU.js loaders are injectable and lazy", async () => {
  const missing = async () => {
    const error = new Error("not installed");
    error.code = "ERR_MODULE_NOT_FOUND";
    throw error;
  };
  assert.equal(await loadDawn(missing), null);
  assert.equal(await loadGPUJS(missing), null);

  const gpu = { requestAdapter: async () => null };
  const target = { navigator: {} };
  const dawn = await createDawnGPU(target, ["test-option"], async () => ({
    create: options => { assert.deepEqual(options, ["test-option"]); return gpu; },
    globals: {}
  }));
  assert.equal(dawn, gpu);
  assert.equal(target.navigator.gpu, gpu);

  class FakeGPU { constructor(options) { this.options = options; } }
  const loaded = await loadGPUJS(async specifier => { assert.equal(specifier, "crossjs:util/gpu"); return { GPU: FakeGPU }; });
  assert.equal(loaded.GPU, FakeGPU);
  const instance = await createGPU({ mode: "cpu" }, async () => ({ GPU: FakeGPU }));
  assert.deepEqual(instance.options, { mode: "cpu" });

  const vendored = await loadDawn(async specifier => {
    assert.equal(specifier, "../web/webgpu/node.mjs");
    return { default: { create: () => gpu, globals: {} } };
  });
  assert.equal(vendored.kind, "dawn-node");
  assert.equal(vendored.source, "crossjs:web/webgpu/node");
  assert.equal(typeof vendored.create, "function");

  await assert.rejects(
    loadDawn(async () => ({ createGPU: () => gpu })),
    /Vendored Dawn wrapper does not expose create/
  );
});


test("GPU.js is bundled and executes CPU kernels without an external package", async () => {
  const loaded = await loadGPUJS();
  assert.equal(typeof loaded.GPU, "function");
  const cjsLoaded = await gpuCjs.loadGPUJS();
  assert.equal(typeof cjsLoaded.GPU, "function");
  const gpu = await createGPU({ mode: "cpu" });
  try {
    const kernel = gpu.createKernel(function (values) {
      return values[this.thread.x] * 2;
    }, { output: [3] });
    assert.deepEqual(Array.from(kernel([1, 2, 3])), [2, 4, 6]);
    kernel.destroy();
  } finally {
    if (typeof gpu.destroy === "function") gpu.destroy();
  }
});

test("GPU mock exposes deterministic one-, two- and three-dimensional kernels", () => {
  const one = gpuCjs.createGPUMock(function (value) {
    return value[this.thread.x] + this.thread.x;
  }, { output: [3] });
  assert.deepEqual(Array.from(one([1, 2, 3])), [1, 3, 5]);

  const two = gpuCjs.gpuMock(function () {
    return this.thread.x + this.thread.y;
  }, { output: [2, 2] });
  assert.deepEqual(two().map(row => Array.from(row)), [[0, 1], [1, 2]]);

  const three = gpuCjs.createGPUMock(function () {
    return this.thread.x + this.thread.y + this.thread.z;
  }, { output: [2, 1, 2] });
  assert.deepEqual(three().map(plane => plane.map(row => Array.from(row))), [[[0, 1]], [[1, 2]]]);
});


test("WebGPU loader distinguishes missing modules from invalid and operational failures", async () => {
  const missing = Object.assign(new Error("not found"), { code: "MODULE_NOT_FOUND" });
  assert.equal(await loadDawn(async () => { throw missing; }), null);
  await assert.rejects(loadDawn(async () => { throw new Error("native loader failed"); }), /native loader failed/);
  await assert.rejects(loadDawn(async () => ({ default: {} })), /does not expose create/);
  assert.equal(getWebGPU(null), null);
  assert.equal(webGPUAvailable({ navigator: { gpu: {} } }), false);
  await assert.rejects(requestGPUAdapter({ requestAdapter: async () => null }), /No compatible WebGPU adapter/);
});

test("Dawn installation supports preloaded providers and legacy wrapper shapes", async () => {
  const existingGPU = { requestAdapter() {} };
  const existingTarget = { navigator: { gpu: existingGPU } };
  let created = false;
  assert.equal(await createDawnGPU(existingTarget, [], null, {
    kind: "dawn-node", create() { created = true; return {}; }, globals: { GPUBuffer: class {} }
  }), existingGPU);
  assert.equal(created, false);
  assert.equal("GPUBuffer" in existingTarget, false);

  const legacyGPU = { legacy: true };
  const legacyTarget = {};
  let installed = null;
  assert.equal(await createDawnGPU(legacyTarget, [], null, {
    kind: "webgpu-node",
    createGPU: () => legacyGPU,
    installGlobals(value) { installed = value; },
    globals: { GPUBuffer: class GPUBuffer {} }
  }), legacyGPU);
  assert.equal(legacyTarget.navigator.gpu, legacyGPU);
  assert.equal(installed.gpu, legacyGPU);
  assert.equal(typeof legacyTarget.GPUBuffer, "function");

  const exportedGPU = { exported: true };
  const exportTarget = {};
  assert.equal(await createDawnGPU(exportTarget, [], null, {
    kind: "gpu-export", gpu: exportedGPU, globals: null
  }), exportedGPU);
  assert.equal(exportTarget.navigator.gpu, exportedGPU);

  assert.equal(await createDawnGPU({}, [], null, { kind: "unknown", globals: {} }), null);
  assert.equal(await createDawnGPU({}, [], null, { kind: "dawn-node", create: () => null }), null);
});

test("Dawn installation replaces a navigator whose GPU accessor throws", async () => {
  const target = {};
  const navigator = {};
  Object.defineProperty(navigator, "gpu", {
    configurable: true,
    get() { throw new Error("restricted navigator"); }
  });
  Object.defineProperty(target, "navigator", {
    configurable: true, writable: true, value: navigator
  });
  const gpu = { installed: true };
  assert.equal(await createDawnGPU(target, [], null, {
    kind: "gpu-export", gpu, globals: {}
  }), gpu);
  assert.notEqual(target.navigator, navigator);
  assert.equal(target.navigator.gpu, gpu);
});
