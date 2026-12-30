import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createIndexedDB } from "../../src/web/indexeddb.js";
const require = createRequire(import.meta.url);

test("IndexedDB CommonJS and ESM entrypoints expose matching APIs", async () => {
  const cjs = await require("../../src/web/cjs/indexeddb.cjs");
  const esm = await import("../../src/web/indexeddb.js");
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
});

test("createIndexedDB prefers the native host implementation", async () => {
  const indexedDB = { open() {} };
  const result = await createIndexedDB({ target: { indexedDB } });
  assert.equal(result.indexedDB, indexedDB);
  await result.close();
});
test("createIndexedDB requires an explicit path for its Node persistent backend", async () => {
  await assert.rejects(createIndexedDB({ target: {} }), /directory is required/);
});

test("createIndexedDB adapts the persistent Node factory and respects lifecycle ownership", async () => {
  const calls = [];
  const factory = { open() {} };
  const lifecycle = { destroy() { calls.push("destroy"); } };
  const result = await createIndexedDB({
    target: { indexedDB: { open() {} } },
    directory: "/tmp/crossjs-indexeddb-test",
    backend: "node",
    destructible: lifecycle,
    importer: async name => {
      assert.equal(name, "./indexeddb/indexeddb.js");
      return { default: { create(options) {
        assert.equal(options.destructible, lifecycle);
        assert.equal(options.directory, "/tmp/crossjs-indexeddb-test");
        return factory;
      } } };
    }
  });
  assert.equal(result.indexedDB, factory);
  await result.close();
  assert.deepEqual(calls, []);
});

test("createIndexedDB closes a lifecycle it creates itself", async () => {
  let destroyed = false;
  class Destructible { destroy() { destroyed = true; } }
  const factory = { open() {} };
  const result = await createIndexedDB({
    target: {},
    directory: "/tmp/crossjs-indexeddb-owned",
    importer: async name => name === "./indexeddb/indexeddb.js"
      ? { default: { create() { return factory; } } }
      : (name === "../util/destructible.mjs" ? { default: Destructible } : null)
  });
  assert.equal(result.indexedDB, factory);
  await result.close();
  assert.equal(destroyed, true);
});

test("the relocated IndexedDB implementation loads from the web source tree", async () => {
  const bundled = await import("../../src/web/indexeddb/indexeddb.js");
  const factory = bundled.default || bundled;
  assert.equal(typeof factory.create, "function");
});
