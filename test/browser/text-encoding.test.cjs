'use strict';
var assert = require('assert');
var encoding = require('../../src/web/polyfills/text-encoding.cjs');
describe('Text encoding fallback', function () {
  it('round-trips UTF-8 text', function () { var bytes=new encoding.TextEncoder().encode('hello 🌍'); assert.strictEqual(new encoding.TextDecoder().decode(bytes),'hello 🌍'); });
  it('encodes into a caller-provided buffer without splitting code points', function () { var dst=new Uint8Array(4); var r=new encoding.TextEncoder().encodeInto('A🌍B',dst); assert.deepStrictEqual(r,{read:1,written:1}); assert.strictEqual(dst[0],65); });
  it('replaces malformed UTF-8 and supports fatal mode', function () { var bad=new Uint8Array([0xC3,0x28]); assert.strictEqual(new encoding.TextDecoder().decode(bad),'�('); assert.throws(function(){new encoding.TextDecoder('utf-8',{fatal:true}).decode(bad);},TypeError); });
  it('supports streaming decode across chunk boundaries', function () { var d=new encoding.TextDecoder(); assert.strictEqual(d.decode(new Uint8Array([0xF0,0x9F]),{stream:true}),''); assert.strictEqual(d.decode(new Uint8Array([0x8C,0x8D]),{stream:false}),'🌍'); });
  it('honors ignoreBOM', function () { var b=new Uint8Array([0xEF,0xBB,0xBF,65]); assert.strictEqual(new encoding.TextDecoder().decode(b),'A'); assert.strictEqual(new encoding.TextDecoder('utf-8',{ignoreBOM:true}).decode(b),'\uFEFFA'); });
  it('decodes UTF-16LE', function () { assert.strictEqual(new encoding.TextDecoder('utf-16le').decode(new Uint8Array([0x3C,0xD8,0x0D,0xDF])),'🌍'); });
});
