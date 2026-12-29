'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { TextEncoder, TextDecoder } = require('../../src/polyfills/web/text-encoding.cjs');
const BufferCompat = require('../../src/polyfills/node/buffer.cjs');
const { Blob } = require('../../src/polyfills/web/blob.cjs');

test('optimized UTF-8 encoder matches native output for ASCII, BMP and astral text', () => {
  const values = ['', 'plain ASCII', 'café Ελληνικά 日本語', '🙂🚀𐐷', '\uD800x\uDC00'];
  const encoder = new TextEncoder();
  for (const value of values) assert.deepEqual(encoder.encode(value), new globalThis.TextEncoder().encode(value));
});

test('optimized encodeInto writes directly and never splits a scalar', () => {
  const encoder = new TextEncoder();
  const destination = new Uint8Array(5);
  const result = encoder.encodeInto('A🙂B', destination);
  assert.deepEqual(result, { read: 3, written: 5 });
  assert.equal(new TextDecoder().decode(destination), 'A🙂');
});

test('streaming decoder retains only incomplete trailing bytes', () => {
  const decoder = new TextDecoder();
  assert.equal(decoder.decode(Uint8Array.from([0xE2, 0x82]), { stream: true }), '');
  assert.equal(decoder.decode(Uint8Array.from([0xAC]), { stream: true }), '€');
  assert.equal(decoder.decode(), '');
});

test('Buffer string fast paths preserve Node base64 and hex behavior', () => {
  const value = 'CrossJS ✓';
  const expected = Buffer.from(value, 'base64');
  const actual = BufferCompat.from(value, 'base64');
  assert.deepEqual([...actual], [...expected]);
  assert.equal(actual.toString('base64'), expected.toString('base64'));
  assert.deepEqual([...BufferCompat.from('1ag123', 'hex')], [...Buffer.from('1ag123', 'hex')]);
});

test('Blob copies source views once and remains immutable after source mutation', async () => {
  const source = Uint8Array.from([1, 2, 3]);
  const blob = new Blob([source, 'x']);
  source[0] = 9;
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())], [1, 2, 3, 120]);
});
