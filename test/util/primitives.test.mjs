import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../../src/util/primitives/index.mjs';
import * as foundationPrimitives from '../../src/foundation/primitives/index.mjs';
import * as util from '../../src/util/index.mjs';
import * as utilBrowser from '../../src/util/index-browser.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
test('legacy util primitive facade is the foundation-owned implementation',()=>{
  const foundationCjs = require('../../src/foundation/primitives/index.cjs');
  const legacyCjs = require('../../src/util/primitives/index.cjs');
  assert.strictEqual(p.Option, foundationPrimitives.Option);
  assert.strictEqual(p.ByteSpan, foundationPrimitives.ByteSpan);
  assert.strictEqual(legacyCjs, foundationCjs);
  assert.strictEqual(p.default, foundationPrimitives.default);
});
test('Option distinguishes none from some(undefined)',()=>{assert.equal(p.Option.some(undefined).isSome,true);assert.equal(p.Option.none().isSome,false);assert.equal(p.optionMap(p.Option.some(2),x=>x*3).value,6);assert.equal(p.optionFlatMap(p.Option.some(2),x=>p.Option.some(x+1)).value,3);assert.equal(p.optionOrElse(p.Option.none(),9),9);});
test('Result preserves arbitrary errors and validates chaining',()=>{const e={code:'x'};assert.equal(p.resultMap(p.Result.err(e),x=>x).error,e);assert.equal(p.resultAndThen(p.Result.ok(2),x=>p.Result.ok(x+1)).value,3);assert.throws(()=>p.resultAndThen(p.Result.ok(1),()=>null),TypeError);});
test('Variant has a tagged immutable value',()=>{const x=p.variant('point',{x:1});assert.equal(p.isVariant(x,'point'),true);assert.equal(p.isVariant(x,'line'),false);});
test('ByteSpan preserves offsets and makes copying explicit',()=>{const a=new Uint8Array([0,1,2,3]);const s=p.ByteSpan.from(a.subarray(1,3));assert.equal(s.byteOffset,1);const c=s.copy();a[1]=8;assert.equal(s.toUint8Array()[0],8);assert.equal(c.toUint8Array()[0],1);});
test('BitSet bounds and boolean operations',()=>{const x=p.BitSet.allocate(35).set(0).set(31).set(34);assert.equal(x.count(),3);assert.deepEqual([...x.toUint8Array()],[1,0,0,128,4]);assert.equal(x.not().count(),32);assert.throws(()=>x.get(35),RangeError);});
test('Range is half-open and Slice normalizes negative steps',()=>{assert.deepEqual(new p.Range(1,6,2).toArray(),[1,3,5]);assert.deepEqual(new p.Slice(null,null,-1).normalize(4),{start:3,stop:-1,step:-1,length:4});});
test('Interval closure is explicit',()=>{const x=new p.Interval(0,1,{closed:'left'});assert.equal(x.contains(0),true);assert.equal(x.contains(1),false);});
test('checked arithmetic returns Result on overflow',()=>{assert.equal(p.checkedAdd(120,7,'int8').value,127);assert.equal(p.checkedAdd(120,8,'int8').isOk,false);assert.equal(p.checkedSubtract(0,1,'uint8').isOk,false);assert.equal(p.checkedMultiply(12,12,'int8').isOk,false);assert.equal(p.checkedCast(128,'uint8clamped').isOk,true);});
test('enumerate and zip are lazy and close iterators',()=>{assert.deepEqual([...p.enumerate(['a','b'],4)],[[4,'a'],[5,'b']]);assert.deepEqual([...p.zipIterables([1,2],['a'])],[[1,'a']]);let closed=false;const x={[Symbol.iterator](){return{next(){return{value:1,done:false}},return(){closed=true;return{done:true}}}}};const it=p.zipIterables(x,[1]);it.next();it.return();assert.equal(closed,true);});

test('root CJS and ESM util entries expose primitives without shadowing existing some',()=>{
  const cjs = require('../../src/util/index.cjs');
  assert.equal(typeof util.Option.some,'function');
  assert.equal(typeof cjs.Option.some,'function');
  assert.equal(typeof utilBrowser.Option.some,'function');
  assert.equal(typeof util.some,'function');
  assert.equal(typeof cjs.some,'function');
});
test('zip closes iterators already acquired when a later input is invalid',()=>{
  let closed = false;
  const first = { [Symbol.iterator]() { return { next() { return { value: 1, done: false }; }, return() { closed = true; return { done: true }; } }; } };
  assert.throws(()=>[...p.zipIterables(first, {})],TypeError);
  assert.equal(closed,true);
});
test('ByteSpan.from preserves DataView byte windows and explicit copy ownership',()=>{
  const buffer = new ArrayBuffer(8);
  const bytes = new Uint8Array(buffer);
  bytes.set([0,1,2,3,4,5,6,7]);
  const view = new DataView(buffer, 2, 3);
  const borrowed = p.ByteSpan.from(view);
  const owned = p.ByteSpan.from(view, { copy: true });
  assert.equal(borrowed.byteOffset, 2);
  assert.equal(borrowed.byteLength, 3);
  assert.deepEqual([...borrowed.toUint8Array()], [2,3,4]);
  assert.equal(owned.ownership, 'owned');
  bytes[2] = 9;
  assert.equal(borrowed.toUint8Array()[0], 9);
  assert.equal(owned.toUint8Array()[0], 2);
});
test('ByteSpan.slice clamps negative bounds and retains borrowed-view semantics',()=>{
  const bytes = new Uint8Array([0,1,2,3,4]);
  const span = p.ByteSpan.from(bytes);
  const slice = span.slice(-3, -1);
  assert.deepEqual([...slice.toUint8Array()], [2,3]);
  assert.equal(slice.ownership, 'borrowed');
  bytes[2] = 9;
  assert.equal(slice.toUint8Array()[0], 9);
});
test('ByteSpan.slice clamps out-of-range and inverted bounds to empty borrowed views',()=>{
  const span = p.ByteSpan.from(new Uint8Array([0,1,2,3,4]));
  const pastEnd = span.slice(9, 12);
  assert.equal(pastEnd.byteLength, 0);
  assert.equal(pastEnd.byteOffset, 5);
  assert.equal(pastEnd.ownership, 'borrowed');
  const inverted = span.slice(4, 2);
  assert.equal(inverted.byteLength, 0);
  assert.equal(inverted.byteOffset, 4);
  assert.equal(inverted.ownership, 'borrowed');
});
test('ByteSpan.slice rejects non-integer bounds',()=>{
  const span = p.ByteSpan.from(new Uint8Array([0,1,2]));
  assert.throws(()=>span.slice(0.5, 2), TypeError);
  assert.throws(()=>span.slice(0, 1.5), TypeError);
});
test('ByteSpan.slice offsets are relative to the borrowed span view',()=>{
  const bytes = new Uint8Array([0,1,2,3,4,5]);
  const span = p.ByteSpan.from(bytes.subarray(2, 5));
  const slice = span.slice(1, 3);
  assert.deepEqual([...slice.toUint8Array()], [3,4]);
  assert.equal(slice.byteOffset, 3);
  assert.equal(slice.ownership, 'borrowed');
});
test('ByteSpan.slice defaults to the span end and keeps the view borrowed',()=>{
  const bytes = new Uint8Array([0,1,2,3]);
  const span = p.ByteSpan.from(bytes.subarray(1, 4));
  const slice = span.slice(1);
  assert.deepEqual([...slice.toUint8Array()], [2,3]);
  bytes[2] = 9;
  assert.equal(slice.toUint8Array()[0], 9);
  assert.equal(slice.ownership, 'borrowed');
});
test('ByteSpan preserves zero-length subviews and their byte offsets',()=>{
  const bytes = new Uint8Array([0,1,2]);
  const span = p.ByteSpan.from(bytes.subarray(2, 2));
  assert.equal(span.byteLength, 0);
  assert.equal(span.byteOffset, 2);
  const slice = span.slice();
  assert.equal(slice.byteLength, 0);
  assert.equal(slice.byteOffset, 2);
  assert.equal(slice.ownership, 'borrowed');
});
test('ByteSpan negative slice bounds are relative to a nonzero-offset view',()=>{
  const bytes = new Uint8Array([0,1,2,3,4,5]);
  const span = p.ByteSpan.from(bytes.subarray(2, 5));
  const slice = span.slice(-2, -1);
  assert.deepEqual([...slice.toUint8Array()], [3]);
  assert.equal(slice.byteOffset, 3);
  assert.equal(slice.ownership, 'borrowed');
});
test('BitSet.clone creates an independent snapshot',()=>{
  const source = p.BitSet.allocate(34).set(1).set(33);
  const clone = source.clone();
  source.set(1, false).set(2);
  assert.equal(clone.get(1), true);
  assert.equal(clone.get(2), false);
  assert.equal(clone.get(33), true);
  assert.equal(clone.count(), 2);
});

test('ByteSpan.slice clamps both negative and oversized bounds to the full span',()=>{
  const bytes = new Uint8Array([0,1,2,3]);
  const span = p.ByteSpan.from(bytes.subarray(1, 3));
  const slice = span.slice(-20, 20);
  assert.deepEqual([...slice.toUint8Array()], [1,2]);
  assert.equal(slice.byteOffset, 1);
  assert.equal(slice.byteLength, 2);
  assert.equal(slice.ownership, 'borrowed');
  bytes[1] = 9;
  assert.equal(slice.toUint8Array()[0], 9);
});
