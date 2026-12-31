import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import vm from 'node:vm';
import * as esm from 'crossjs/util/ml';

const cjs = createRequire(import.meta.url)('crossjs/util/ml');
const close = (actual, expected, tolerance = 1e-9) => {
  assert.equal(actual.length, expected.length);
  expected.forEach((value, i) => assert.ok(Math.abs(actual[i] - value) < tolerance, `index ${i}: ${actual[i]} != ${value}`));
};

/** Direct O(n²) discrete Fourier transform of interleaved complex values. */
function dft(input) {
  const n = input.length / 2;
  const out = new Array(2 * n).fill(0);
  for (let k = 0; k < n; k++) {
    for (let t = 0; t < n; t++) {
      const angle = -2 * Math.PI * k * t / n;
      out[2 * k] += input[2 * t] * Math.cos(angle) - input[2 * t + 1] * Math.sin(angle);
      out[2 * k + 1] += input[2 * t] * Math.sin(angle) + input[2 * t + 1] * Math.cos(angle);
    }
  }
  return out;
}

test('both builds export the declared names', () => {
  const declared = ['util-ml.d.ts', 'util-tensor.d.ts', 'util-tensor-runtime.d.ts', 'util-compute.d.ts'].flatMap(file => [...fs.readFileSync(new URL('../../types/' + file, import.meta.url), 'utf8').matchAll(/declare (?:function|class|const) (\w+)/g)].map(m => m[1])).sort();
  assert.deepEqual(Object.keys(esm).sort(), declared);
  assert.deepEqual(Object.keys(cjs).sort(), declared);
});

for (const [kind, ml] of [['cjs', cjs], ['esm', esm]]) {
  test(`${kind}: probabilities, similarity and reductions`, () => {
    const p = ml.softmax([1, 2, 3]);
    close(p, [0.09003057317038046, 0.24472847105479764, 0.6652409557748218]);
    close(ml.log_softmax([1, 2, 3]), p.map(Math.log));
    close(ml.softmax([1000, 1000]), [0.5, 0.5]);
    assert.equal(ml.dot([1, 2, 3], [4, 5, 6]), 32);
    close([ml.cos_sim([1, 0], [1, 1])], [Math.SQRT1_2]);
    assert.deepEqual(ml.min([3, 1, 2]), [1, 1]);
    assert.deepEqual(ml.max(new Float32Array([3, 1, 2])), [3, 0]);
    assert.throws(() => ml.max([]));
    assert.equal(ml.round(1.23456, 2), 1.23);
    assert.deepEqual([1.5, 2.5, -1.5].map(ml.bankers_round), [2, 2, -2]);
  });

  test(`${kind}: FFT agrees with a direct DFT for any length`, () => {
    for (const n of [8, 16, 12, 7]) {
      const signal = Float64Array.from({ length: n }, (_, i) => Math.sin(i * 1.7) + i / n);
      const complex = Float64Array.from({ length: 2 * n }, (_, i) => (i % 2 ? 0 : signal[i / 2]));
      const fft = new ml.FFT(n);
      const full = new Float64Array(fft.outputBufferSize);
      fft.transform(full, complex);
      close(full.slice(0, 2 * n), dft(complex), 1e-8);
      const real = new Float64Array(fft.outputBufferSize);
      fft.realTransform(real, signal);
      const bins = 2 * (Math.floor(n / 2) + 1);
      close(real.slice(0, bins), dft(complex).slice(0, bins), 1e-8);
    }
  });

  test(`${kind}: seeded random numbers match CPython`, () => {
    const a = new ml.Random(42);
    assert.deepEqual([a.random(), a.random(), a.random()], [0.6394267984578837, 0.025010755222666936, 0.27502931836911926]);
    const b = new ml.Random(7);
    const items = [...Array(10).keys()];
    b.shuffle(items);
    assert.deepEqual(items, [8, 3, 1, 4, 7, 0, 9, 6, 2, 5]);
    close([b.gauss(0, 1)], [0.5863263334500325], 1e-12);
    const c = new ml.Random(3);
    assert.equal(Array.from({ length: 6 }, () => c.choices(['a', 'b', 'c'], [1, 2, 3])).join(''), 'bcbcca');
    assert.equal(typeof new ml.Random().random(), 'number');
  });

  test(`${kind}: windows and mel filters`, () => {
    close(ml.hanning(5), [0, 0.5, 1, 0.5, 0]);
    close(ml.hamming(5), [0.08, 0.54, 1, 0.54, 0.08]);
    close(ml.window_function(4, 'hann'), [0, 0.5, 1, 0.5]);
    close(ml.window_function(2, 'boxcar', { frame_length: 4 }), [0, 1, 1, 0]);
    assert.equal(ml.window_function(8, 'povey').length, 8);
    assert.throws(() => ml.window_function(4, 'nope'), /Unknown window/);
    const bank = ml.mel_filter_bank(201, 40, 0, 8000, 16000, 'slaney', 'slaney');
    assert.equal(bank.length, 40);
    for (const filter of bank) assert.ok(filter.length === 201 && filter.every(v => v >= 0) && filter.some(v => v > 0));
    assert.throws(() => ml.mel_filter_bank(1, 1, 0, 1, 2), /num_frequency_bins/);
  });

  test(`${kind}: array and image transforms`, () => {
    const [data, shape] = ml.permute_data(new Int32Array([1, 2, 3, 4, 5, 6]), [2, 3], [1, 0]);
    assert.deepEqual([[...data], shape], [[1, 4, 2, 5, 3, 6], [3, 2]]);
    assert.deepEqual([...ml.medianFilter(new Float32Array([1, 9, 2, 8, 3]), 3)], [9, 2, 8, 3, 8]);
    assert.throws(() => ml.medianFilter([1], 2));
    const resized = ml.interpolate_data(new Float32Array([5, 5, 5, 5]), [1, 2, 2], [3, 3]);
    close(resized, new Array(9).fill(5), 1e-6);
    assert.deepEqual([...ml.uint16_to_float32(new Uint16Array([0x0000, 0x3c00, 0xc000, 0x7c00, 0x0001]))], [0, 1, -2, Infinity, 2 ** -24]);
    const [rows, columns] = ml.dynamic_time_warping([[0, 9, 9], [9, 0, 9], [9, 9, 0]]);
    assert.deepEqual([[...rows], [...columns]], [[0, 1, 2], [0, 1, 2]]);
  });
}

test('the CommonJS build runs without any host globals', () => {
  const module = { exports: {} };
  const localRequire = createRequire(new URL('../../src/util/ml/index.cjs', import.meta.url));
  vm.runInNewContext(fs.readFileSync(new URL('../../src/util/ml/index.cjs', import.meta.url), 'utf8'), { module, exports: module.exports, require: localRequire });
  assert.equal(module.exports.dot([2], [3]), 6);
  assert.equal(typeof new module.exports.Random().random(), 'number');
});

test('ML vector distances and regression metrics', () => {
  for (const ml of [cjs, esm]) {
    assert.equal(ml.euclideanDistance([0, 0], [3, 4]), 5);
    assert.equal(ml.manhattanDistance([0, 0], [3, 4]), 7);
    assert.equal(ml.chebyshevDistance([0, 0], [3, 4]), 4);
    assert.equal(ml.minkowskiDistance([0, 0], [3, 4], 2), 5);
    assert.equal(ml.hammingDistance(['a', 'b'], ['a', 'c']), 1);
    assert.equal(ml.cosineSimilarity([1, 0], [0, 1]), 0);
    assert.equal(ml.pearsonCorrelation([1, 2, 3], [2, 4, 6]), 1);
    assert.equal(ml.meanAbsoluteError([1, 2, 3], [2, 2, 4]), 2 / 3);
    assert.equal(ml.meanSquaredError([1, 2, 3], [2, 2, 4]), 2 / 3);
    assert.equal(ml.rootMeanSquaredError([1, 2, 3], [2, 2, 4]), Math.sqrt(2 / 3));
    assert.equal(ml.rSquared([1, 2, 3], [1, 2, 3]), 1);
    assert.deepEqual(ml.distanceMatrix([[0, 0], [3, 4]]), [[0, 5], [5, 0]]);
    assert.throws(() => ml.euclideanDistance([1], [1, 2]), RangeError);
    assert.throws(() => ml.minkowskiDistance([1], [2], 0), RangeError);
  }
});
