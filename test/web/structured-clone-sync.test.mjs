import test from "node:test";
import assert from "node:assert/strict";
import {
  structuredClonePolyfill,
  structuredCloneSync,
  installStructuredClone
} from "../../modules/web/src/structured-clone.js";

const fallback = {};

test("synchronous fallback preserves Date, Map, Set and undefined", () => {
  const input = {
    date: new Date("2024-02-03T04:05:06.000Z"),
    map: new Map([["key", { value: 1 }]]),
    set: new Set([1, 2]),
    missing: undefined
  };
  const output = structuredCloneSync(input, fallback);
  assert.notEqual(output, input);
  assert.ok(output.date instanceof Date);
  assert.equal(output.date.toISOString(), input.date.toISOString());
  assert.ok(output.map instanceof Map);
  assert.deepEqual(output.map.get("key"), { value: 1 });
  assert.ok(output.set instanceof Set);
  assert.deepEqual([...output.set], [1, 2]);
  assert.ok(Object.hasOwn(output, "missing"));
  assert.equal(output.missing, undefined);
});

test("synchronous fallback preserves cycles and repeated references", () => {
  const shared = { answer: 42 };
  const input = { first: shared, second: shared };
  input.self = input;
  const output = structuredCloneSync(input, fallback);
  assert.notEqual(output, input);
  assert.equal(output.self, output);
  assert.equal(output.first, output.second);
  assert.notEqual(output.first, shared);
});

test("synchronous fallback clones buffers, views and regular expressions", () => {
  const buffer = new ArrayBuffer(8);
  new Uint8Array(buffer).set([1, 2, 3, 4]);
  const input = {
    buffer,
    view: new Uint16Array(buffer, 2, 2),
    regexp: Object.assign(/crossjs/gi, { lastIndex: 3 })
  };
  const output = structuredCloneSync(input, fallback);
  assert.notEqual(output.buffer, buffer);
  assert.deepEqual([...new Uint8Array(output.buffer).slice(0, 4)], [1, 2, 3, 4]);
  assert.equal(output.view.buffer, output.buffer);
  assert.equal(output.regexp.source, "crossjs");
  assert.equal(output.regexp.flags, "gi");
  assert.equal(output.regexp.lastIndex, 3);
});

test("synchronous fallback preserves arrays, bigint and null-prototype objects", () => {
  const input = Object.assign(Object.create(null), {
    values: [1, , undefined, 4],
    amount: 12345678901234567890n
  });
  const output = structuredCloneSync(input, fallback);
  assert.equal(Object.getPrototypeOf(output), null);
  assert.equal(output.values.length, 4);
  assert.equal(1 in output.values, false);
  assert.equal(2 in output.values, true);
  assert.equal(output.values[2], undefined);
  assert.equal(output.amount, input.amount);
});

test("synchronous fallback rejects functions and symbols with DataCloneError", () => {
  assert.throws(() => structuredCloneSync({ fn() {} }, fallback), { name: "DataCloneError" });
  assert.throws(() => structuredCloneSync(Symbol("no"), fallback), { name: "DataCloneError" });
});

test("polyfill uses native implementation when present", () => {
  const native = value => ({ native: value });
  assert.deepEqual(structuredClonePolyfill({ value: 1 }, undefined, { structuredClone: native }), {
    native: { value: 1 }
  });
});

test("installed fallback preserves structured-clone values", () => {
  const target = {};
  assert.deepEqual(installStructuredClone(target), { installed: ["structuredClone"] });
  const date = new Date("2020-01-01T00:00:00.000Z");
  const clone = target.structuredClone({ date });
  assert.ok(clone.date instanceof Date);
  assert.equal(clone.date.getTime(), date.getTime());
});
