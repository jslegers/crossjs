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


test('Iterator.from preserves native helpers and validates iterator protocol results', () => {
  const native = Iterator.from([1, 2]);
  assert.equal(Iterator.from(native), native);
  assert.deepEqual(native.toArray(), [1, 2]);

  const invalidMethod = { [Symbol.iterator]: 1 };
  assert.throws(() => Iterator.from(invalidMethod), TypeError);
  assert.throws(() => Iterator.from({ [Symbol.iterator]() { return 1; } }), TypeError);

  let closed = 0;
  const malformed = {
    next() { return 1; },
    return() { closed++; return { done: true }; }
  };
  const helper = Iterator.from(malformed);
  assert.throws(() => helper.next(), /Iterator result must be an object/);
  assert.equal(closed, 1);
  assert.deepEqual(helper.next(), { value: undefined, done: true });
});

test('Iterator helpers coerce limits and close sources at exhaustion boundaries', () => {
  assert.deepEqual(Iterator.from([1, 2, 3]).take(NaN).toArray(), []);
  assert.deepEqual(Iterator.from([1, 2, 3]).take(Infinity).toArray(), [1, 2, 3]);
  assert.deepEqual(Iterator.from([1, 2, 3]).drop(Infinity).toArray(), []);
  assert.deepEqual(Iterator.from([1, 2, 3]).drop(-0).toArray(), [1, 2, 3]);
  assert.throws(() => Iterator.from([]).take(-Infinity), RangeError);
  assert.throws(() => Iterator.from([]).drop(-1), RangeError);
  assert.throws(() => Iterator.from([]).take(Symbol('limit')), TypeError);

  let closed = 0;
  function* values() {
    try { yield 1; yield 2; yield 3; }
    finally { closed++; }
  }
  assert.deepEqual(Iterator.from(values()).take(2).toArray(), [1, 2]);
  assert.equal(closed, 1);
});

test('map and filter preserve callback indexes and close on callback or iterator errors', () => {
  const mapped = [];
  assert.deepEqual(Iterator.from(['a', 'b', 'c'])
    .map((value, index) => { mapped.push(index); return value + index; })
    .toArray(), ['a0', 'b1', 'c2']);
  assert.deepEqual(mapped, [0, 1, 2]);

  const filtered = [];
  assert.deepEqual(Iterator.from([2, 3, 4])
    .filter((value, index) => { filtered.push(index); return value % 2 === 0; })
    .toArray(), [2, 4]);
  assert.deepEqual(filtered, [0, 1, 2]);

  let closed = 0;
  const source = {
    next() { return { value: 1, done: false }; },
    return() { closed++; return { done: true }; }
  };
  assert.throws(() => Iterator.from(source).map(() => { throw new Error('map callback'); }).next(), /map callback/);
  assert.equal(closed, 1);

  const invalid = {
    next() { return null; },
    return() { closed++; return { done: true }; }
  };
  assert.throws(() => Iterator.from(invalid).filter(() => true).next(), /Iterator result must be an object/);
  assert.equal(closed, 2);
});

test('flatMap closes active iterators on mapping and inner iteration failures', () => {
  let outerClosed = 0;
  function* outer() {
    try { yield 1; yield 2; }
    finally { outerClosed++; }
  }
  assert.throws(() => Iterator.from(outer()).flatMap(() => null).next(), TypeError);
  assert.equal(outerClosed, 1);

  let innerClosed = 0;
  const inner = {
    next() { throw new Error('inner failure'); },
    return() { innerClosed++; return { done: true }; }
  };
  outerClosed = 0;
  assert.throws(() => Iterator.from(outer()).flatMap(() => inner).next(), /inner failure/);
  assert.equal(innerClosed, 1);
  assert.equal(outerClosed, 1);
});

test('terminal helpers close on abrupt completion and preserve short-circuit indexes', () => {
  let closed = 0;
  function* values() {
    try { yield 2; yield 4; yield 6; }
    finally { closed++; }
  }
  const someIndexes = [];
  assert.equal(Iterator.from(values()).some((value, index) => {
    someIndexes.push(index);
    return value === 4;
  }), true);
  assert.deepEqual(someIndexes, [0, 1]);
  assert.equal(closed, 1);

  const everyIndexes = [];
  assert.equal(Iterator.from([2, 3, 4]).every((value, index) => {
    everyIndexes.push(index);
    return value % 2 === 0;
  }), false);
  assert.deepEqual(everyIndexes, [0, 1]);

  const findIndexes = [];
  assert.equal(Iterator.from([3, 5, 7]).find((value, index) => {
    findIndexes.push(index);
    return value === 5;
  }), 5);
  assert.deepEqual(findIndexes, [0, 1]);

  assert.throws(() => Iterator.from(values()).some(() => { throw new Error('some callback'); }), /some callback/);
  assert.equal(closed, 2);
  assert.throws(() => Iterator.from(values()).every(() => { throw new Error('every callback'); }), /every callback/);
  assert.equal(closed, 3);
  assert.throws(() => Iterator.from(values()).find(() => { throw new Error('find callback'); }), /find callback/);
  assert.equal(closed, 4);
});

test('toArray, forEach and reduce close iterators when next or callbacks throw', () => {
  let closed = 0;
  const broken = {
    next() { throw new Error('next failure'); },
    return() { closed++; return { done: true }; }
  };
  assert.throws(() => Iterator.from(broken).toArray(), /next failure/);
  assert.equal(closed, 1);

  const callbackSource = () => ({
    next() { return { value: 1, done: false }; },
    return() { closed++; return { done: true }; }
  });
  assert.throws(() => Iterator.from(callbackSource()).forEach(() => { throw new Error('forEach callback'); }), /forEach callback/);
  assert.equal(closed, 2);
  assert.throws(() => Iterator.from(callbackSource()).reduce(() => { throw new Error('reduce callback'); }, 0), /reduce callback/);
  assert.equal(closed, 3);
  assert.throws(() => Iterator.from({ next() { return { done: true }; } }).reduce((a, b) => a + b), /empty iterator/);
});

test('iterator closing preserves the original error and validates return records', () => {
  const original = new Error('original');
  const source = {
    next() { throw original; },
    return() { throw new Error('close failure'); }
  };
  assert.throws(() => Iterator.from(source).next(), error => error === original);

  const invalidReturn = {
    next() { return { value: 1, done: false }; },
    return() { return 1; }
  };
  const helper = Iterator.from(invalidReturn);
  assert.throws(() => helper.return(), /Iterator return result must be an object/);
  assert.deepEqual(helper.next(), { value: undefined, done: true });
});

test('install fills missing methods on partial native Iterator implementations', () => {
  function PartialIterator() {}
  PartialIterator.from = function () { return 'kept'; };
  PartialIterator.prototype.map = function () { return 'kept-map'; };
  const partial = PartialIterator;
  const target = { Iterator: partial };
  assert.equal(install(target), partial);
  assert.equal(partial.from(), 'kept');
  assert.equal(partial.prototype.map(), 'kept-map');
  assert.equal(typeof partial.prototype.filter, 'function');
  assert.equal(typeof partial.prototype.flatMap, 'function');
  assert.equal(typeof partial.prototype.find, 'function');
  assert.equal(detect(target), true);
  assert.equal(partial.prototype.filter.call(Iterator.from([1, 2]), value => value > 1).toArray()[0], 2);
});
