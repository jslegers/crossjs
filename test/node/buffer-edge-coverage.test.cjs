'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const BufferCompat = require('../../src/node/buffer.cjs');

test('Buffer construction, encodings and input normalization cover supported forms', () => {
  const callable = BufferCompat('hello');
  assert.equal(callable.toString(), 'hello');
  assert.equal(BufferCompat.from('cafe', 'hex').toString('hex'), 'cafe');
  assert.deepEqual([...BufferCompat.from('abc', 'hex')], [0xab]);
  assert.deepEqual([...BufferCompat.from('1g22', 'hex')], []);
  assert.equal(BufferCompat.from('Zm9v', 'base64').toString(), 'foo');
  assert.equal(BufferCompat.from('Zm9v', 'base64url').toString(), 'foo');
  assert.equal(BufferCompat.from('é', 'ascii').toString('ascii'), 'i');
  assert.equal(BufferCompat.from('é', 'latin1').toString('latin1'), 'é');
  assert.equal(BufferCompat.from('é', 'binary').toString('binary'), 'é');
  assert.equal(BufferCompat.from('AΩ', 'ucs2').toString('utf16le'), 'AΩ');
  assert.equal(BufferCompat.from('AΩ', 'utf16le').toString('ucs2'), 'AΩ');
  assert.throws(() => BufferCompat.from(4), TypeError);
  assert.throws(() => BufferCompat.from('x', 'unknown'), /Unknown encoding/);
  assert.deepEqual([...BufferCompat.from({ type: 'Buffer', data: [4, 5] })], [4, 5]);

  const backing = new Uint8Array([0, 1, 2, 3]);
  assert.deepEqual([...BufferCompat.from(backing.buffer)], [0, 1, 2, 3]);
  assert.deepEqual([...BufferCompat.from(new DataView(backing.buffer, 1, 2))], [1, 2]);
  assert.deepEqual([...BufferCompat.from(new Uint16Array([0x1234]))], [...new Uint8Array(new Uint16Array([0x1234]).buffer)]);
  assert.equal(BufferCompat.isBuffer(BufferCompat.from('x')), true);
  assert.equal(BufferCompat.isBuffer(new Uint8Array(1)), false);
  assert.equal(BufferCompat.isEncoding('utf-8'), true);
  assert.equal(BufferCompat.isEncoding('ucs-2'), true);
  assert.equal(BufferCompat.isEncoding('not-an-encoding'), false);
  assert.equal(BufferCompat.byteLength('é'), 2);
  assert.equal(BufferCompat.byteLength(new Uint8Array(3)), 3);
  assert.throws(() => BufferCompat.byteLength({}), TypeError);
});

test('Buffer allocation, fill, concatenation, comparison and copy cover boundaries', () => {
  assert.throws(() => BufferCompat.alloc(-1), RangeError);
  assert.throws(() => BufferCompat.alloc(1.5), RangeError);
  assert.deepEqual([...BufferCompat.alloc(4, 'ab')], [97, 98, 97, 98]);
  assert.deepEqual([...BufferCompat.alloc(4, 7)], [7, 7, 7, 7]);
  assert.deepEqual([...BufferCompat.alloc(4).fill(BufferCompat.from([1, 2]))], [1, 2, 1, 2]);
  assert.deepEqual([...BufferCompat.alloc(3, 9).fill(BufferCompat.from([]), 1, 3)], [9, 0, 0]);
  assert.equal(BufferCompat.allocUnsafe(2).length, 2);
  assert.equal(BufferCompat.allocUnsafeSlow(3).length, 3);
  assert.throws(() => BufferCompat.concat('not a list'), TypeError);
  assert.deepEqual([...BufferCompat.concat([BufferCompat.from([1, 2]), BufferCompat.from([3])])], [1, 2, 3]);
  assert.deepEqual([...BufferCompat.concat([BufferCompat.from([1, 2]), BufferCompat.from([3])], 2)], [1, 2]);
  assert.deepEqual([...BufferCompat.concat([BufferCompat.from([1])], 3)], [1, 0, 0]);
  assert.equal(BufferCompat.compare(BufferCompat.from([1]), BufferCompat.from([2])), -1);
  assert.equal(BufferCompat.compare(BufferCompat.from([2]), BufferCompat.from([1])), 1);
  assert.equal(BufferCompat.compare(BufferCompat.from([1]), BufferCompat.from([1, 0])), -1);
  assert.equal(BufferCompat.compare(BufferCompat.from([1, 0]), BufferCompat.from([1])), 1);
  assert.equal(BufferCompat.compare(BufferCompat.from([]), BufferCompat.from([])), 0);
  assert.throws(() => BufferCompat.compare([1], [2]), TypeError);

  const source = BufferCompat.from([10, 20, 30, 40]);
  const target = new Uint8Array(4);
  assert.equal(source.copy(target, 1, 1, 3), 2);
  assert.deepEqual([...target], [0, 20, 30, 0]);
  assert.equal(source.copy(target, 4), 0);
  assert.equal(source.write('XY', 1), 2);
  assert.equal(source.toString('ascii'), '\nXY(');
  assert.equal(source.write('4142', 'hex'), 2);
  assert.deepEqual([...source.subarray(0, 2)], [0x41, 0x42]);
  assert.deepEqual([...source.slice(1, 3)], [0x42, 0x59]);
  assert.equal(source.equals(BufferCompat.from([0x41, 0x42, 0x59, 0x28])), true);
  assert.equal(source.compare(BufferCompat.from([0x41, 0x42, 0x5a, 0x28])), -1);
});

test('Buffer string conversion handles all output encodings and slices', () => {
  const bytes = BufferCompat.from([0, 65, 127, 128, 255]);
  assert.equal(bytes.toString('hex'), '00417f80ff');
  assert.equal(bytes.toString('ascii'), '\0A\x7f\0\x7f');
  assert.equal(bytes.toString('latin1'), '\0A\x7f\x80ÿ');
  assert.equal(bytes.toString('binary'), '\0A\x7f\x80ÿ');
  assert.equal(BufferCompat.from('AΩ', 'utf16le').toString('utf16le'), 'AΩ');
  assert.equal(BufferCompat.from('foo').toString('base64'), 'Zm9v');
  assert.equal(BufferCompat.from('foo').toString('base64url'), 'Zm9v');
  assert.equal(BufferCompat.from('foo').toString('base64url').includes('='), false);
  assert.equal(bytes.toString('hex', 1, 3), '417f');
  assert.equal(bytes.toLocaleString('hex'), bytes.toString('hex'));
  assert.match(bytes.inspect(), /^<Buffer 00 41 7f 80 ff>$/);
  assert.deepEqual(bytes.toJSON(), { type: 'Buffer', data: [0, 65, 127, 128, 255] });
  assert.throws(() => bytes.toString('not-real'), /Unknown encoding/);
});

test('Buffer search helpers support numbers, strings, offsets and empty needles', () => {
  const b = BufferCompat.from('ababa');
  assert.equal(b.indexOf('ba'), 1);
  assert.equal(b.indexOf(97), 0);
  assert.equal(b.indexOf('ba', 2), 3);
  assert.equal(b.indexOf('ab', -3), 2);
  assert.equal(b.indexOf('z'), -1);
  assert.equal(b.indexOf('a', 1.5), -1);
  assert.equal(b.indexOf(''), 0);
  assert.equal(b.includes('bab'), true);
  assert.equal(b.includes('no'), false);
  assert.equal(b.lastIndexOf('ba'), 3);
  assert.equal(b.lastIndexOf('a'), 4);
  assert.equal(b.lastIndexOf('a', 2), 2);
  assert.equal(b.lastIndexOf('z'), -1);
  assert.equal(b.lastIndexOf(''), b.length);
});

test('Buffer fixed-width integer methods cover signed, unsigned and endian variants', () => {
  const b = BufferCompat.alloc(20);
  b.writeUInt8(255, 0);
  b.writeInt8(-2, 1);
  b.writeUInt16LE(0x1234, 2);
  b.writeUInt16BE(0x5678, 4);
  b.writeInt16LE(-1234, 6);
  b.writeInt16BE(-2345, 8);
  b.writeUInt32LE(0xfedcba98, 10);
  b.writeUint16BE(0x4321, 14);
  assert.equal(b.readUInt8(0), 255);
  assert.equal(b.readUint8(0), 255);
  assert.equal(b.readInt8(1), -2);
  assert.equal(b.readUInt16LE(2), 0x1234);
  assert.equal(b.readUInt16BE(4), 0x5678);
  assert.equal(b.readInt16LE(6), -1234);
  assert.equal(b.readInt16BE(8), -2345);
  assert.equal(b.readUInt32LE(10), 0xfedcba98);
  assert.equal(b.readUint16BE(14), 0x4321);
  assert.throws(() => b.readUInt32BE(18), RangeError);
  assert.throws(() => b.writeInt16LE(1, 19), RangeError);
  assert.throws(() => b.writeUInt8(256, 0), RangeError);
  assert.throws(() => b.writeInt8(-129, 0), RangeError);
  assert.throws(() => b.writeUInt16LE(1.2, 0), RangeError);
});

test('Buffer floating point and variable-width integer operations enforce ranges', () => {
  const b = BufferCompat.alloc(24);
  b.writeFloatLE(1.25, 0);
  b.writeFloatBE(-2.5, 4);
  b.writeDoubleLE(Math.PI, 8);
  b.writeDoubleBE(-Math.E, 16);
  assert.equal(b.readFloatLE(0), 1.25);
  assert.equal(b.readFloatBE(4), -2.5);
  assert.equal(b.readDoubleLE(8), Math.PI);
  assert.equal(b.readDoubleBE(16), -Math.E);
  assert.throws(() => b.readDoubleBE(18), RangeError);

  const v = BufferCompat.alloc(12);
  v.writeUIntLE(0x123456, 0, 3);
  v.writeUIntBE(0x123456, 3, 3);
  v.writeIntLE(-12345, 6, 3);
  v.writeIntBE(-12345, 9, 3);
  assert.equal(v.readUIntLE(0, 3), 0x123456);
  assert.equal(v.readUIntBE(3, 3), 0x123456);
  assert.equal(v.readIntLE(6, 3), -12345);
  assert.equal(v.readIntBE(9, 3), -12345);
  assert.throws(() => v.readUIntLE(0, 0), RangeError);
  assert.throws(() => v.readUIntBE(0, 7), RangeError);
  assert.throws(() => v.readIntLE(-1, 1), RangeError);
  assert.throws(() => v.writeUIntLE(256, 0, 1), RangeError);
  assert.throws(() => v.writeIntBE(128, 0, 1), RangeError);
  assert.throws(() => v.writeUIntBE(1.5, 0, 1), RangeError);
});

test('Buffer BigInt operations and byte swaps cover success and failure cases', () => {
  if (typeof BigInt === 'function') {
    const b = BufferCompat.alloc(16);
    b.writeBigUInt64LE(0xfedcba9876543210n, 0);
    b.writeBigInt64BE(-123456789n, 8);
    assert.equal(b.readBigUInt64LE(0), 0xfedcba9876543210n);
    assert.equal(b.readBigInt64BE(8), -123456789n);
    assert.throws(() => b.writeBigUInt64LE(-1n, 0), RangeError);
    assert.throws(() => b.writeBigInt64BE(1n << 63n, 8), RangeError);
    assert.throws(() => b.readBigInt64LE(10), RangeError);
  }

  const b16 = BufferCompat.from([1, 2, 3, 4]);
  assert.equal(b16.swap16(), b16);
  assert.deepEqual([...b16], [2, 1, 4, 3]);
  assert.throws(() => BufferCompat.from([1]).swap16(), /multiple of 16-bits/);
  const b32 = BufferCompat.from([1, 2, 3, 4, 5, 6, 7, 8]);
  b32.swap32();
  assert.deepEqual([...b32], [4, 3, 2, 1, 8, 7, 6, 5]);
  assert.throws(() => BufferCompat.from([1, 2]).swap32(), /multiple of 32-bits/);
  const b64 = BufferCompat.from([1, 2, 3, 4, 5, 6, 7, 8]);
  b64.swap64();
  assert.deepEqual([...b64], [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.throws(() => BufferCompat.from([1]).swap64(), /multiple of 64-bits/);
});
