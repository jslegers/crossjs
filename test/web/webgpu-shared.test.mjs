import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
import { webGpuSupport, resolveWebGpu, requestWebGpuDevice } from "../../src/web/webgpu.js";

test("WebGPU CommonJS and ESM entrypoints expose matching APIs", async () => {
  const cjs = await require("../../src/web/cjs/webgpu.cjs");
  const esm = await import("../../src/web/webgpu.js");
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
});

test("WebGPU web adapter prefers the host navigator.gpu implementation", async () => {
  const device = { label: "ready" };
  const adapter = { requestDevice: async descriptor => ({ ...device, descriptor }) };
  const gpu = { requestAdapter: async options => ({ ...adapter, options }) };
  const target = { navigator: { gpu } };
  const support = webGpuSupport(target);
  assert.equal(support.navigatorGpu, true);\n  assert.equal(support.dawnInternalized, false);\n  assert.equal(support.wgpuInternalized, false);\n  assert.equal(support.pureJsPolyfill, false);\n  assert.equal(support.native, true);
  const resolved = await resolveWebGpu(target, { adapterOptions: { powerPreference: "low-power" } });
  assert.equal(resolved.source, "native");
  assert.equal(resolved.gpu, gpu);
  assert.equal(resolved.adapter.options.powerPreference, "low-power");
  assert.deepEqual(await requestWebGpuDevice(resolved.adapter, { label: "test" }), { ...device, descriptor: { label: "test" } });
});

test("WebGPU web adapter reports unavailable host without attempting Dawn when disabled", async () => {
  const result = await resolveWebGpu({}, { tryDawn: false });
  assert.equal(result.adapter, null);
  assert.match(result.error, /WebGPU unavailable/);
});

test("WebGPU resolver reports adapters that cannot be created", async () => {
  const result = await resolveWebGpu({ navigator: { gpu: { requestAdapter: async () => null } } });
  assert.equal(result.adapter, null);
  assert.match(result.error, /requestAdapter returned null/);
});
