import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import vm from 'node:vm';
import { Module } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

import * as esm from 'crossjs/util/ml';

const cjs = createRequire(import.meta.url)('crossjs/util/ml');

const transformerDir = fileURLToPath(new URL('../../src/util/ml/transformers/', import.meta.url));
const sourceEntry = `
export { sizeFromShape, computeStrides, locToIndex, indexToLoc, inferFromImplicitShape, parseAxisParam,
  squeezeShape, isScalarShape, assertShapesMatch, assertNonNegativeIntegerDimensions, sizeToSquarishShape,
  nearestDivisor, inferDtype, isValidDtype, bytesPerElement, bytesFromStringArray, hasEncodingLoss,
  getTypedArrayFromDType, getArrayFromDType, makeZerosTypedArray, makeOnesTypedArray, toNestedArray } from './util_base';
export { getBroadcastDims, getReductionAxes, assertAndGetBroadcastShape } from './ops/broadcast_util';
export { axesAreInnerMostDims, combineLocations, computeOutAndReduceShapes, expandShapeToKeepDim,
  assertAxesAreInnerMostDims, getAxesPermutation, getUndoAxesPermutation, getInnerMostAxes } from './ops/axis_util';
export { assertParamsConsistent as assertConcatShapes, computeOutShape as computeConcatShape } from './ops/concat_util';
export { SELU_SCALE, SELU_SCALEALPHA } from './ops/selu_util';
export { getReshaped, getPermuted, getReshapedPermuted, getSliceBeginCoords, getSliceSize } from './ops/array_ops_util';
`;
const sourceBuild = await build({
  stdin: { contents: sourceEntry, resolveDir: transformerDir, sourcefile: 'transformer-coverage-entry.ts', loader: 'ts' },
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'neutral',
  target: 'es2018',
  sourcemap: 'inline',
  sourceRoot: '../../../../',
  legalComments: 'none',
  plugins: [{
    name: 'transformer-util-base',
    setup(buildApi) {
      buildApi.onResolve({ filter: /^\.\.\/util$/ }, () => ({
        path: path.join(transformerDir, 'util_base.ts')
      }));
    }
  }]
});
const sourceModule = new Module(path.join(transformerDir, 'tensor.coverage.cjs'));
sourceModule.filename = path.join(transformerDir, 'tensor.coverage.cjs');
sourceModule.paths = Module._nodeModulePaths(transformerDir);
sourceModule._compile(sourceBuild.outputFiles[0].text, sourceModule.filename);
const source = sourceModule.exports;


test('both builds export the same, fully defined names', () => {
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
  for (const name of Object.keys(esm)) assert.notEqual(esm[name], undefined, name);
  const declared = [...fs.readFileSync(new URL('../../types/util-tensor.d.ts', import.meta.url), 'utf8').matchAll(/declare (?:function|const) (\w+)/g)].map(m => m[1]);
  for (const name of declared) assert.ok(name in esm, name);
});

for (const [kind, t] of [['cjs', cjs], ['esm', esm], ['typescript-source', source]]) {
  test(`${kind}: shapes, strides and indexing`, () => {
    assert.equal(t.sizeFromShape([2, 3, 4]), 24);
    assert.equal(t.sizeFromShape([]), 1);
    assert.deepEqual(t.computeStrides([2, 3, 4]), [12, 4]);
    for (let i = 0; i < 24; i++) assert.equal(t.locToIndex(t.indexToLoc(i, 3, [12, 4]), 3, [12, 4]), i);
    assert.deepEqual(t.inferFromImplicitShape([-1, 4], 12), [3, 4]);
    assert.throws(() => t.inferFromImplicitShape([-1, -1], 12));
    assert.deepEqual(t.parseAxisParam(-1, [2, 3]), [1]);
    assert.throws(() => t.parseAxisParam(2, [2, 3]));
    assert.deepEqual(t.squeezeShape([1, 3, 1]), { newShape: [3], keptDims: [1] });
    assert.equal(t.isScalarShape([]), true);
    assert.throws(() => t.assertShapesMatch([1], [2]));
    assert.throws(() => t.assertNonNegativeIntegerDimensions([1.5]));
    assert.deepEqual(t.sizeToSquarishShape(6), [3, 2]);
    assert.equal(t.nearestDivisor(12, 5), 6);
  });

  test(`${kind}: broadcasting, axes and concatenation`, () => {
    assert.deepEqual(t.assertAndGetBroadcastShape([3, 1], [1, 4]), [3, 4]);
    assert.throws(() => t.assertAndGetBroadcastShape([3], [4]), /could not be broadcast/);
    assert.deepEqual(t.getBroadcastDims([1, 4], [3, 4]), [0]);
    assert.deepEqual(t.getReductionAxes([4], [3, 4]), [0]);
    assert.equal(t.axesAreInnerMostDims([1], 2), true);
    assert.deepEqual(t.computeOutAndReduceShapes([2, 3, 4], [1]), [[2, 4], [3]]);
    assert.deepEqual(t.combineLocations([2, 4], [3], [1]), [2, 3, 4]);
    assert.deepEqual(t.expandShapeToKeepDim([2, 4], [1]), [2, 1, 4]);
    assert.deepEqual(t.getAxesPermutation([0], 3), [1, 2, 0]);
    assert.deepEqual(t.getUndoAxesPermutation([1, 2, 0]), [2, 0, 1]);
    assert.deepEqual(t.getInnerMostAxes(2, 4), [2, 3]);
    assert.throws(() => t.assertAxesAreInnerMostDims('sum', [0], 2));
    assert.deepEqual(t.computeConcatShape([[2, 3], [4, 3]], 0), [6, 3]);
    assert.throws(() => t.assertConcatShapes([[2, 3], [2, 4]], 0));
  });

  test(`${kind}: dtypes and typed arrays`, () => {
    assert.equal(t.inferDtype([[1, 2]]), 'float32');
    assert.equal(t.inferDtype(['a']), 'string');
    assert.equal(t.isValidDtype('int32'), true);
    assert.equal(t.isValidDtype('int8'), false);
    assert.equal(t.bytesPerElement('complex64'), 8);
    assert.equal(t.hasEncodingLoss('float32', 'int32'), true);
    assert.equal(t.bytesFromStringArray([new Uint8Array(3), new Uint8Array(2)]), 5);
    assert.ok(t.getTypedArrayFromDType('int32', 2) instanceof Int32Array);
    assert.equal(t.getArrayFromDType('string', 2).length, 2);
    assert.deepEqual([...t.makeZerosTypedArray(2, 'bool')], [0, 0]);
    assert.deepEqual([...t.makeOnesTypedArray(2, 'float32')], [1, 1]);
    assert.deepEqual(t.toNestedArray([2, 2], new Int32Array([1, 2, 3, 4])), [[1, 2], [3, 4]]);
    assert.ok(t.SELU_SCALE > 1 && t.SELU_SCALEALPHA > 1.7);
  });

  test(`${kind}: batch/space layout helpers`, () => {
    assert.deepEqual(t.getReshaped([4, 2, 2, 1], [2, 2], 4, true), [2, 2, 1, 2, 2, 1]);
    assert.deepEqual(t.getPermuted(6, 2, true), [2, 3, 0, 4, 1, 5]);
    assert.deepEqual(t.getReshapedPermuted([4, 2, 2, 1], [2, 2], 4, true), [1, 4, 4, 1]);
    assert.deepEqual(t.getSliceBeginCoords([[1, 0], [0, 1]], 2), [0, 1, 0]);
    assert.deepEqual(t.getSliceSize([1, 4, 4, 1], [[1, 0], [0, 1]], 2), [1, 3, 3]);
  });

  test(`${kind}: transformer edge cases and validation branches`, () => {
    assert.deepEqual(t.parseAxisParam(null, [2, 3]), [0, 1]);
    assert.deepEqual(t.parseAxisParam([-1, 0], [2, 3]), [1, 0]);
    assert.throws(() => t.parseAxisParam(0.5, [2, 3]), /integers/);
    assert.throws(() => t.inferFromImplicitShape([-2, 3], 6), /can not be < 0/);
    assert.throws(() => t.inferFromImplicitShape([2, 3], 5), /must match/);
    assert.throws(() => t.inferFromImplicitShape([-1, 0], 4), /0 elements/);
    assert.throws(() => t.inferFromImplicitShape([-1, 3], 8), /fractional/);
    assert.deepEqual(t.inferFromImplicitShape([2, 3], 0), [2, 3]);
    assert.deepEqual(t.squeezeShape([1, 3, 1], []), { newShape: [3], keptDims: [1] });
    assert.deepEqual(t.squeezeShape([1, 3, 1], [0]), { newShape: [3, 1], keptDims: [1, 2] });
    assert.throws(() => t.squeezeShape([2, 3], [0]), /Can't squeeze/);

    assert.deepEqual(t.computeStrides([]), []);
    assert.deepEqual(t.computeStrides([4]), []);
    assert.equal(t.locToIndex([], 0, []), 0);
    assert.equal(t.locToIndex([7], 1, []), 7);
    assert.deepEqual(t.indexToLoc(7, 1, []), [7]);
    assert.deepEqual(t.indexToLoc(0, 0, []), []);

    assert.ok(t.getArrayFromDType('float32', 2) instanceof Float32Array);
    assert.ok(t.getArrayFromDType('int32', 2) instanceof Int32Array);
    assert.ok(t.getArrayFromDType('bool', 2) instanceof Uint8Array);
    const strings = t.getArrayFromDType('string', 2);
    assert.equal(strings.length, 2);
    assert.deepEqual(Array.from(strings), [undefined, undefined]);
    assert.throws(() => t.getArrayFromDType('complex64', 1), /Unknown data type/);
    assert.equal(t.isValidDtype('string'), true);
    assert.equal(t.isValidDtype('unknown'), false);
    assert.equal(t.bytesPerElement('bool'), 1);
    assert.throws(() => t.bytesPerElement('string'), /Unknown dtype/);
    assert.equal(t.bytesFromStringArray(null), 0);
    assert.equal(t.hasEncodingLoss('int32', 'float32'), false);
    assert.equal(t.hasEncodingLoss('float32', 'int32'), true);
    assert.equal(t.hasEncodingLoss('bool', 'bool'), false);
    assert.equal(t.hasEncodingLoss('int32', 'complex64'), false);

    assert.equal(t.inferDtype(new Float32Array([1])), 'float32');
    assert.equal(t.inferDtype(new Int32Array([1])), 'int32');
    assert.equal(t.inferDtype(new Uint8Array([1])), 'int32');
    assert.equal(t.inferDtype(new Uint8ClampedArray([1])), 'int32');
    assert.equal(t.inferDtype(true), 'bool');
    assert.equal(t.inferDtype({}), 'float32');
    assert.equal(t.inferDtype([]), 'float32');

    assert.equal(t.toNestedArray([], new Float32Array([9])), 9);
    assert.deepEqual(t.toNestedArray([0, 2], new Float32Array()), []);
    assert.deepEqual(t.toNestedArray([1], new Float32Array([2, 3]), true), [2, 3]);
    assert.throws(() => t.toNestedArray([2], new Float32Array([1])), /does not match/);

    assert.equal(t.axesAreInnerMostDims([1, 2], 3), true);
    assert.equal(t.getAxesPermutation([1, 2], 3), null);
    assert.deepEqual(t.getBroadcastDims([2, 3], [2, 3]), []);
    assert.deepEqual(t.getReductionAxes([2, 3], [2, 3]), []);
    assert.deepEqual(t.assertAndGetBroadcastShape([2, 3], [1, 3]), [2, 3]);
    assert.deepEqual(t.getReshaped([4, 2, 2, 1], [2, 2], 4, false), [4, 1, 2, 1, 2, 1]);
    assert.deepEqual(t.getPermuted(5, 2, false), [2, 4, 0, 1, 3]);
    assert.deepEqual(t.getReshapedPermuted([4, 2, 2, 1], [2, 2], 4, false), [16, 1, 1, 1]);
    assert.throws(() => t.assertConcatShapes([[2, 3], [2, 3, 4]], 0), /rank/);
    assert.throws(() => t.assertConcatShapes([[2, 3]], 2), /axis/);
  });

}

test('the CommonJS build runs without any Node globals', () => {
  const module = { exports: {} };
  vm.runInNewContext(fs.readFileSync(new URL('../../src/util/ml/transformers/tensor.cjs', import.meta.url), 'utf8'), { module, exports: module.exports });
  assert.equal(module.exports.sizeFromShape([2, 5]), 10);
});
