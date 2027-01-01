import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const CjsNDArray = require('../../src/util/nd-array.cjs').NDArray;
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

test('axis reductions support strided views and keepdims', () => {
  const values = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3]);
  assert.deepEqual(values.sum(0).toArray(), [5, 7, 9]);
  assert.deepEqual(values.sum(1).toArray(), [6, 15]);
  assert.deepEqual(values.mean(0).toArray(), [2.5, 3.5, 4.5]);
  assert.deepEqual(values.min(1, { keepdims: true }).toArray(), [[1], [4]]);
  assert.deepEqual(values.max(0, { keepdims: true }).toArray(), [[4, 5, 6]]);
  assert.deepEqual(values.transpose().sum(1).toArray(), [5, 7, 9]);
  assert.equal(values.sum(), 21);
  assert.deepEqual(NDArray.zeros([2, 0]).sum(1).toArray(), [0, 0]);
  assert.ok(Number.isNaN(NDArray.zeros([2, 0]).mean(1).get(0)));
  assert.throws(() => values.sum(2), RangeError);
});

test('matrix multiplication handles transposed and sliced storage views', () => {
  const left = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3]);
  const right = NDArray.from([[7, 8], [9, 10], [11, 12]], [3, 2]);
  assert.deepEqual(left.matmul(right).toArray(), [[58, 64], [139, 154]]);
  assert.deepEqual(left.matmul(right.transpose().transpose()).toArray(), [[58, 64], [139, 154]]);
  const transposedOperand = NDArray.from([[7, 9, 11], [8, 10, 12]], [2, 3]).transpose();
  assert.deepEqual(left.matmul(transposedOperand).toArray(), [[58, 64], [139, 154]]);
  assert.throws(() => left.matmul(left), RangeError);
  assert.throws(() => left.matmul(NDArray.from([1, 2, 3], [3])), TypeError);
});


test('contiguity ignores singleton-axis strides and permits zero-copy reshape', () => {
  const values = NDArray.from([1, 2, 3, 4, 5, 6], [2, 1, 3]);
  const transposed = values.transpose([0, 2, 1]);
  assert.deepEqual(transposed.shape, [2, 3, 1]);
  assert.deepEqual(transposed.strides, [3, 1, 3]);
  assert.equal(transposed.isContiguous(), true);
  assert.deepEqual(transposed.reshape([6]).toArray(), [1, 2, 3, 4, 5, 6]);
  assert.equal(NDArray.zeros([2, 0, Number.MAX_SAFE_INTEGER]).isContiguous(), true);
});

test('zero-sized shapes do not overflow while normalizing later zero axes', () => {
  const empty = NDArray.zeros([Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 0]);
  assert.equal(empty.size, 0);
  assert.deepEqual(empty.shape, [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 0]);
});

test('zero-sized arrays with leading empty axes keep every generated stride safe', () => {
  for (const [label, ArrayType] of [['ESM', NDArray], ['CJS', CjsNDArray]]) {
    const shape = [0, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
    const empty = ArrayType.zeros(shape);
    assert.deepEqual(empty.shape, shape, label);
    assert.deepEqual(empty.strides, [0, Number.MAX_SAFE_INTEGER, 1], label);
    assert.equal(empty.size, 0, label);
    assert.equal(empty.isContiguous(), true, label);
    assert.deepEqual(empty.toArray(), [], label);

    const wider = ArrayType.zeros([0, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]);
    assert.deepEqual(wider.strides, [0, 0, Number.MAX_SAFE_INTEGER, 1], label);
    assert.ok(wider.strides.every(Number.isSafeInteger), label);

    const reshaped = ArrayType.zeros([0]).reshape(shape);
    assert.deepEqual(reshaped.strides, [0, Number.MAX_SAFE_INTEGER, 1], label);
  }
});

test('views alias source storage while copy and advanced indexing materialize independent storage', () => {
  for (const [label, ArrayType] of [['ESM', NDArray], ['CJS', CjsNDArray]]) {
    const source = ArrayType.from([[1, 2], [3, 4]], [2, 2]);
    const transposed = source.transpose();
    assert.equal(transposed.storage, source.storage, label);
    transposed.set(20, 0, 1);
    assert.equal(source.get(1, 0), 20, label);

    const copied = transposed.copy();
    assert.notEqual(copied.storage, source.storage, label);
    copied.set(99, 0, 1);
    assert.equal(transposed.get(0, 1), 20, label);

    const gathered = source.take([0, 2]);
    assert.notEqual(gathered.storage, source.storage, label);
    gathered.set(88, 0);
    assert.equal(source.get(0, 0), 1, label);

    const along = source.takeAlongAxis([[0, 1], [1, 0]], 1);
    assert.notEqual(along.storage, source.storage, label);
    along.set(77, 0, 0);
    assert.equal(source.get(0, 0), 1, label);
  }
});


test('reshape rejects shapes that do not preserve a view element count', () => {
  const storage = new Float32Array([1, 2, 3, 4, 5, 6]);
  const view = new NDArray(storage, [2], { offset: 1, strides: [1] });
  assert.throws(() => view.reshape([3]), RangeError);
  assert.deepEqual(view.reshape([2]).toArray(), [2, 3]);
});


test('elementwise operations broadcast strided views without materializing broadcast views', () => {
  const left = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3]).transpose();
  // The transposed left operand is [3, 2], so the row vector broadcasts
  // across its two columns (trailing-axis alignment).
  const right = NDArray.from([10, 20], [1, 2]);
  assert.deepEqual(left.add(right).toArray(), [[11, 24], [12, 25], [13, 26]]);
  assert.deepEqual(left.subtract(1).toArray(), [[0, 3], [1, 4], [2, 5]]);
  const narrowed = left.multiply(2, { dtype: 'float32' });
  assert.deepEqual(narrowed.toArray(), [[2, 8], [4, 10], [6, 12]]);
  assert.equal(narrowed.dtype, 'float32');
  assert.equal(left.add(1).dtype, 'float64');
  assert.throws(() => left.add(1, { dtype: 'complex64' }), TypeError);
  assert.throws(() => left.add(1, null), TypeError);
  assert.throws(() => left.add('1'), TypeError);
});

test('elementwise broadcasting handles empty dimensions', () => {
  const empty = NDArray.zeros([0, 3]);
  const row = NDArray.from([1, 2, 3], [1, 3]);
  assert.deepEqual(empty.add(row).shape, [0, 3]);
  assert.equal(empty.add(row).size, 0);
});


test('negative-stride views support NumPy-style reverse slicing without copying', () => {
  const values = NDArray.from([[0, 1, 2], [3, 4, 5]], [2, 3]);
  const reversed = values.slice(1, undefined, undefined, -1);
  assert.deepEqual(reversed.shape, [2, 3]);
  assert.deepEqual(reversed.strides, [3, -1]);
  assert.equal(reversed.offset, 2);
  assert.deepEqual(reversed.toArray(), [[2, 1, 0], [5, 4, 3]]);
  assert.equal(reversed.storage, values.storage);
  reversed.set(20, 0, 0);
  assert.equal(values.get(0, 2), 20);
  assert.deepEqual(values.reverse(0).toArray(), [[3, 4, 5], [0, 1, 20]]);
  assert.deepEqual(values.slice(1, undefined, undefined, -2).toArray(), [[20, 0], [5, 3]]);
  assert.deepEqual(values.slice(1, undefined, -1, -1).toArray(), [[], []]);
  assert.throws(() => values.slice(1, 0, 3, 0), RangeError);
});

test('negative strides validate the complete reachable storage range', () => {
  const storage = new Float32Array([0, 1, 2, 3, 4, 5]);
  const reversed = new NDArray(storage, [2, 3], { offset: 2, strides: [3, -1] });
  assert.deepEqual(reversed.toArray(), [[2, 1, 0], [5, 4, 3]]);
  assert.equal(reversed.isContiguous(), false);
  assert.deepEqual(reversed.copy().toArray(), reversed.toArray());
  assert.throws(() => new NDArray(storage, [2, 3], { offset: 1, strides: [3, -1] }), RangeError);
  assert.throws(() => new NDArray(storage, [2, 3], { offset: 5, strides: [3, -1] }), RangeError);
});


test('take supports scalar, multidimensional and negative indices', () => {
  const values = NDArray.from([[10, 11, 12], [20, 21, 22]], [2, 3]);
  assert.equal(values.take(4).toArray(), 21);
  assert.deepEqual(values.take([5, 0, -2]).toArray(), [22, 10, 21]);
  assert.deepEqual(values.take(NDArray.from([2, 0], [2]), 1).toArray(), [[12, 10], [22, 20]]);
  assert.throws(() => values.take(NDArray.from([1.5], [1]), 1), TypeError);
  assert.deepEqual(values.take([[2, 0], [1, 2]], 1).toArray(), [
    [[12, 10], [11, 12]],
    [[22, 20], [21, 22]]
  ]);
  assert.deepEqual(values.take([1, 0], 0).toArray(), [[20, 21, 22], [10, 11, 12]]);
  assert.throws(() => values.take([3], 1), RangeError);
  assert.throws(() => values.take([1.5], 1), TypeError);
  assert.throws(() => values.take([[0], [1, 2]], 0), RangeError);
  assert.throws(() => values.take([0, [1]], 0), RangeError);
});

test('take reads logical values from transposed and reversed views', () => {
  const values = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3]).transpose().reverse(0);
  assert.deepEqual(values.take([0, 2], 0).toArray(), [[3, 6], [1, 4]]);
  assert.deepEqual(values.take([5, 0, 2]).toArray(), [4, 3, 2]);
});


test('takeAlongAxis gathers values with NumPy-compatible shape rules', () => {
  const values = NDArray.from([[10, 11, 12], [20, 21, 22]], [2, 3]);
  assert.deepEqual(values.takeAlongAxis([[2, 1, 0], [0, 2, 1]], 1).toArray(), [
    [12, 11, 10],
    [20, 22, 21]
  ]);
  assert.deepEqual(values.takeAlongAxis([[1, 0, 1], [0, 1, 0]], 0).toArray(), [
    [20, 11, 22],
    [10, 21, 12]
  ]);
  assert.throws(() => values.takeAlongAxis([[0, 1]], 1), RangeError);
  assert.throws(() => values.takeAlongAxis([[0, 1, 3], [0, 1, 2]], 1), RangeError);
  assert.throws(() => values.takeAlongAxis([[0, 1, 2]], 1), RangeError);
});

test('reshape preserves read-only state for ESM and CJS arrays', () => {
  for (const [label, ArrayType] of [['ESM', NDArray], ['CJS', CjsNDArray]]) {
    const source = new ArrayType(new Float32Array([1, 2, 3, 4]), [2, 2], { readonly: true });
    const reshaped = source.reshape([4]);
    assert.equal(reshaped.readonly, true, label);
    assert.deepEqual(reshaped.toArray(), [1, 2, 3, 4]);
    assert.throws(() => reshaped.set(9, 0), /read-only/, label);
  }
});
