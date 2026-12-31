import test from "node:test";
import assert from "node:assert/strict";
import { createHeaders, installHeaders } from "../../src/web/headers.js";
import { createBlob, createFile, createFileReader, installBlob } from "../../src/web/blob.js";
import { createFormData, installFormData } from "../../src/web/formdata.js";
import { createCacheAdapter, openCache } from "../../src/web/cache.js";
import {
  readStreamToUint8Array, readableStreamFrom, concatReadableStreams,
  createIdentityTransform, streamsSupport, ensureStreams
} from "../../src/web/streams.js";

test("CrossJS Headers normalizes names and values and preserves native constructors", () => {
  const headers = createHeaders([["X-Test", " one "], ["x-test", "two"]]);
  assert.equal(headers.get("X-TEST"), "one, two");
  assert.equal(headers.has("x-test"), true);
  headers.set("Content-Type", " text/plain ");
  assert.equal(headers.get("content-type"), "text/plain");
  assert.deepEqual(headers.getSetCookie(), []);
  headers.append("set-cookie", "a=1");
  assert.deepEqual(headers.getSetCookie(), ["a=1"]);
  const seen = [];
  headers.forEach((value, name) => seen.push([name, value]));
  assert.ok(seen.some(([name]) => name === "content-type"));
  assert.throws(() => createHeaders({ "bad name": "x" }), TypeError);
  assert.throws(() => createHeaders({ "x-test": "bad\nvalue" }), TypeError);

  class NativeHeaders {}
  const target = { Headers: NativeHeaders };
  assert.deepEqual(installHeaders(target).installed, []);
  assert.equal(target.Headers, NativeHeaders);
  const empty = {};
  assert.deepEqual(installHeaders(empty).installed, ["Headers"]);
  assert.equal(typeof new empty.Headers().get, "function");
});

test("CrossJS Blob, File and FileReader reuse shared byte utilities", async () => {
  const blob = createBlob(["hello ", new Uint8Array([119, 111, 114, 108, 100])], { type: "text/plain" });
  assert.equal(blob.size, 11);
  assert.equal(await blob.text(), "hello world");
  assert.equal(await blob.slice(6).text(), "world");
  const file = createFile(["data"], "sample.txt", { type: "text/plain", lastModified: 123 });
  assert.equal(file.name, "sample.txt");
  assert.equal(file.lastModified, 123);

  const reader = createFileReader();
  const loaded = new Promise(resolve => { reader.onload = resolve; });
  reader.readAsText(blob);
  await loaded;
  assert.equal(reader.result, "hello world");
  assert.equal(reader.readyState, 2);

  class NativeBlob {}
  const target = { Blob: NativeBlob, File: NativeBlob, FileReader: NativeBlob };
  assert.deepEqual(installBlob(target).installed, []);
  const empty = {};
  assert.deepEqual(installBlob(empty).installed, ["Blob", "File", "FileReader"]);
});

test("CrossJS FormData maintains ordered entries and serializes multipart bodies", async () => {
  const form = createFormData();
  form.append("tag", "one");
  form.append("tag", "two");
  form.set("tag", "updated");
  form.append("file", createFile(["payload"], "note.txt", { type: "text/plain" }));
  assert.deepEqual(form.getAll("tag"), ["updated"]);
  assert.equal(form.get("missing"), null);
  assert.equal(form.has("file"), true);
  assert.deepEqual([...form.keys()], ["tag", "file"]);
  assert.equal([...form.entries()].length, 2);
  let count = 0;
  form.forEach(() => count++);
  assert.equal(count, 2);
  const body = await form.toBlob("----crossjs-test");
  const text = await body.text();
  assert.match(text, /name="tag"/);
  assert.match(text, /filename="note.txt"/);
  assert.match(text, /payload/);
  form.delete("tag");
  assert.equal(form.has("tag"), false);

  class NativeFormData {}
  assert.deepEqual(installFormData({ FormData: NativeFormData }).installed, []);
  assert.deepEqual(installFormData({}).installed, ["FormData"]);
});

test("Cache adapter delegates operations and validates Cache Storage", async () => {
  const calls = [];
  const cache = {
    async match(request) { calls.push(["match", request]); return "hit"; },
    async put(request, response) { calls.push(["put", request, response]); },
    async delete(request) { calls.push(["delete", request]); return true; },
    async keys() { return ["one"]; }
  };
  const adapter = createCacheAdapter(cache);
  assert.equal(await adapter.match("/a"), "hit");
  await adapter.put("/a", "response");
  assert.equal(await adapter.delete("/a"), true);
  assert.deepEqual(await adapter.keys(), ["one"]);
  assert.equal(calls.length, 3);
  assert.throws(() => createCacheAdapter(null), TypeError);
  await assert.rejects(openCache({}, "cache"), /unavailable/);
  assert.equal(await (await openCache({ open: async () => cache }, "named")).match("/b"), "hit");
});

test("stream utilities collect, adapt, concatenate and transform native streams", async () => {
  const first = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array([1, 2])); controller.close(); }
  });
  const second = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array([3])); controller.close(); }
  });
  assert.deepEqual([...await readStreamToUint8Array(first)], [1, 2]);
  const combined = concatReadableStreams(second);
  assert.deepEqual([...await readStreamToUint8Array(combined)], [3]);

  const from = readableStreamFrom([4, 5]);
  const reader = from.getReader();
  assert.deepEqual(await reader.read(), { value: 4, done: false });
  assert.deepEqual(await reader.read(), { value: 5, done: false });
  assert.equal((await reader.read()).done, true);

  const transform = createIdentityTransform();
  const writer = transform.writable.getWriter();
  const output = readStreamToUint8Array(transform.readable);
  await writer.write(new Uint8Array([6, 7]));
  await writer.close();
  assert.deepEqual([...await output], [6, 7]);

  assert.deepEqual(streamsSupport().readable, true);
  assert.equal(ensureStreams().readable, true);
  await assert.rejects(readStreamToUint8Array({}), TypeError);
  assert.throws(() => ensureStreams({}), /Complete Web Streams/);
});
