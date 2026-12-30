import test from "node:test";
import assert from "node:assert/strict";\nimport { createRequire } from "node:module";
import { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, createDawnGPU } from "../../src/util/webgpu.mjs";
import { loadGPUJS } from "../../src/util/gpu.mjs";\nconst require = createRequire(import.meta.url);\nconst webgpuCjs = require("../../src/util/webgpu.cjs");\nconst gpuCjs = require("../../src/util/gpu.cjs");

test("GPU utility CommonJS and ESM exports remain in parity", () => {\n  assert.deepEqual(Object.keys(webgpuCjs).sort(), ["getWebGPU", "webGPUAvailable", "requestGPUAdapter", "requestGPUDevice", "loadDawn", "createDawnGPU"].sort());\n  assert.deepEqual(Object.keys(gpuCjs).sort(), ["loadGPUJS", "createGPU"].sort());\n});\n\ntest("shared WebGPU helpers resolve native providers and request adapters/devices", async () => {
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
test("Dawn loading and GPU.js loading are lazy and report absent optional packages", async () => {
  assert.equal(await createDawnGPU({ navigator: {} }), null);
  const gpujs = await loadGPUJS();
  assert.ok(gpujs === null || typeof gpujs.GPU === "function");
});
