import test from 'node:test';
import assert from 'node:assert/strict';
import * as array from '../../src/util/array.mjs';

test('array statistics support arrays and typed arrays', () => {
  assert.equal(array.min(new Float32Array([3, -1, 4])), -1);
  assert.equal(array.max([3, -1, 4]), 4);
  assert.equal(array.median([9, 1, 5, 3]), 4);
  assert.equal(array.mode(['b', 'a', 'b', 'a']), 'b');
  assert.equal(array.variance([1, 2, 3]), 2 / 3);
  assert.equal(array.variance([1, 2, 3], { sample: true }), 1);
  assert.equal(array.standardDeviation([1, 2, 3], { sample: true }), 1);
  assert.equal(array.min([]), null);
  assert.equal(array.median([]), null);
  assert.equal(array.variance([], { sample: true }), null);
  assert.throws(() => array.mean([1, NaN]), /finite numbers/);
});

test('normalization, rescaling and sequence generation handle edge cases', () => {
  assert.deepEqual(array.normed([3, 4]), [0.6, 0.8]);
  assert.deepEqual(array.normed([0, 0]), [0, 0]);
  assert.deepEqual(array.normed([-2, 1], Infinity), [-1, 0.5]);
  assert.deepEqual(array.rescale([10, 20, 30], -1, 1), [-1, 0, 1]);
  assert.deepEqual(array.rescale([5, 5]), [0.5, 0.5]);
  assert.deepEqual(array.sequentialFill(4, 2, 3), [2, 5, 8, 11]);
  assert.throws(() => array.normed([1], 0), RangeError);
  assert.throws(() => array.rescale([1], 2, 1), RangeError);
});

test('array-like adapters preserve callback context and source arguments', () => {
  const source = { 0: 'a', 1: 'b', length: 2 };
  assert.equal(array.isArrayLike(source), true);
  assert.equal(array.isArrayLike(() => {}), false);
  assert.deepEqual(array.toArray(source, 1), ['b']);
  const context = { prefix: '!' };
  assert.deepEqual(array.map('ab', function (value) { return this.prefix + value; }, context), ['!a', '!b']);
  assert.deepEqual(array.filter([1, 2, 3], value => value > 1), [2, 3]);
  assert.equal(array.every([2, 4], value => value % 2 === 0), true);
  assert.equal(array.some([1, 3, 4], value => value % 2 === 0), true);
  assert.equal(array.indexOf('aba', 'a', 1), 2);
  assert.equal(array.lastIndexOf('aba', 'a'), 2);
  assert.equal(array.contains([1, 2], 2), true);
});

test('aligned x/y helpers preserve pairings and stable ordering', () => {
  const series = { x: [3, 1, 2, 1], y: [30, 10, 20, 11] };
  assert.deepEqual(array.sortXY(series), { x: [1, 1, 2, 3], y: [10, 11, 20, 30] });
  assert.deepEqual(array.uniqueXY(series), { x: [3, 1, 2], y: [30, 10, 20] });
  assert.deepEqual(array.uniqueXY(series, { keep: 'last' }), { x: [3, 2, 1], y: [30, 20, 11] });
  assert.deepEqual(array.closestXY(series, 1.8), { x: 2, y: 20, index: 2 });
  assert.deepEqual(array.filterXY(series, (x, y) => y > 15), { x: [3, 2], y: [30, 20] });
  assert.deepEqual(array.maxXY(series), { x: 3, y: 30, index: 0 });
  assert.equal(array.covarianceXY({ x: [1, 2, 3], y: [2, 4, 6] }), 4 / 3);
  assert.equal(array.numSort(10, 2) > 0, true);
  assert.throws(() => array.sortXY({ x: [1], y: [] }), RangeError);
});
