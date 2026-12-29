'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { Iterator, detect, install } = require('../../modules/es/iterator-helpers.cjs');

test('CommonJS Iterator.from handles iterables, bare iterators and validation', () => {
  assert.deepEqual(Iterator.from([1, 2, 3]).toArray(), [1, 2, 3]);
  const existing = Iterator.from([4, 5]);
  assert.equal(Iterator.from(existing), existing);
  let current = 0;
  const bare = { next() { return current < 2 ? { value: ++current, done: false } : { done: true }; } };
  assert.deepEqual(Iterator.from(bare).toArray(), [1, 2]);
  assert.throws(() => Iterator.from(null), TypeError);
  assert.throws(() => Iterator.from({ next: 1 }), TypeError);
  assert.throws(() => Iterator.prototype.map.call([1, 2], value => value), TypeError);
  assert.throws(() => Iterator.prototype.toArray.call({ next() { return 1; } }), TypeError);
  assert.throws(() => new Iterator(), TypeError);
});

test('CommonJS iterator transforms preserve lazy ordering and limit coercion', () => {
  assert.deepEqual(Iterator.from([1, 2, 3, 4]).map(x => x * 2).filter(x => x > 2).drop(1).take(2).toArray(), [6, 8]);
  assert.deepEqual(Iterator.from([1, 2]).flatMap(x => [x, x * 10]).toArray(), [1, 10, 2, 20]);
  assert.deepEqual(Iterator.from([1, 2, 3]).take('2').toArray(), [1, 2]);
  assert.deepEqual(Iterator.from([1, 2, 3]).drop(1.5).toArray(), [2, 3]);
  assert.deepEqual(Iterator.from([1, 2]).take(0).toArray(), []);
  assert.deepEqual(Iterator.from([1, 2]).take(Infinity).toArray(), [1, 2]);
  assert.throws(() => Iterator.from([]).take(-1), RangeError);
  assert.throws(() => Iterator.from([]).drop(-Infinity), RangeError);
  assert.throws(() => Iterator.from([]).map(null), TypeError);
  assert.throws(() => Iterator.from([]).filter(null), TypeError);
  assert.throws(() => Iterator.from([]).flatMap(null), TypeError);
});

test('CommonJS terminal helpers cover reduction and predicate results', () => {
  assert.equal(Iterator.from([1, 2, 3]).reduce((a, b) => a + b), 6);
  assert.equal(Iterator.from([1, 2, 3]).reduce((a, b) => a + b, 10), 16);
  assert.throws(() => Iterator.from([]).reduce((a, b) => a + b), TypeError);
  const seen = [];
  Iterator.from(['a', 'b']).forEach((value, index) => seen.push([value, index]));
  assert.deepEqual(seen, [['a', 0], ['b', 1]]);
  assert.equal(Iterator.from([1, 2, 3]).some(x => x === 2), true);
  assert.equal(Iterator.from([1, 2, 3]).some(x => x > 9), false);
  assert.equal(Iterator.from([1, 2, 3]).every(x => x > 0), true);
  assert.equal(Iterator.from([1, 2, 3]).every(x => x < 3), false);
  assert.equal(Iterator.from([1, 2, 3]).find(x => x > 1), 2);
  assert.equal(Iterator.from([1, 2, 3]).find(x => x > 9), undefined);
});

test('CommonJS iterator closing covers early exits, abrupt callbacks and nested flatMap', () => {
  let closed = 0;
  function* values() { try { yield 1; yield 2; yield 3; } finally { closed++; } }
  assert.equal(Iterator.from(values()).some(x => x === 1), true);
  assert.equal(closed, 1);
  assert.throws(() => Iterator.from(values()).map(() => { throw new Error('map'); }).next(), /map/);
  assert.equal(closed, 2);
  assert.throws(() => Iterator.from(values()).filter(() => { throw new Error('filter'); }).next(), /filter/);
  assert.equal(closed, 3);
  assert.throws(() => Iterator.from(values()).forEach(() => { throw new Error('forEach'); }), /forEach/);
  assert.equal(closed, 4);
  assert.throws(() => Iterator.from(values()).reduce(() => { throw new Error('reduce'); }, 0), /reduce/);
  assert.equal(closed, 5);
  assert.throws(() => Iterator.from(values()).every(() => { throw new Error('every'); }), /every/);
  assert.equal(closed, 6);
  assert.throws(() => Iterator.from(values()).find(() => { throw new Error('find'); }), /find/);
  assert.equal(closed, 7);
  let innerClosed = 0, outerClosed = 0;
  function* inner() { try { yield 'a'; yield 'b'; } finally { innerClosed++; } }
  function* outer() { try { yield 1; yield 2; } finally { outerClosed++; } }
  const flattened = Iterator.from(outer()).flatMap(() => inner());
  assert.deepEqual(flattened.next(), { value: 'a', done: false });
  flattened.return();
  assert.equal(innerClosed, 1);
  assert.equal(outerClosed, 1);
});

test('CommonJS Iterator installation preserves existing methods and detects support', () => {
  const target = {};
  assert.equal(detect(target), false);
  const Native = install(target);
  assert.equal(target.Iterator, Native);
  assert.equal(detect(target), true);
  assert.deepEqual(Native.from([2, 3]).map(x => x + 1).toArray(), [3, 4]);
  const existingMap = function () {};
  const existing = { from() {}, prototype: { map: existingMap } };
  const realm = { Iterator: existing };
  install(realm);
  assert.equal(realm.Iterator, existing);
  assert.equal(existing.prototype.map, existingMap);
});
