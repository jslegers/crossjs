import test from 'node:test';
import assert from 'node:assert/strict';
import { NDArray } from '../../src/util/nd-array.mjs';

test('NDArray creates typed storage and reads/writes by multidimensional index', () => {
  const values = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3], { dtype: 'float32' });
  assert.equal(values.dtype, 'float32');
  assert.equal(values.get(1, 2), 6);
  values.set(9, 0, 1);
  assert.deepEqual(values.toArray(), [[1, 9, 3], [4, 5, 6]]);
});

test('transpose and slice are zero-copy views', () => {
  const values = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3]);
  const transposed = values.transpose();
  assert.deepEqual(transposed.toArray(), [[1, 4], [2, 5], [3, 6]]);
  transposed.set(10, 0, 1);
  assert.equal(values.get(1, 0), 10);
  assert.deepEqual(values.slice(1, 1, 3).toArray(), [[2, 3], [5, 6]]);
});

test('reshape preserves element count and rejects non-contiguous views', () => {
  const values = NDArray.from([[1, 2], [3, 4]], [2, 2]);
  assert.deepEqual(values.reshape([4]).toArray(), [1, 2, 3, 4]);
  assert.throws(() => values.transpose().reshape([4]), TypeError);
});

test('broadcast views expose repeated values but are read-only', () => {
  const values = NDArray.from([2, 3, 4], [3]);
  const broadcast = values.broadcastTo([2, 3]);
  assert.deepEqual(broadcast.toArray(), [[2, 3, 4], [2, 3, 4]]);
  assert.throws(() => broadcast.set(8, 0, 0), TypeError);
});

test('constructors validate shapes, indices, and dtype', () => {
  assert.throws(() => NDArray.zeros([-1]), RangeError);
  assert.throws(() => NDArray.zeros([2], { dtype: 'complex64' }), TypeError);
  assert.throws(() => NDArray.from([1, 2], [3]), RangeError);
  assert.throws(() => NDArray.from([1, 2], [2]).get(2), RangeError);
  assert.deepEqual(NDArray.from(new Float32Array([3, 4]), [2]).toArray(), [3, 4]);
});

test('broadcast views validate their reachable storage rather than logical element count', () => {
  const values = NDArray.from([2, 3, 4], [3]);
  const broadcast = values.broadcastTo([2, 3]);
  assert.deepEqual(broadcast.strides, [0, 1]);
  assert.equal(broadcast.get(1, 2), 4);
  // A zero stride repeats valid storage; stride 2 makes the last element unreachable.
  assert.throws(() => new NDArray(new Float32Array([1, 2]), [2, 2], { strides: [0, 2] }), RangeError);
});
