import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice,
  loadDawn, createDawnGPU
} from "../../src/util/webgpu.mjs";
import { loadGPUJS, createGPU } from "../../src/util/gpu.mjs";
const require = createRequire(import.meta.url);
const webgpuCjs = require("../../src/util/webgpu.cjs");
const gpuCjs = require("../../src/util/gpu.cjs");

test("GPU utility CommonJS and ESM exports remain in parity", () => {
  assert.deepEqual(Object.keys(webgpuCjs).sort(), ["getWebGPU", "webGPUAvailable", "requestGPUAdapter", "requestGPUDevice", "loadDawn", "createDawnGPU"].sort());
  assert.deepEqual(Object.keys(gpuCjs).sort(), ["loadGPUJS", "createGPU"].sort());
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
  const loaded = await loadGPUJS(async () => ({ GPU: FakeGPU }));
  assert.equal(loaded.GPU, FakeGPU);
  const instance = await createGPU({ mode: "cpu" }, async () => ({ GPU: FakeGPU }));
  assert.deepEqual(instance.options, { mode: "cpu" });

  const vendored = await loadDawn(async specifier => {
    assert.equal(specifier, "../../vendor/node_modules/webgpu/index.js");
    return { default: { create: () => gpu, globals: {} } };
  });
  assert.equal(vendored.kind, "dawn-node");
  assert.equal(vendored.source, "crossjs:vendor/webgpu");
  assert.equal(typeof vendored.create, "function");

  await assert.rejects(
    loadDawn(async () => ({ createGPU: () => gpu })),
    /Vendored Dawn wrapper does not expose create/
  );
});
