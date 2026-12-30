import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

test("createIndexedDB passes the documented options object to the backend", async () => {
  const lifecycle = { destroy() {} };
  const factory = { open() {}, close() {} };
  const result = await createIndexedDB({
    target: {},
    directory: "/tmp/crossjs-indexeddb-test",
    backend: "node",
    destructible: lifecycle,
    importer: async name => {
      assert.equal(name, "indexeddb");
      return { default: { create(options) {
        assert.equal(options.directory, "/tmp/crossjs-indexeddb-test");
        assert.equal(options.destructible, lifecycle);
        return factory;
      } } };
    }
  });
  assert.equal(result.indexedDB, factory);
  await result.close();
});

test("createIndexedDB closes an internally owned backend lifecycle", async () => {
  let closed = false;
  const factory = { open() {}, async close() { closed = true; } };
  const result = await createIndexedDB({
    target: {},
    directory: "/tmp/crossjs-indexeddb-owned",
    backend: "node",
    importer: async name => {
      assert.equal(name, "indexeddb");
      return { default: { create(options) {
        assert.equal(options.directory, "/tmp/crossjs-indexeddb-owned");
        return factory;
      } } };
    }
  });
  await result.close();
  assert.equal(closed, true);
});

test("the vendored IndexedDB dependency graph loads without consumer-installed packages", async () => {
  const directory = await mkdtemp(join(tmpdir(), "crossjs-indexeddb-"));
  try {
    const result = await createIndexedDB({ target: {}, directory, backend: "node" });
    assert.equal(typeof result.indexedDB.open, "function");
    await result.close();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
