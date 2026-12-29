import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Iterator, detect, install } from '../../modules/es/iterator-helpers.mjs';
const require = createRequire(import.meta.url);
const cjs = require('../../modules/es/iterator-helpers.cjs');

test('Iterator.from wraps iterables and bare iterator records', () => {
  assert.deepEqual(Iterator.from([1, 2, 3]).toArray(), [1, 2, 3]);
  let value = 0;
  const bare = { next() { return value < 2 ? { value: ++value, done: false } : { done: true }; } };
  assert.deepEqual(Iterator.from(bare).toArray(), [1, 2]);
  assert.throws(() => Iterator.from(null), TypeError);
  assert.throws(() => Iterator.from({ next: 1 }), TypeError);
  assert.throws(() => Iterator.prototype.map.call([1, 2], value => value), TypeError);
  assert.throws(() => Iterator.prototype.toArray.call({ next() { return 1; } }), TypeError);
  assert.throws(() => new Iterator(), TypeError);
});

test('map, filter, take, drop and flatMap compose lazily', () => {
  const calls = [];
  const result = Iterator.from([1, 2, 3, 4])
    .map((value, index) => { calls.push(index); return value * 2; })
    .filter(value => value > 2)
    .drop(1)
    .take(2)
    .toArray();
  assert.deepEqual(result, [6, 8]);
  assert.deepEqual(calls, [0, 1, 2, 3]);
  assert.deepEqual(Iterator.from([1, 2]).flatMap(value => [value, value * 10]).toArray(), [1, 10, 2, 20]);
  assert.deepEqual(Iterator.from([1, 2]).take(0).toArray(), []);
  assert.deepEqual(Iterator.from([1, 2, 3]).take('2').toArray(), [1, 2]);
  assert.deepEqual(Iterator.from([1, 2, 3]).drop('1').toArray(), [2, 3]);
  assert.throws(() => Iterator.from([]).take(-1), RangeError);
  assert.deepEqual(Iterator.from([1, 2, 3]).drop(1.5).toArray(), [2, 3]);
  assert.throws(() => Iterator.from([]).map(null), TypeError);
});

test('terminal helpers implement reduce, forEach, some, every and find', () => {
  assert.equal(Iterator.from([1, 2, 3]).reduce((sum, value) => sum + value), 6);
  assert.equal(Iterator.from([1, 2, 3]).reduce((sum, value) => sum + value, 10), 16);
  assert.throws(() => Iterator.from([]).reduce((a, b) => a + b), TypeError);
  const seen = [];
  Iterator.from(['a', 'b']).forEach((value, index) => seen.push([value, index]));
  assert.deepEqual(seen, [['a', 0], ['b', 1]]);
  assert.equal(Iterator.from([1, 2, 3]).some(value => value === 2), true);
  assert.equal(Iterator.from([1, 2, 3]).every(value => value > 0), true);
  assert.equal(Iterator.from([1, 2, 3]).find(value => value > 1), 2);
  assert.equal(Iterator.from([1]).find(() => false), undefined);
});

test('early termination and callback errors close upstream iterators', () => {
  let closed = 0;
  function* values() { try { yield 1; yield 2; yield 3; } finally { closed++; } }
  assert.equal(Iterator.from(values()).some(value => value === 1), true);
  assert.equal(closed, 1);
  assert.throws(() => Iterator.from(values()).map(() => { throw new Error('callback'); }).next(), /callback/);
  assert.equal(closed, 2);
  assert.throws(() => Iterator.from(values()).forEach(() => { throw new Error('forEach'); }), /forEach/);
  assert.equal(closed, 3);
});

test('flatMap helper return closes both the active inner and outer iterators', () => {
  let innerClosed = 0, outerClosed = 0;
  function* inner() { try { yield 'x'; yield 'y'; } finally { innerClosed++; } }
  function* outer() { try { yield 1; yield 2; } finally { outerClosed++; } }
  const helper = Iterator.from(outer()).flatMap(() => inner());
  assert.deepEqual(helper.next(), { value: 'x', done: false });
  helper.return();
  assert.equal(innerClosed, 1);
  assert.equal(outerClosed, 1);
});

test('install augments an isolated global without replacing existing methods', () => {
  const target = {};
  assert.equal(detect(target), false);
  const Native = install(target);
  assert.equal(target.Iterator, Native);
  assert.deepEqual(Native.from([2, 3]).map(value => value + 1).toArray(), [3, 4]);
  assert.equal(detect(target), true);
  const existing = { from() { return 'native'; }, prototype: {} };
  const existingMap = function () {};
  existing.prototype.map = existingMap;
  const other = { Iterator: existing };
  install(other);
  assert.equal(other.Iterator, existing);
  assert.equal(existing.prototype.map, existingMap);
});

test('CommonJS and ESM iterator helper exports stay in parity', () => {
  assert.deepEqual(cjs.Iterator.from([1, 2, 3]).filter(value => value > 1).toArray(), [2, 3]);
  assert.deepEqual(Iterator.from([1, 2, 3]).filter(value => value > 1).toArray(), [2, 3]);
  assert.equal(typeof cjs.install, typeof install);
  assert.equal(typeof cjs.detect, typeof detect);
});
