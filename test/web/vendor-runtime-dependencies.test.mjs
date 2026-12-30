import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
const supportsUndici = nodeMajor > 18 || (nodeMajor === 18 && nodeMinor >= 17);

test("the runtime peers are resolved from the local vendor tree", async () => {
  if (supportsUndici) {
    const undici = await import("../../vendor/node_modules/undici/index.js");
    assert.equal(typeof undici.fetch, "function");
  }

  const gpuModule = await import("../../vendor/node_modules/gpu.js/dist/gpu-browser.js");
  const GPU = gpuModule.GPU || gpuModule.default?.GPU || gpuModule.default;
  assert.equal(typeof GPU, "function");

  const indexedDB = await import("../../vendor/node_modules/indexeddb/indexeddb.js");
  assert.equal(typeof (indexedDB.create || indexedDB.default?.create), "function");

  const destructibleModule = await import("../../vendor/node_modules/destructible/destructible.js");
  assert.equal(typeof (destructibleModule.default || destructibleModule), "function");

  const dawnWrapper = await readFile(new URL("../../vendor/node_modules/webgpu/index.js", import.meta.url), "utf8");
  assert.match(dawnWrapper, /dawn\.node/);
});

test("production adapters contain no bare imports of the five former peers", async () => {
  const paths = [
    "../../src/web/http-adapters.js",
    "../../src/util/webgpu.cjs",
    "../../src/util/gpu.cjs",
    "../../src/web/indexeddb.js"
  ];
  const forbidden = [
    /import\s*\(\s*["']undici["']\s*\)/,
    /import\s*\(\s*["']webgpu["']\s*\)/,
    /import\s*\(\s*["']gpu\.js["']\s*\)/,
    /import\s*\(\s*["']indexeddb["']\s*\)/,
    /import\s*\(\s*["']destructible["']\s*\)/
  ];
  for (const path of paths) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    for (const pattern of forbidden) assert.doesNotMatch(source, pattern, path);
  }
});

test("the package no longer declares external runtime peers", async () => {
  const packageJSON = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
  for (const name of ["undici", "webgpu", "gpu.js", "indexeddb", "destructible"]) {
    assert.equal(packageJSON.peerDependencies?.[name], undefined, name);
  }
});
