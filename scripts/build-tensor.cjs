'use strict';
// Generates src/util/tensor.{cjs,mjs} from the unmodified TensorFlow.js sources.
// `--check` fails instead of writing when a generated file is stale.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const root = path.join(__dirname, '..');
const vendor = path.join(root, 'src/util/vendor/tfjs/src');

// Only tensor-specific helpers. Generic ones (clamp, shuffle, ...) live elsewhere in src/util.
const entry = `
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

// tfjs's ../util re-exports util_base and adds engine-dependent code that is not wanted here.
const useUtilBase = {
  name: 'use-util-base',
  setup(build) {
    build.onResolve({ filter: /^\.\.\/util$/ }, () => ({ path: path.join(vendor, 'util_base.ts') }));
  }
};

async function main() {
  const stale = [];
  for (const [format, extension] of [['cjs', 'cjs'], ['esm', 'mjs']]) {
    const result = await esbuild.build({
      stdin: { contents: entry, resolveDir: vendor, loader: 'ts' },
      bundle: true, write: false, format, platform: 'neutral', target: 'es2018',
      legalComments: 'none', plugins: [useUtilBase], logLevel: 'silent', absWorkingDir: root
    });
    if (result.warnings.length) throw new Error(result.warnings.map(w => w.text).join('\n'));
    const code = `// GENERATED from src/util/vendor/tfjs by scripts/build-tensor.cjs. Do not edit.
// Copyright Google LLC. Apache License 2.0: see src/util/vendor/tfjs/LICENSE.
${result.outputFiles[0].text}`;
    const target = path.join(root, 'src/util/tensor.' + extension);
    if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === code) continue;
    if (process.argv.includes('--check')) stale.push('tensor.' + extension);
    else fs.writeFileSync(target, code);
  }
  if (stale.length) throw new Error('Stale files (run npm run generate): ' + stale.join(', '));
}
main().catch(error => { console.error(error.message); process.exit(1); });
