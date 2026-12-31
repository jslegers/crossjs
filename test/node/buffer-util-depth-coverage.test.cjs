'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const NativeUtil = require('node:util');
const BufferCjs = require('../../src/node/buffer.cjs');
const UtilCjs = require('../../src/node/util.cjs');
const AlmostNodeCjs = require('../../src/node/util-almostnode.cjs');

const bufferEsmPromise = import('../../src/node/buffer.mjs');
const utilEsmPromise = import('../../src/node/util.mjs');
const almostNodeEsmPromise = import('../../src/node/util-almostnode.mjs');

test('Buffer CJS and ESM exercise encoding, allocation, view, numeric and error paths', async () => {
  const [bufferEsm] = await Promise.all([bufferEsmPromise]);
  for (const B of [BufferCjs, bufferEsm.default]) {
    assert.strictEqual(B.BufferCompat, B);
    assert.equal(B('callable').toString(), 'callable');
    assert.deepEqual([...B.from(new Uint16Array([0x1234, 0x5678]))], [0x34, 0x78]);
    assert.deepEqual([...B.from(new DataView(new ArrayBuffer(4)))], []);
    assert.deepEqual([...B.from({ type: 'Buffer', data: [4, 5] })], [4, 5]);
    assert.deepEqual([...B.from({ length: 2, 0: 1, 1: 2 })], [1, 2]);
    assert.throws(() => B.from({}), TypeError);
    assert.throws(() => B.from(1), TypeError);
    assert.throws(() => B.from('x', 'invalid'), TypeError);
    assert.throws(() => B.alloc(-1), RangeError);
    assert.equal(B.byteLength('abc', 'hex'), 1);
    assert.equal(B.byteLength('abc', 'utf16le'), 6);
    assert.equal(B.byteLength('YWJj', 'base64'), 3);
    assert.equal(B.byteLength(new DataView(new ArrayBuffer(4))), 4);
    assert.throws(() => B.byteLength({}), TypeError);
    assert.equal(B.isEncoding('utf-8'), true);
    assert.equal(B.isEncoding(null), false);

    const backing = new ArrayBuffer(6);
    const shared = B.from(backing, 1, 3);
    shared[0] = 77;
    assert.equal(new Uint8Array(backing)[1], 77);
    assert.equal(shared.parent, backing);
    assert.equal(shared.offset, 1);
    assert.throws(() => B.from(backing, 5, 3), RangeError);

    const copied = B.copyBytesFrom(new Uint16Array([0x1234, 0x5678]), 1, 1);
    assert.deepEqual([...copied], [0x78, 0x56]);
    assert.throws(() => B.copyBytesFrom(new DataView(new ArrayBuffer(2))), TypeError);
    assert.throws(() => B.copyBytesFrom(new Uint8Array(2), -1), RangeError);
    assert.throws(() => B.copyBytesFrom(new Uint8Array(2), 0, 3), RangeError);

    assert.equal(B.isAscii(B.from([0, 0x7f])), true);
    assert.equal(B.isAscii(B.from([0x80])), false);
    assert.throws(() => B.isAscii({}), TypeError);
    assert.equal(B.isUtf8(B.from('€💜')), true);
    assert.equal(B.isUtf8(B.from([0xc2, 0xa2])), true);
    assert.equal(B.isUtf8(B.from([0xe2, 0x82, 0xac])), true);
    assert.equal(B.isUtf8(B.from([0xf0, 0x9f, 0x92, 0x9c])), true);
    for (const invalid of [[0x80], [0xc0, 0xaf], [0xe2, 0x28, 0xa1], [0xe2, 0x82], [0xed, 0xa0, 0x80], [0xf0, 0x80, 0x80, 0x80], [0xf4, 0x90, 0x80, 0x80], [0xf0, 0x9f, 0x92]]) assert.equal(B.isUtf8(B.from(invalid)), false);
    assert.throws(() => B.isUtf8({}), TypeError);

    assert.deepEqual([...B.transcode(B.from('é'), 'utf8', 'ascii')], [0x3f]);
    assert.equal(B.transcode(B.from('text'), 'utf8', 'utf16le').toString('utf16le'), 'text');
    assert.throws(() => B.transcode({}, 'utf8', 'ascii'), TypeError);
    assert.throws(() => B.transcode(B.from('x'), 'base64', 'ascii'), TypeError);

    assert.deepEqual([...B.concat([B.from([1, 2]), B.from([3])], 2)], [1, 2]);
    assert.throws(() => B.concat('bad'), TypeError);
    assert.throws(() => B.concat([B.from([1]), {}], 2), TypeError);
    assert.throws(() => B.concat([], -1), RangeError);
    assert.equal(B.compare(B.from([1]), B.from([2])), -1);
    assert.equal(B.compare(B.from([1]), B.from([1])), 0);
    assert.throws(() => B.compare({}, {}), TypeError);
    assert.equal(B.SlowBuffer(2).length, 2);
    assert.equal(B.isBuffer(B.from('x')), true);
    assert.equal(B.isBuffer(new Uint8Array(1)), false);

    const values = B.from([0x41, 0x42, 0xc3, 0xa9, 0x00, 0x00]);
    assert.equal(values.toString('hex', 0, 2), '4142');
    assert.equal(values.toString('base64', 0, 2), 'QUI=');
    assert.equal(values.toString('base64url', 0, 2), 'QUI');
    assert.equal(values.toString('ascii', 0, 2), 'AB');
    assert.equal(values.toString('latin1', 0, 2), 'AB');
    assert.equal(B.from('AΩ', 'utf16le').toString('ucs2'), 'AΩ');
    assert.equal(values.toString('utf8', 4, 2), '');
    assert.throws(() => values.toString('invalid'), TypeError);

    const out = B.alloc(10);
    assert.equal(out.write('hello', 2, 3, 'utf8'), 3);
    assert.equal(out.toString('utf8', 2, 5), 'hel');
    assert.equal(out.write('A', 'ascii'), 1);
    assert.equal(out.write('42', 1, 'hex'), 1);
    assert.throws(() => out.write(42), TypeError);
    assert.throws(() => out.write('x', -1), RangeError);
    assert.throws(() => out.write('x', 0, -1), RangeError);
    assert.equal(out.fill('xy', 0, 4), out);
    assert.deepEqual([...out.subarray(0, 4)], [120, 121, 120, 121]);
    assert.equal(out.fill(7, 4, 6), out);
    assert.equal(out.fill(null, 6, 7), out);
    assert.equal(out.fill(undefined, 7, 8), out);
    assert.throws(() => out.fill(true), TypeError);
    assert.throws(() => out.fill('x', -1), RangeError);
    assert.throws(() => out.fill('x', 4, 2), RangeError);
    const target = new Uint8Array(4);
    assert.equal(out.copy(target, 1, 0, 3), 3);
    assert.throws(() => out.copy({}, 0), TypeError);
    assert.throws(() => out.copy(target, -1), RangeError);
    assert.equal(out.compare(B.from([120, 121])), 1);
    assert.throws(() => out.compare({}), TypeError);
    assert.throws(() => out.compare(target, -1), RangeError);
    assert.equal(B.from('ababa').indexOf('ba'), 1);
    assert.equal(B.from('ababa').lastIndexOf('ba'), 3);
    assert.equal(B.from('ababa').indexOf('', 99), 5);
    assert.equal(B.from('ababa').lastIndexOf('', -1), 4);
    assert.equal(B.from('ababa').includes('bab'), true);
    assert.equal(B.from('abc').indexOf('z'), -1);
    assert.equal(B.from('abc').indexOf(1.5), -1);
    assert.ok(B.alloc(55, 0xab).inspect().includes('...'));
    assert.deepEqual(B.from([1, 2]).toJSON(), { type: 'Buffer', data: [1, 2] });

    const numeric = B.alloc(20);
    numeric.writeUInt32LE(0x12345678, 0);
    assert.equal(numeric.readUInt32LE(0), 0x12345678);
    numeric.writeInt32BE(-1234, 4);
    assert.equal(numeric.readInt32BE(4), -1234);
    numeric.writeUIntLE(0x123456, 8, 3);
    assert.equal(numeric.readUIntLE(8, 3), 0x123456);
    numeric.writeFloatBE(1.5, 12);
    assert.equal(numeric.readFloatBE(12), 1.5);
    numeric.writeBigUInt64LE(123n, 0);
    assert.equal(numeric.readBigUInt64LE(0), 123n);
  }
});

test('Buffer UTF-8 fallbacks work without host TextEncoder and TextDecoder', async () => {
  const B = (await bufferEsmPromise).default;
  const encoder = globalThis.TextEncoder;
  const decoder = globalThis.TextDecoder;
  try {
    globalThis.TextEncoder = undefined;
    assert.equal(B.from('café').toString(), 'café');
    globalThis.TextDecoder = undefined;
    assert.equal(B.from([0xc3, 0xa9]).toString(), 'é');
    assert.equal(B.from([0xff]).toString(), 'ÿ');
  } finally {
    globalThis.TextEncoder = encoder;
    globalThis.TextDecoder = decoder;
  }
});

test('util CJS and ESM inspection, formatting, equality and callback paths', async () => {
  const utilEsm = await utilEsmPromise;
  for (const U of [UtilCjs, utilEsm.default]) {
    const customObject = { [U.inspect.custom]() { return { rendered: true }; } };
    assert.match(U.inspect(customObject), /rendered: true/);
    assert.match(U.inspect({ a: 'long', b: 'long', c: 'long' }, { breakLength: 8 }), /\n/);
    assert.match(U.inspect(new DataView(new ArrayBuffer(4))), /DataView/);
    assert.match(U.inspect(new Error('boom')), /Error: boom/);
    assert.match(U.inspect(new Date(0)), /1970/);
    assert.match(U.inspect(/hello/gi), /hello/);
    assert.match(U.inspect(Object.create(null)), /null prototype/);
    assert.match(U.formatWithOptions({ showHidden: true }, '%o', { visible: true }), /visible/);
    assert.equal(U.format('%s', { nested: [1, 2] }), '{ nested: [Array] }');

    assert.equal(U.isDeepStrictEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true);
    assert.equal(U.isDeepStrictEqual(new Uint8Array([1]), new Uint8Array([2])), false);
    assert.equal(U.isDeepStrictEqual(new ArrayBuffer(2), new ArrayBuffer(2)), true);
    assert.equal(U.isDeepStrictEqual(new ArrayBuffer(2), new ArrayBuffer(3)), false);
    assert.equal(U.isDeepStrictEqual(new Map([[{ id: 1 }, { value: 2 }]]), new Map([[{ id: 1 }, { value: 2 }]])), true);
    assert.equal(U.isDeepStrictEqual(new Map([[{ id: 1 }, 2]]), new Map([[{ id: 2 }, 2]])), false);
    assert.equal(U.isDeepStrictEqual(new Set([{ id: 1 }]), new Set([{ id: 1 }])), true);
    assert.equal(U.isDeepStrictEqual(new Set([{ id: 1 }]), new Set([{ id: 2 }])), false);
    assert.equal(U.types.isBoxedPrimitive(Object(1n)), true);
    assert.equal(U.types.isBoxedPrimitive(Object(Symbol('x'))), true);

    const custom = function() { return Promise.resolve('custom'); };
    custom[U.promisify.custom] = () => Promise.resolve('custom');
    assert.equal(await U.promisify(custom)(), 'custom');
    await assert.rejects(new Promise((resolve, reject) => U.callbackify(() => Promise.reject(null))((error) => error ? reject(error) : resolve())), /falsy value/);

    const originalDebug = process.env.NODE_DEBUG;
    const originalWrite = process.stderr.write;
    const captured = [];
    process.env.NODE_DEBUG = 'CROSSJS_COMPAT_DEPTH';
    process.stderr.write = function(chunk) { captured.push(String(chunk)); return true; };
    try {
      U.debuglog('crossjs_compat_depth')('diagnostic', { ok: true });
      assert.match(captured.join(''), /CROSSJS_COMPAT_DEPTH/);
    } finally {
      process.stderr.write = originalWrite;
      if (originalDebug === undefined) delete process.env.NODE_DEBUG;
      else process.env.NODE_DEBUG = originalDebug;
    }
  }
});

test('Node parseArgs and MIME helpers cover short options, defaults, tokens and validation', async () => {
  const utilEsm = await utilEsmPromise;
  for (const U of [UtilCjs, utilEsm.default]) {
    const config = {
      args: ['--foo=bar', '-v', 'positional'],
      options: {
        foo: { type: 'string', short: 'f' },
        verbose: { type: 'boolean', short: 'v' },
        cache: { type: 'boolean', default: true }
      },
      allowPositionals: true,
      tokens: true
    };
    const parsed = U.parseArgs(config);
    assert.equal(parsed.values.foo, 'bar');
    assert.equal(parsed.values.verbose, true);
    assert.equal(parsed.values.cache, true);
    assert.deepEqual(parsed.positionals, ['positional']);
    assert.equal(parsed.tokens.length, 3);
    assert.throws(() => U.parseArgs({ args: ['--unknown'], options: {} }), /Unknown option/);
    assert.throws(() => U.parseArgs({ args: ['positional'], options: {} }), /Unexpected argument/);
    const grouped = U.parseArgs({ args: ['-vv'], options: { verbose: { type: 'boolean', short: 'v', multiple: true } } });
    assert.deepEqual(grouped.values.verbose, [true, true]);

    const mime = new U.MIMEType('Text/HTML; Charset=UTF-8');
    assert.equal(mime.type, 'text');
    assert.equal(mime.subtype, 'html');
    assert.equal(mime.essence, 'text/html');
    assert.equal(mime.params.get('charset'), 'UTF-8');
    mime.params.set('format', 'flowed');
    assert.equal(mime.params.has('format'), true);
    mime.params.delete('charset');
    assert.equal(mime.params.has('charset'), false);
    assert.match(mime.toString(), /format=flowed/);
    mime.type = 'application';
    mime.subtype = 'json';
    assert.equal(mime.essence, 'application/json');
    assert.throws(() => new U.MIMEType('invalid mime'), TypeError);
    assert.throws(() => { mime.type = 'bad/type'; }, TypeError);
    assert.throws(() => { mime.subtype = 'bad/type'; }, TypeError);
  }
});

test('almostnode compatibility helpers retain their primitive and callback contracts', async () => {
  const helperEsm = await almostNodeEsmPromise;
  for (const H of [AlmostNodeCjs, helperEsm.default]) {
    const circular = { name: 'cycle' }; circular.self = circular;
    for (const value of [null, undefined, 'text', 1, true, 1n, Symbol('x'), function named() {}, [], [1, 2], {}, new Date(0), /x/, new Error('x'), new Map([['a', 1]]), new Set([1])]) {
      assert.equal(typeof H.inspect(value), 'string');
    }
    assert.match(H.inspect(circular), /Circular/);
    assert.equal(await H.promisify((value, callback) => callback(null, value + 1))(2), 3);
    await assert.rejects(H.promisify(callback => callback(new Error('failed')))(), /failed/);
    const callbackResult = await new Promise((resolve, reject) => H.callbackify(async value => value + 1)(2, (error, value) => error ? reject(error) : resolve(value)));
    assert.equal(callbackResult, 3);
    await new Promise(resolve => H.callbackify(async () => { throw new Error('callback failure'); })((error) => { assert.match(error.message, /callback failure/); resolve(); }));
  }
});
