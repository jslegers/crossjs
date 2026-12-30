import test from "node:test";
import assert from "node:assert/strict";
import { concatUint8Arrays, toUint8Array, encodeBase64, decodeBase64 } from "../../src/util/bytes.mjs";
import { btoaPolyfill, atobPolyfill } from '../../src/web/base64.js';

test("byte conversion preserves the exact view window", () => {
  const backing = new Uint8Array([0, 1, 2, 3, 4]);
  const view = backing.subarray(1, 4);
  const converted = toUint8Array(view);
  assert.deepEqual([...converted], [1, 2, 3]);
  assert.equal(converted.buffer, backing.buffer);
  assert.deepEqual([...toUint8Array(new Uint16Array([0x0102]))], [...new Uint8Array(new Uint16Array([0x0102]).buffer)]);
  assert.throws(() => toUint8Array("not bytes"), TypeError);
});

test("byte concatenation handles empty and mixed ArrayBuffer views", () => {
  const buffer = new Uint8Array([1, 2, 3, 4]).buffer;
  const joined = concatUint8Arrays([new Uint8Array(buffer, 1, 2), new DataView(buffer, 3, 1)]);
  assert.deepEqual([...joined], [2, 3, 4]);
  assert.deepEqual([...concatUint8Arrays([])], []);
});


test("Base64 byte helpers share standard and URL-safe encoding", () => {
  const bytes = new Uint8Array([0, 1, 2, 250, 251, 252]);
  assert.equal(encodeBase64(bytes), "AAEC+vv8");
  assert.equal(encodeBase64(bytes, { urlSafe: true, padding: false }), "AAEC-vv8");
  assert.deepEqual([...decodeBase64("AAEC+vv8")], [...bytes]);
  assert.deepEqual([...decodeBase64("AAEC-vv8", { urlSafe: true })], [...bytes]);
  assert.deepEqual([...decodeBase64("Zg")], [102]);
  assert.throws(() => decodeBase64("A"), TypeError);
  assert.throws(() => decodeBase64("Zg==="), TypeError);
});


test("Web Base64 polyfills use the shared byte codec", () => {
  assert.equal(btoaPolyfill("\u0000\u00ff"), "AP8=");
  assert.equal(atobPolyfill(" AP8=\n"), "\u0000\u00ff");
  assert.throws(() => btoaPolyfill("\u0100"), { name: "InvalidCharacterError" });
  assert.throws(() => atobPolyfill("A"), { name: "InvalidCharacterError" });
});
