import test from "node:test";
import assert from "node:assert/strict";
import { getGPUCapabilities, resolveComputeBackend } from "../../src/util/gpu.mjs";

test("GPU capability detection is metadata-only", () => {
  let requested = 0;
  const target = {
    WebGL2RenderingContext: function WebGL2RenderingContext() {},
    navigator: { gpu: { requestAdapter() { requested++; } } },
    WebAssembly: { instantiate() {} }
  };
  const capabilities = getGPUCapabilities(target);
  assert.equal(capabilities.webgpu, true);
  assert.equal(capabilities.webgl2, true);
  assert.equal(capabilities.webgl, true);
  assert.equal(capabilities.webassembly, true);
  assert.equal(requested, 0);
});

test("compute backend resolution prefers WebGPU when an adapter is available", async () => {
  const adapter = { requestDevice: async () => ({}) };
  const target = { navigator: { gpu: { requestAdapter: async () => adapter } } };
  const result = await resolveComputeBackend({ target, preference: ["webgpu", "cpu"], tryDawn: false });
  assert.equal(result.backend, "webgpu");
  assert.equal(result.adapter, adapter);
});

test("compute backend resolution can select a native WebGL context", async () => {
  const context = {};
  const target = {
    document: {
      createElement() { return { getContext: name => name === "webgl2" ? context : null }; }
    }
  };
  const result = await resolveComputeBackend({ target, preference: ["webgl", "cpu"] });
  assert.equal(result.backend, "webgl");
  assert.equal(result.context, context);
  assert.equal(result.source, "native");
  assert.equal(typeof result.release, "function");
});

test("WebAssembly is selected only when a module is supplied", async () => {
  const instance = { exports: { run() { return 42; } } };
  const target = {
    WebAssembly: {
      async instantiate(module, imports) {
        assert.equal(module, "wasm-module");
        assert.deepEqual(imports, {});
        return { module: "compiled", instance };
      }
    }
  };
  const result = await resolveComputeBackend({
    target, preference: ["wasm", "cpu"], wasmModule: "wasm-module"
  });
  assert.equal(result.backend, "wasm");
  assert.equal(result.exports.run(), 42);
});

test("CPU remains the safe fallback when acceleration is unavailable", async () => {
  const result = await resolveComputeBackend({ target: {}, preference: ["webgpu", "webgl", "wasm", "cpu"], tryDawn: false });
  assert.equal(result.backend, "cpu");
});
