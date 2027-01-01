import test from 'node:test';
import assert from 'node:assert/strict';
import { Arrays, zip, zipToObject, indexOf, lastIndexOf, contains, forEach, sortXY } from '../../src/util/array.mjs';

test('Arrays.sort sorts the full array or a selected range in place', () => {
  const values = [9, 4, 3, 8, 1];
  assert.equal(Arrays.sort(values, 1, 4), values);
  assert.deepEqual(values, [9, 3, 4, 8, 1]);
  Arrays.sort(values, (a, b) => a - b);
  assert.deepEqual(values, [1, 3, 4, 8, 9]);
});

test('Arrays.sort accepts Java-style comparator objects and validates ranges', () => {
  const values = [3, 1, 2];
  Arrays.sort(values, 0, 3, { compare: (a, b) => a - b });
  assert.deepEqual(values, [1, 2, 3]);
  assert.throws(() => Arrays.sort(values, -1, 2), RangeError);
});

test('Arrays.asList creates an independent iterable ArrayList', () => {
  const list = Arrays.asList([1, 2]);
  assert.deepEqual([...list], [1, 2]);
  list.add(3);
  assert.deepEqual(list.toArray(), [1, 2, 3]);
});

test('zip preserves row pairing across iterable inputs and zipToObject exposes short-array gaps', () => {
  assert.deepEqual(zip([1, 2], new Set(['a', 'b'])), [[1, 'a'], [2, 'b']]);
  const result = zipToObject(['first', 'second'], [10]);
  assert.equal(Object.getPrototypeOf(result), null);
  assert.equal(result.first, 10);
  assert.equal(result.second, undefined);
  assert.equal(zipToObject(['a', 'b'], (key, index) => key + index).b, 'b1');
  assert.equal(zipToObject(['a', 'b'], 7).b, 7);
});
test('iterable-or-array-like helpers accept plain array-like objects and preserve forEach source', () => {
  const source = { 0: 'alpha', 1: 'beta', length: 2 };
  assert.equal(indexOf(source, 'beta'), 1);
  assert.equal(lastIndexOf(source, 'alpha'), 0);
  assert.equal(contains(source, 'beta'), true);
  const visited = [];
  assert.equal(forEach(source, (value, index, original) => {
    assert.equal(original, source);
    visited.push([value, index]);
  }), source);
  assert.deepEqual(visited, [['alpha', 0], ['beta', 1]]);
});

test('x/y series helpers accept iterable coordinates and return materialized arrays', () => {
  assert.deepEqual(sortXY({ x: new Set([2, 1]), y: new Set(['b', 'a']) }), { x: [1, 2], y: ['a', 'b'] });
});
