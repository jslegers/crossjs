'use strict';
var assert=require('assert'); var BufferCompat=require('../../src/node/buffer.cjs');
describe('Buffer Core 1.0 numeric operations',function(){
 it('round-trips floating point values',function(){var b=BufferCompat.alloc(12);b.writeFloatLE(1.25,0);b.writeDoubleBE(Math.PI,4);assert.strictEqual(b.readFloatLE(0),1.25);assert.strictEqual(b.readDoubleBE(4),Math.PI);});
 it('supports signed and unsigned variable-width integers',function(){var b=BufferCompat.alloc(8);b.writeInt16BE(-1234,0);b.writeUInt32LE(0xfedcba98,2);assert.strictEqual(b.readInt16BE(0),-1234);assert.strictEqual(b.readUInt32LE(2),0xfedcba98);});
 it('supports swaps, search and JSON serialization',function(){var b=BufferCompat.from([1,2,3,4]);b.swap16();assert.deepStrictEqual(Array.from(b),[2,1,4,3]);assert.strictEqual(b.indexOf([4,3]),2);assert.strictEqual(b.toJSON().type,'Buffer');});
 it('rejects out-of-range numeric writes',function(){assert.throws(function(){BufferCompat.alloc(1).writeUInt16LE(1,0);},RangeError);});
 it('shares Base64 encoding and decoding with the Web byte utilities',function(){
  var bytes=BufferCompat.from('Hello, world!','utf8');
  assert.strictEqual(bytes.toString('base64'),'SGVsbG8sIHdvcmxkIQ==');
  assert.strictEqual(BufferCompat.from('SGVsbG8sIHdvcmxkIQ==','base64').toString('utf8'),'Hello, world!');
  assert.strictEqual(BufferCompat.from('SGVsbG8_','base64url').toString('utf8'),'Hello?');
  assert.strictEqual(BufferCompat.from([251,255]).toString('base64url'),'-_8');
 });
});
