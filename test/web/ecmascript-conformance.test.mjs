import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import arrayAt from '../../modules/es/array-at.mjs';
import toReversed from '../../modules/es/array-to-reversed.mjs';
import toSorted from '../../modules/es/array-to-sorted.mjs';
import toSpliced from '../../modules/es/array-to-spliced.mjs';
import arrayWith from '../../modules/es/array-with.mjs';
import objectGroupBy from '../../modules/es/object-group-by.mjs';
import mapGroupBy from '../../modules/es/map-group-by.mjs';
import promiseTry from '../../modules/es/promise-try.mjs';
import replaceAll from '../../modules/es/string-replace-all.mjs';
import cjsObjectGroupBy from '../../modules/es/object-group-by.cjs';
import cjsMapGroupBy from '../../modules/es/map-group-by.cjs';
import cjsPromiseTry from '../../modules/es/promise-try.cjs';

test('Array.prototype.at fallback follows ToIntegerOrInfinity and generic receiver semantics', () => {
  assert.equal(arrayAt.at.call({ 0: 'a', 1: 'b', length: 2 }, -1), 'b');
  assert.equal(arrayAt.at.call([1, 2], NaN), 1);
  assert.equal(arrayAt.at.call([1, 2], Infinity), undefined);
  assert.equal(arrayAt.at.call([1, 2], -Infinity), undefined);
  assert.throws(() => arrayAt.at.call(null, 0), TypeError);
  assert.throws(() => arrayAt.at.call([1], 1n), TypeError);
});

test('immutable array helpers preserve holes as undefined and do not mutate inputs', () => {
  const sparse = [, 2, , 1];
  const reversed = toReversed.toReversed(sparse);
  assert.deepEqual(reversed, [1, undefined, 2, undefined]);
  assert.deepEqual(toSorted.toSorted(sparse), [1, 2, undefined, undefined]);
  assert.deepEqual(toSpliced.toSpliced([1, 2, 3], 1, 1, 'x', 'y'), [1, 'x', 'y', 3]);
  assert.deepEqual(arrayWith.withIndex([1, 2, 3], -1, 9), [1, 2, 9]);
  assert.deepEqual(sparse, [, 2, , 1]);
  assert.throws(() => arrayWith.withIndex([1], 1, 0), RangeError);
  assert.throws(() => toReversed.toReversed(null), TypeError);
  assert.throws(() => toReversed.toReversed({ 0: 'x', length: 1n }), TypeError);
  assert.throws(() => toSorted.toSorted({ 0: 'x', length: 1n }), TypeError);
  assert.throws(() => toSpliced.toSpliced([1], 0n, 0), TypeError);
  assert.throws(() => arrayWith.withIndex([1], 0n, 2), TypeError);
});

test('groupBy helpers handle dangerous property names, indices and realm constructors', () => {
  const grouped = objectGroupBy.groupBy(['__proto__', 'x', '__proto__'], (v, i) => i === 1 ? 'x' : v);
  assert.equal(Object.getPrototypeOf(grouped), null);
  assert.deepEqual(grouped.__proto__, ['__proto__', '__proto__']);
  assert.deepEqual(grouped.x, ['x']);
  const symbolKey = Symbol('group');
  const symbolGroups = objectGroupBy.groupBy([1], () => symbolKey);
  assert.deepEqual(symbolGroups[symbolKey], [1]);
  const wrappedSymbol = Object(symbolKey);
  assert.deepEqual(objectGroupBy.groupBy([2], () => wrappedSymbol)[symbolKey], [2]);
  const key = {};
  const mapped = mapGroupBy.groupBy([key, key, 1], v => v);
  assert.deepEqual(mapped.get(key), [key, key]);
  assert.deepEqual(mapped.get(1), [1]);
  assert.throws(() => objectGroupBy.groupBy([], null), TypeError);
  assert.throws(() => mapGroupBy.groupBy(null, () => 1), TypeError);

  const realm = vm.runInNewContext('({ Object, Map })');
  cjsObjectGroupBy.install(realm);
  cjsMapGroupBy.install(realm);
  const realmObject = realm.Object.groupBy([1, 2], n => n % 2);
  const realmMap = realm.Map.groupBy([1, 2], n => n % 2);
  assert.equal(Object.getPrototypeOf(realmObject), null);
  assert.ok(realmMap instanceof realm.Map);
  assert.deepEqual(Array.from(realmMap.get(1)), [1]);
});

test('Promise.try calls synchronously, assimilates values and rejects thrown errors', async () => {
  let called = false;
  const p = promiseTry.promiseTry(() => { called = true; return 42; });
  assert.equal(called, true, 'callback must run before Promise.try returns');
  assert.equal(await p, 42);
  await assert.rejects(promiseTry.promiseTry(() => { throw new Error('sync failure'); }), /sync failure/);
  // Per spec a non-callable callback rejects the returned promise; it does not throw.
  await assert.rejects(promiseTry.promiseTry(null), TypeError);
  class DerivedPromise extends Promise {}
  const derived = promiseTry.promiseTry.call(DerivedPromise, () => 7);
  assert.ok(derived instanceof DerivedPromise);
  assert.equal(await derived, 7);

  let cjsCalled = false;
  const cjs = cjsPromiseTry.promiseTry(() => { cjsCalled = true; return 'cjs'; });
  assert.equal(cjsCalled, true);
  assert.equal(await cjs, 'cjs');
});

test('replaceAll fallback handles empty search, substitutions, callbacks and regex guards', () => {
  const fn = replaceAll.replaceAll;
  assert.equal(fn.call('abc', '', '-'), '-a-b-c-');
  assert.equal(fn.call('a-a', 'a', '$`:$&:$\''), 'a-a'.replaceAll('a', '$`:$&:$\''));
  assert.equal(fn.call('aba', /a/g, 'x'), 'xbx');
  assert.throws(() => fn.call('aba', /a/, 'x'), TypeError);
  assert.equal(fn.call('aba', 'a', (match, index, source) => `${index}:${source}`), '0:abab2:aba');
});

test('installed descriptors are non-enumerable and installers preserve existing natives', () => {
  const target = vm.runInNewContext('({ Array, Object, Map, Promise, String })');
  const original = target.Array.prototype.toReversed;
  toReversed.install(target);
  toSorted.install(target);
  toSpliced.install(target);
  arrayWith.install(target);
  objectGroupBy.install(target);
  mapGroupBy.install(target);
  promiseTry.install(target);
  replaceAll.install(target);
  // Older hosts have no native to preserve.
  if (original) assert.equal(target.Array.prototype.toReversed, original);
  else assert.equal(typeof target.Array.prototype.toReversed, 'function');
  assert.equal(Object.getOwnPropertyDescriptor(target.Array.prototype, 'with').enumerable, false);
  assert.equal(Object.getOwnPropertyDescriptor(target.Object, 'groupBy').enumerable, false);
  assert.equal(Object.getOwnPropertyDescriptor(target.Map, 'groupBy').enumerable, false);
  assert.equal(Object.getOwnPropertyDescriptor(target.Promise, 'try').enumerable, false);
});
