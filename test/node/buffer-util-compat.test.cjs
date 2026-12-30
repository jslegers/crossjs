'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const NativeBuffer = require('node:buffer').Buffer;
const nativeUtil = require('node:util');
const BufferCompat = require('../../src/node/buffer.cjs');
const utilCompat = require('../../src/node/util.cjs');
const BufferCompatEsmPromise = import('../../src/node/buffer.mjs');
const utilCompatEsmPromise = import('../../src/node/util.mjs');

test('Buffer construction follows Node typed-array and ArrayBuffer semantics', () => {
  const words = new Uint16Array([0x1234, 0x1235]);
  const copied = BufferCompat.from(words);
  assert.deepEqual([...copied], [...NativeBuffer.from(words)]);
  words[0] = 0;
  assert.equal(copied[0], 0x34);
  assert.deepEqual([...BufferCompat.from(new DataView(new ArrayBuffer(4)))], []);
  assert.deepEqual([...BufferCompat.from({ length: 3, 0: 1, 1: 2, 2: 3 })], [1, 2, 3]);

  const backing = new ArrayBuffer(8);
  const view = BufferCompat.from(backing, 2, 3);
  assert.equal(view.byteOffset, 2);
  view[0] = 42;
  assert.equal(new Uint8Array(backing)[2], 42);
  assert.equal(view.parent, backing);
  assert.equal(view.offset, 2);
  assert.throws(() => BufferCompat.from(backing, 7, 2), RangeError);
});

test('Buffer.copyBytesFrom copies typed-array byte ranges', () => {
  const input = new Uint16Array([0x1234, 0x5678, 0x9abc]);
  const copied = BufferCompat.copyBytesFrom(input, 1, 2);
  const expected = NativeBuffer.copyBytesFrom(input, 1, 2);
  assert.deepEqual([...copied], [...expected]);
  input[1] = 0;
  assert.deepEqual([...copied], [...expected]);
  assert.throws(() => BufferCompat.copyBytesFrom(new DataView(new ArrayBuffer(2))), TypeError);
});

test('Buffer encodings, byte lengths and UTF validation cover Node edge cases', () => {
  for (const encoding of ['utf8', 'utf-8', 'hex', 'base64', 'base64url', 'ascii', 'latin1', 'binary', 'ucs2', 'ucs-2', 'utf16le'])
    assert.equal(BufferCompat.isEncoding(encoding), true, encoding);
  assert.equal(BufferCompat.isEncoding('utf32'), false);
  assert.equal(BufferCompat.byteLength('é', 'unknown'), NativeBuffer.byteLength('é', 'unknown'));
  assert.equal(BufferCompat.from('é', 'binary').toString('latin1'), 'é');
  assert.equal(BufferCompat.from('aGVsbG8_', 'base64url').toString(), 'hello?');
  assert.equal(BufferCompat.from('AΩ', 'utf16le').toString('ucs2'), 'AΩ');
  assert.equal(BufferCompat.from('é', 'utf8').toString('hex'), 'c3a9');
  assert.equal(BufferCompat.isAscii(BufferCompat.from([0, 0x7f])), true);
  assert.equal(BufferCompat.isAscii(BufferCompat.from([0x80])), false);
  assert.equal(BufferCompat.isUtf8(BufferCompat.from('héllo')), true);
  assert.equal(BufferCompat.isUtf8(BufferCompat.from([0xc0, 0xaf])), false);
  assert.deepEqual([...BufferCompat.transcode(BufferCompat.from('café'), 'utf8', 'ascii')], [99, 97, 102, 63]);
});

test('Buffer write, fill, compare, search and copy enforce boundaries', () => {
  const buffer = BufferCompat.alloc(8);
  assert.equal(buffer.write('hello', 2, 3, 'utf8'), 3);
  assert.equal(buffer.toString('utf8'), '\0\0hel\0\0\0');
  assert.equal(buffer.fill('ab', 0, 4), buffer);
  assert.equal(buffer.toString('ascii', 0, 4), 'abab');
  assert.equal(buffer.indexOf('ba'), 1);
  assert.equal(buffer.lastIndexOf('ab'), 2);
  assert.equal(buffer.includes('ab'), true);
  assert.equal(buffer.compare(BufferCompat.from('abab')), 1);
  assert.equal(BufferCompat.compare(BufferCompat.from('a'), BufferCompat.from('b')), -1);
  assert.throws(() => buffer.write('x', 9), RangeError);
  assert.throws(() => buffer.write('x', 0, -1), RangeError);
  assert.throws(() => buffer.toString('no-such-encoding'), TypeError);
  const target = new Uint8Array(4);
  assert.equal(buffer.copy(target, 1, 0, 3), 3);
  assert.deepEqual([...target], [0, 97, 98, 97]);
});

test('Buffer exposes inspection, aliases, and truncates long inspect output', () => {
  const b = BufferCompat.alloc(60, 0xab);
  assert.match(b.inspect(), /^<Buffer ab ab/);
  assert.match(b.inspect(), /\.\.\./);
  assert.equal(BufferCompat.poolSize, 8192);
  assert.equal(BufferCompat.isBuffer(b), true);
  assert.equal(b.readUint8(0), b.readUInt8(0));
  assert.equal(b.writeUint16LE(0x1234, 0), 2);
  assert.equal(b.readUint16LE(0), 0x1234);
});

test('util.format and formatWithOptions implement Node placeholders and fallback inspection', () => {
  const loop = { value: 1 };
  loop.self = loop;
  const cases = [
    ['%s %d %i %f %j %%', 'text', '2', '3px', '4.5px', { ok: true }],
    ['%o %O', { hidden: true }, new Map([['k', 1]])],
    ['%s', { nested: [1, 2] }],
  ];
  for (const args of cases) assert.equal(utilCompat.format(...args), nativeUtil.format(...args));
  assert.equal(utilCompat.format('%j', loop), '[Circular]');
  assert.equal(utilCompat.format(1, { a: 2 }), nativeUtil.format(1, { a: 2 }));
  assert.equal(utilCompat.formatWithOptions({ depth: 0 }, '%O', { nested: { value: 1 } }), nativeUtil.formatWithOptions({ depth: 0 }, '%O', { nested: { value: 1 } }));
});

test('util.inspect supports circular references, depth, hidden keys, getters and custom hooks', () => {
  const circular = { name: 'root' };
  circular.self = circular;
  assert.match(utilCompat.inspect(circular), /\[Circular \*1\]/);
  assert.equal(utilCompat.inspect({ nested: { value: 1 } }, { depth: 0 }), '{ nested: [Object] }');
  const hidden = {};
  Object.defineProperty(hidden, 'secret', { value: 42, enumerable: false });
  assert.equal(utilCompat.inspect(hidden), '{}');
  assert.match(utilCompat.inspect(hidden, { showHidden: true }), /secret: 42/);
  let getterCalls = 0;
  const getters = Object.defineProperty({}, 'value', { enumerable: true, get() { getterCalls++; return 7; } });
  assert.match(utilCompat.inspect(getters), /value: \[Getter\]/);
  assert.equal(getterCalls, 0);
  assert.match(utilCompat.inspect(getters, { getters: true }), /value: 7/);
  assert.equal(getterCalls, 1);
  const custom = { [utilCompat.inspect.custom]() { return 'custom-value'; } };
  assert.equal(utilCompat.inspect(custom), 'custom-value');
  assert.match(utilCompat.inspect(new Set([1, 2])), /^Set\(2\)/);
  assert.match(utilCompat.inspect(new Map([['a', 1]])), /^Map\(1\)/);
  assert.match(utilCompat.inspect(new Uint8Array([1, 2])), /^Uint8Array\(2\)/);
});

test('util type helpers, strict equality and callback adapters cover edge cases', async () => {
  const shared = {}; shared.self = shared;
  const shared2 = {}; shared2.self = shared2;
  assert.equal(utilCompat.isDeepStrictEqual(shared, shared2), true);
  assert.equal(utilCompat.isDeepStrictEqual(new Set([1, 2]), new Set([1, 2])), true);
  assert.equal(utilCompat.isDeepStrictEqual(new Date(1), new Date(2)), false);
  assert.equal(utilCompat.types.isTypedArray(new Uint8Array(1)), true);
  assert.equal(utilCompat.types.isDataView(new DataView(new ArrayBuffer(1))), true);
  assert.equal(utilCompat.types.isNativeError(new TypeError()), true);
  const promisified = utilCompat.promisify((value, callback) => callback(null, value + 1));
  assert.equal(await promisified(2), 3);
  const callbackified = utilCompat.callbackify(async value => value * 2);
  const result = await new Promise((resolve, reject) => callbackified(3, (error, value) => error ? reject(error) : resolve(value)));
  assert.equal(result, 6);
  await assert.rejects(new Promise((resolve, reject) => utilCompat.callbackify(() => Promise.reject(null))((error) => error ? reject(error) : resolve())), /falsy value/);
  assert.equal(typeof utilCompat.stripVTControlCharacters('\u001b[31mred\u001b[39m'), 'string');
});


test('CommonJS and ESM Buffer and util surfaces expose matching APIs', async () => {
  const [bufferModule, utilModule] = await Promise.all([BufferCompatEsmPromise, utilCompatEsmPromise]);
  assert.equal(bufferModule.Buffer, bufferModule.default);
  assert.equal(bufferModule.BufferCompat, bufferModule.default);
  assert.equal(typeof bufferModule.transcode, 'function');
  assert.equal(typeof bufferModule.isUtf8, 'function');
  assert.equal(bufferModule.default.from('esm').toString(), 'esm');
  assert.equal(utilModule.default.format('%s:%d', 'value', 2), utilCompat.format('%s:%d', 'value', 2));
  assert.equal(utilModule.inspect({ value: 1 }), utilCompat.inspect({ value: 1 }));
  assert.equal(typeof utilModule.formatWithOptions, 'function');
  assert.equal(typeof utilModule.promisify, 'function');
});
