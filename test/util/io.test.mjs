import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as io from '../../src/util/io/index.mjs';
import * as utility from '../../src/util/index.mjs';
import * as packageIO from 'crossjs/util/io';

const require = createRequire(import.meta.url);
const cjs = require('../../src/util/io/index.cjs');

test('UTF-8 text encoding and decoding handles Unicode and byte views', () => {
  const value = 'CrossJS — café 🌍';
  const encoded = io.encodeText(value);
  assert.ok(encoded instanceof Uint8Array);
  assert.equal(io.decodeText(encoded), value);
  assert.equal(io.decodeText(encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength)), value);
  assert.equal(io.decodeText(encoded.subarray(0, 7)), 'CrossJS');
  assert.throws(() => io.encodeText('text', { encoding: 'latin1' }), RangeError);
  assert.throws(() => io.decodeText(new Uint8Array([0xff]), { fatal: true }), TypeError);
  assert.equal(io.decodeText(new Uint8Array([0xff])).length, 1);
});

test('JSON codecs preserve values, support hooks, and expose parse failures', () => {
  const value = { text: 'héllo', nested: [1, true, null] };
  const encoded = io.encodeJSON(value);
  assert.deepEqual(io.decodeJSON(encoded), value);
  assert.deepEqual(io.decodeJSONBytes(io.encodeJSONBytes(value)), value);
  assert.equal(io.encodeJSON({ answer: 42 }, { space: 2 }), '{\n  "answer": 42\n}');
  assert.deepEqual(io.decodeJSON('{"n":2}', {
    reviver(key, item) { return key === 'n' ? item * 2 : item; }
  }), { n: 4 });
  assert.equal(io.encodeJSON({ value: 1 }, { replacer: ['value'] }), '{"value":1}');
  assert.throws(() => io.encodeJSON(undefined), TypeError);
  assert.throws(() => io.decodeJSON('{'), error =>
    error.name === 'ParseError' && error.cause instanceof SyntaxError);
  assert.throws(() => io.decodeJSONBytes(new Uint8Array([0x7b])), error => error.name === 'ParseError');
});

test('write helpers return independent byte storage', () => {
  const source = new Uint8Array([0, 1, 2, 3]);
  const copy = io.writeBytes(source.subarray(1, 3));
  assert.deepEqual([...copy], [1, 2]);
  copy[0] = 9;
  assert.equal(source[1], 1);
  assert.deepEqual([...io.writeText('ok')], [111, 107]);
});

test('CommonJS, ESM, and package subpath exports expose the same IO API', () => {
  const names = [
    'encodeText', 'decodeText', 'encodeJSON', 'decodeJSON', 'encodeJSONBytes',
    'decodeJSONBytes', 'detectDelimiter', 'parseCSV', 'stringifyCSV', 'streamBytes',
    'collectBytes', 'readBytes', 'readText', 'loadJSON', 'loadCSV', 'saveJSON',
    'saveCSV', 'writeText', 'writeBytes', 'compressBytes', 'decompressBytes',
    'createFileAdapter'
  ];
  for (const name of names) {
    assert.equal(typeof io[name], 'function', 'ESM named export: ' + name);
    assert.equal(typeof cjs[name], 'function', 'CommonJS export: ' + name);
    assert.equal(typeof packageIO[name], 'function', 'package subpath export: ' + name);
    assert.equal(typeof utility[name], 'function', 'aggregate utility export: ' + name);
  }
  assert.equal(io.default.parseCSV, io.parseCSV);
  assert.equal(cjs.parseCSV('a,b\n1,2')[0].b, '2');
});
