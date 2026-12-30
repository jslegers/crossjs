import test from "node:test";
import assert from "node:assert/strict";
import { createIndexedDB } from "../../src/web/indexeddb.js";

test("createIndexedDB prefers the native host implementation", async () => {
  const indexedDB = { open() {} };
  const result = await createIndexedDB({ target: { indexedDB } });
  assert.equal(result.indexedDB, indexedDB);
  await result.close();
});
test("createIndexedDB requires an explicit path for its Node persistent backend", async () => {
  await assert.rejects(createIndexedDB({ target: {} }), /directory is required/);
});
