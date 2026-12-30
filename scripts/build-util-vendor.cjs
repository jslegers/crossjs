'use strict';
// Generates ML utilities from the selected upstream sources; --check verifies generated output.
// `--check` fails instead of writing when a generated file is stale.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const root = path.join(__dirname, '..');
const vendor = path.join(root, 'src/util/ml/transformers');
const transformers = path.join(root, 'src/util');

// Only tensor-specific helpers. Generic ones (clamp, shuffle, ...) live elsewhere in src/util.
const tensorEntry = `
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

const mlEntry = `
export { softmax, log_softmax, dot, cos_sim, min, max, FFT, medianFilter, round, bankers_round,
  dynamic_time_warping, uint16_to_float32, interpolate_data, permute_data } from './math.js';
export { Random } from './random.js';
export { mel_filter_bank, window_function, hanning, hamming } from './audio.js';
`;

// The only things the selected functions need from the rest of Transformers.js.
const stubs = {
  '../env.js': "export const apis = { get IS_CRYPTO_AVAILABLE() { return typeof globalThis.crypto?.getRandomValues === 'function'; } };",
  // Imported by parts of audio.js that are not exported here, so tree shaking drops them.
  './hub.js': 'module.exports = {};', './core.js': 'module.exports = {};', './io.js': 'module.exports = {};',
  './tensor.js': 'module.exports = {};', './logger.js': 'module.exports = {};', './audio_context.js': 'module.exports = {};'
};
const stubImports = {
  name: 'stub-imports',
  setup(build) {
    build.onResolve({ filter: /^\.\.?\// }, args => (args.path in stubs ? { path: args.path, namespace: 'stub', sideEffects: false } : undefined));
    build.onLoad({ filter: /./, namespace: 'stub' }, args => ({ contents: stubs[args.path] }));
  }
};

const modules = [
  { name: 'tensor', entry: tensorEntry, resolveDir: vendor, loader: 'ts', plugin: useUtilBase,
    origin: 'src/util/ml/transformers', owner: 'Google LLC', license: 'src/util/licenses/tfjs-apache-2.0.txt', targetDir: 'src/util/ml/transformers' },
  { name: 'ml', entry: mlEntry, resolveDir: transformers, loader: 'js', plugin: stubImports,
    origin: 'src/util', owner: 'Hugging Face', license: 'src/util/licenses/transformers-apache-2.0.txt' }
];

async function main() {
  const stale = [];
  for (const { name, entry, resolveDir, loader, plugin, origin, owner, license, targetDir } of modules) for (const [format, extension] of [['cjs', 'cjs'], ['esm', 'mjs']]) {
    const result = await esbuild.build({
      stdin: { contents: entry, resolveDir, loader },
      bundle: true, write: false, format, platform: 'neutral', target: 'es2018',
      legalComments: 'none', plugins: [plugin], logLevel: 'silent', absWorkingDir: root
    });
    if (result.warnings.length) throw new Error(result.warnings.map(w => w.text).join('\n'));
    const code = `// GENERATED from ${origin} by scripts/build-util-vendor.cjs. Do not edit.
// Copyright ${owner}. Apache License 2.0: see ${license}.
${result.outputFiles[0].text}`;
    const target = path.join(root, `${targetDir || 'src/util'}/${name}.${extension}`);
    if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === code) continue;
    if (process.argv.includes('--check')) stale.push(`${name}.${extension}`);
    else fs.writeFileSync(target, code);
  }
  if (stale.length) throw new Error('Stale files (run npm run generate): ' + stale.join(', '));
}
main().catch(error => { console.error(error.message); process.exit(1); });
