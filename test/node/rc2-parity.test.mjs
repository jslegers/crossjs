import test from 'node:test';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { Buffer as NativeBuffer } from 'node:buffer';
import BufferCompat from '../../src/node/buffer.mjs';
import { EventEmitter } from '../../src/node/events.mjs';
import { Readable, Writable, Transform, PassThrough } from '../../src/node/stream-browser.mjs';
const require = createRequire(import.meta.url);
const CJSBuffer = require('../../src/node/buffer.cjs');

test('Buffer string encodings match native Node for supported common encodings', () => {
  for (const encoding of ['utf8','hex','base64','ascii','latin1','utf16le']) {
    const value = 'CrossJS ✓';
    const expected = NativeBuffer.from(value, encoding);
    const actual = BufferCompat.from(value, encoding);
    assert.deepEqual([...actual], [...expected], encoding);
    assert.equal(actual.toString(encoding), expected.toString(encoding), encoding);
  }
});
test('Buffer fixed and variable width numeric methods match native Node', () => {
  for (const [method, value, bytes] of [['writeUIntLE',0xabcdef,3],['writeUIntBE',0xabcdef,3],['writeIntLE',-123456,3],['writeIntBE',-123456,3]]) {
    const a=BufferCompat.alloc(8), b=NativeBuffer.alloc(8); a[method](value,1,bytes); b[method](value,1,bytes);
    assert.deepEqual([...a],[...b]);
    const read=method.replace('write','read'); assert.equal(a[read](1,bytes),b[read](1,bytes));
  }
  for (const [write, read, value] of [['writeFloatLE','readFloatLE',Math.PI],['writeDoubleBE','readDoubleBE',Math.E],['writeInt32LE','readInt32LE',-123456]]) {
    const a=BufferCompat.alloc(8), b=NativeBuffer.alloc(8);a[write](value,0);b[write](value,0);assert.deepEqual([...a],[...b]);assert.equal(a[read](0),b[read](0));
  }
});
test('Buffer BigInt 64-bit operations match native Node', {skip: typeof BigInt !== 'function'}, () => {
  for (const [write,read,value] of [['writeBigUInt64LE','readBigUInt64LE',123456789012345n],['writeBigInt64BE','readBigInt64BE',-123456789012345n]]) {
    const a=BufferCompat.alloc(8),b=NativeBuffer.alloc(8);a[write](value);b[write](value);assert.deepEqual([...a],[...b]);assert.equal(a[read](),b[read]());
  }
});
test('ESM EventEmitter preserves once and listener removal semantics', () => {
  const e=new EventEmitter();let n=0;const fn=()=>n++;e.once('tick',fn);e.emit('tick');e.emit('tick');assert.equal(n,1);assert.equal(e.listenerCount('tick'),0);
});
test('Readable preserves queued ordering and emits end after EOF', async () => {
  const r=new Readable({objectMode:true});r.push('a');r.push('b');r.push(null);const out=[];for await(const chunk of r)out.push(chunk);assert.deepEqual(out,['a','b']);
});
test('Writable serializes writes and finishes after callbacks', async () => {
  const seen=[];class Sink extends Writable {_write(chunk,enc,cb){seen.push(String(chunk));setTimeout(cb,1);}}
  const w=new Sink();w.write('a');w.write('b');await new Promise(resolve=>w.end('c',resolve));assert.deepEqual(seen,['a','b','c']);
});
test('Transform and PassThrough deliver chunks in order', async () => {
  const t=new Transform({objectMode:true,transform(chunk,enc,cb){cb(null,String(chunk).toUpperCase());}});const seen=[];t.on('data',v=>seen.push(v));t.write('a');t.write('b');t.push(null);await new Promise(resolve=>t.on('end',resolve));assert.deepEqual(seen,['A','B']);
  const p=new PassThrough({objectMode:true});assert.equal(p.write('x'),true);assert.equal(p.read(),'x');
});


test('Writable applies high-water-mark backpressure and emits drain after queued writes', async () => {
  const seen=[];class SlowSink extends Writable {_write(chunk,enc,cb){seen.push(String(chunk));setTimeout(cb,5);}}
  const w=new SlowSink({highWaterMark:2});let drained=false;w.once('drain',()=>{drained=true;});const accepted=w.write('ab');assert.equal(accepted,false);await new Promise(resolve=>w.end('c',resolve));assert.deepEqual(seen,['ab','c']);assert.equal(drained,true);
});
test('Readable pipe preserves order and ends its destination', async () => {
  const r=new Readable(),seen=[];class Sink extends Writable {_write(c,e,cb){seen.push(String(c));cb();}}
  const sink=new Sink();const finished=new Promise(resolve=>sink.once('finish',resolve));r.pipe(sink);r.push('one');r.push('two');r.push(null);await finished;assert.deepEqual(seen,['one','two']);
});
test('Native ESM package root loads without CommonJS and installs selected stream APIs', async () => {
  const m=await import('../../index.mjs');const target={};const result=m.install({global:target,features:['node.stream','node.buffer']});assert.deepEqual(result.installed,['node.stream','node.buffer']);assert.equal(typeof target.Readable,'function');assert.equal(typeof target.Buffer,'function');
});


test('Duplex shares readable and writable lifecycle events', async () => {
  const { Duplex } = await import('../../src/node/stream-browser.mjs');const seen=[];
  class Echo extends Duplex {_write(chunk,enc,cb){this.push(chunk);cb();}}
  const d=new Echo();d.on('data',v=>seen.push(String(v)));const finished=new Promise(resolve=>d.once('finish',resolve));d.write('duplex');d.end();await finished;assert.deepEqual(seen,['duplex']);
});
test('destroy emits error and close once', async () => {
  const r=new Readable();let errors=0,closes=0;r.on('error',()=>errors++);r.on('close',()=>closes++);r.destroy(new Error('expected'));r.destroy();await new Promise(resolve=>setTimeout(resolve,0));assert.equal(errors,1);assert.equal(closes,1);
});


test('Buffer ArrayBuffer and subarray views share their backing memory like Node', () => {
  const ab=new ArrayBuffer(4);const a=BufferCompat.from(ab);a[0]=91;assert.equal(new Uint8Array(ab)[0],91);
  const view=a.subarray(0,2);view[1]=37;assert.equal(a[1],37);
  const native=NativeBuffer.from(ab);assert.equal(native[0],91);
});


test('CommonJS Buffer receives the same expanded numeric and view behavior', () => {
  const c=CJSBuffer.alloc(8);c.writeBigInt64LE(-123456789n);assert.equal(c.readBigInt64LE(),-123456789n);
  const ab=new ArrayBuffer(3),b=CJSBuffer.from(ab),view=b.subarray(1);view[0]=88;assert.equal(new Uint8Array(ab)[1],88);
});
