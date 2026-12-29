import test from 'node:test';
import assert from 'node:assert/strict';
import { Arrays } from '../../src/util/arrays.mjs';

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
