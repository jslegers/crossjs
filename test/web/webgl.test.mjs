import test from "node:test";
import assert from "node:assert/strict";
import {
  webGLSupport, loadHeadlessGL, resolveWebGL, createWebGLContext,
  destroyWebGLContext, probeWebGL
} from "../../src/web/webgl.js";

test("webGLSupport reports hints without creating a canvas or context", () => {
  let created = 0;
  const target = {
    WebGL2RenderingContext: function WebGL2RenderingContext() {},
    document: { createElement() { created++; throw new Error("must not probe"); } }
  };
  assert.deepEqual(webGLSupport(target), {
    webgl2: true, webgl1: true, offscreenCanvas: false,
    domCanvas: true, node: false, headlessGL: false, contextProbeRequired: true
  });
  assert.equal(created, 0);
});

test("resolveWebGL prefers a native host canvas", async () => {
  const context = { getExtension() { return null; } };
  const canvas = {
    width: 0, height: 0,
    getContext(name) { return name === "webgl2" ? context : null; }
  };
  const result = await resolveWebGL({ canvas, version: 2, backend: "native" });
  assert.equal(result.context, context);
  assert.equal(result.canvas, canvas);
  assert.equal(result.source, "native");
  assert.equal(result.version, 2);
});

test("resolveWebGL can explicitly fall back from WebGL2 to WebGL1", async () => {
  const context = {};
  const names = [];
  const canvas = { getContext(name) { names.push(name); return name === "webgl" ? context : null; } };
  const result = await resolveWebGL({ canvas, version: 2, fallbackToWebGL1: true, backend: "native" });
  assert.equal(result.context, context);
  assert.deepEqual(names, ["webgl2", "webgl"]);
  assert.equal(result.version, 1);
});

test("loadHeadlessGL loads only when requested and normalizes a default export", async () => {
  let requested = null;
  const createGL = () => ({ canvas: null });
  const loaded = await loadHeadlessGL(async specifier => {
    requested = specifier;
    return { default: createGL };
  });
  assert.equal(requested, "gl");
  assert.equal(loaded.createGL, createGL);
});

test("resolveWebGL creates a Node headless context on demand", async () => {
  const context = { canvas: { width: 12, height: 8 } };
  let call;
  const result = await resolveWebGL({
    width: 12, height: 8, version: 2, backend: "headless",
    target: { process: { versions: { node: "26.0.0" } } },
    importer: async () => ({ default: (...args) => { call = args; return context; } })
  });
  assert.equal(result.context, context);
  assert.equal(result.source, "headless-gl");
  assert.deepEqual(call, [12, 8, {}, { contextType: "webgl2" }]);
});

test("native context creation does not load the optional Node package", async () => {
  let imported = false;
  const context = {};
  const canvas = { getContext: () => context };
  const result = await createWebGLContext(2, 2, {
    canvas,
    backend: "native",
    importer: async () => { imported = true; throw new Error("unexpected import"); }
  });
  assert.equal(result, context);
  assert.equal(imported, false);
});

test("destroyWebGLContext uses host destruction extensions", () => {
  let destroyed = false;
  assert.equal(destroyWebGLContext({
    getExtension(name) {
      return name === "STACKGL_destroy_context" ? { destroy() { destroyed = true; } } : null;
    }
  }), true);
  assert.equal(destroyed, true);
  assert.equal(destroyWebGLContext(null), false);
});

test("probeWebGL reports unavailable backends without throwing", async () => {
  const result = await probeWebGL({
    target: {},
    backend: "native"
  });
  assert.equal(result.available, false);
  assert.match(result.error, /WebGL is unavailable/);
});

test("resolveWebGL validates dimensions, versions and backend names", async () => {
  await assert.rejects(resolveWebGL({ width: 0 }), /positive safe integers/);
  await assert.rejects(resolveWebGL({ version: 3 }), /version must be 1 or 2/);
  await assert.rejects(resolveWebGL({ backend: "invalid" }), /Unknown WebGL backend/);
});
