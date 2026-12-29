import test from "node:test";
import assert from "node:assert/strict";
import {
  createMemoryStorage, createStorageAdapter, matches, closest,
  requestToPromise, transactionToPromise, createCacheAdapter
} from "../../modules/web/src/browser-apis.js";

test("memory storage follows Web Storage string semantics", async () => {
  const raw = createMemoryStorage();
  const store = createStorageAdapter(raw);
  await store.set("n", 42);
  assert.equal(await store.get("n"), "42");
  assert.deepEqual(await store.keys(), ["n"]);
  await store.remove("n");
  assert.equal(await store.get("n"), null);
});

test("selector helpers use standard matching and ancestor traversal", () => {
  const parent = { nodeType: 1, matches: s => s === ".parent", parentElement: null };
  const child = { nodeType: 1, matches: s => s === ".child", parentElement: parent };
  assert.equal(matches(child, ".child"), true);
  assert.equal(closest(child, ".parent"), parent);
  assert.equal(closest(child, ".missing"), null);
});

test("requestToPromise resolves successful IDB-style requests", async () => {
  const request = {};
  const promise = requestToPromise(request);
  request.result = "ok";
  request.onsuccess();
  assert.equal(await promise, "ok");
});

test("transactionToPromise resolves on completion", async () => {
  const tx = {};
  const promise = transactionToPromise(tx);
  tx.oncomplete();
  await promise;
});

test("cache adapter delegates supported methods", async () => {
  const cache = {
    match: async key => key,
    put: async () => true,
    delete: async () => true,
    keys: async () => ["a"]
  };
  const adapter = createCacheAdapter(cache);
  assert.equal(await adapter.match("x"), "x");
  assert.deepEqual(await adapter.keys(), ["a"]);
});
