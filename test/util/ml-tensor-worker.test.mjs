import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { Tensor } from '../../src/util/ml/tensor.mjs';

const require = createRequire(import.meta.url);
const { Tensor: CjsTensor } = require('../../src/util/ml/tensor.cjs');
const cjsPath = resolve('src/util/ml/tensor.cjs');

function runWorker(payload, transferList = []) {
  const source = `
    const { parentPort } = require('node:worker_threads');
    const CjsTensor = require(${JSON.stringify(cjsPath)}).Tensor;
    parentPort.once('message', ({ descriptor, mutate, useCjs }) => {
      const T = CjsTensor;
      const tensor = T.fromInterchange(descriptor);
      const before = tensor.toArray();
      if (mutate) tensor.set(77, 0);
      parentPort.postMessage({ before, after: tensor.toArray(), shape: Array.from(tensor.shape), strides: Array.from(tensor.strides), offset: tensor.offset, layout: tensor.toInterchange({ copy: false }).descriptor.layout, byteLength: tensor.data.buffer.byteLength });
    });
  `;
  const worker = new Worker(source, { eval: true });
  return new Promise((resolve, reject) => {
    worker.once('message', value => { worker.terminate(); resolve(value); });
    worker.once('error', error => { worker.terminate(); reject(error); });
    worker.postMessage(payload, transferList);
  });
}

test('tensor interchange crosses worker boundary between independent ESM and CJS instances', async () => {
  const source = Tensor.from(new Float32Array([1, 2, 3]), [3]);
  const exported = source.toInterchange({ copy: false });
  const result = await runWorker({ descriptor: exported.descriptor, mutate: false, useCjs: true }, exported.transferList);
  assert.deepEqual(result.before, [1, 2, 3]);
  assert.deepEqual(result.after, [1, 2, 3]);
  assert.equal(source.data.buffer.byteLength, 0);
});

test('copy interchange keeps sender storage attached and isolates worker writes', async () => {
  const source = CjsTensor.from(new Float32Array([4, 5, 6]), [3]);
  const exported = source.toInterchange();
  const result = await runWorker({ descriptor: exported.descriptor, mutate: true, useCjs: false }, exported.transferList);
  assert.deepEqual(result.before, [4, 5, 6]);
  assert.deepEqual(result.after, [77, 5, 6]);
  assert.equal(source.data.buffer.byteLength, 12);
  assert.deepEqual(source.toArray(), [4, 5, 6]);
});

test('shared tensor interchange remains visible across worker boundary', async t => {
  if (typeof SharedArrayBuffer !== 'function') return t.skip('SharedArrayBuffer is unavailable');
  const buffer = new SharedArrayBuffer(3 * Float32Array.BYTES_PER_ELEMENT);
  const source = Tensor.from(new Float32Array(buffer), [3]);
  source.set(8, 0).set(9, 1).set(10, 2);
  const exported = source.toInterchange({ copy: false });
  assert.deepEqual(exported.transferList, []);
  const result = await runWorker({ descriptor: exported.descriptor, mutate: true, useCjs: true });
  assert.deepEqual(result.before, [8, 9, 10]);
  assert.deepEqual(result.after, [77, 9, 10]);
  assert.equal(source.get(0), 77);
});

test('worker interchange preserves non-contiguous view metadata and logical values', async () => {
  const source = Tensor.from(new Float32Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), [3, 4])
    .transpose()
    .slice(0, 1, 4)
    .slice(1, 0, 3, 2);
  const expected = source.toArray();
  const exported = source.toInterchange({ copy: false });
  const result = await runWorker({ descriptor: exported.descriptor, mutate: false }, exported.transferList);
  assert.deepEqual(result.before, expected);
  assert.deepEqual(result.after, expected);
  assert.deepEqual(result.shape, Array.from(source.shape));
  assert.deepEqual(result.strides, Array.from(source.strides));
  assert.equal(result.offset, source.offset);
  assert.deepEqual(result.layout.byteStrides, source.strides.map(value => value * Float32Array.BYTES_PER_ELEMENT));
  assert.equal(result.layout.contiguous, false);
  assert.equal(source.data.buffer.byteLength, 0);
});

test('CJS tensor interchange crosses worker boundary into an independent ESM instance', async () => {
  const source = CjsTensor.from(new Float32Array([12, 13, 14]), [3]);
  const exported = source.toInterchange({ copy: false });
  const moduleSource = [
    "import { parentPort } from 'node:worker_threads';",
    "import { Tensor } from " + JSON.stringify(new URL('../../src/util/ml/tensor.mjs', import.meta.url).href) + ";",
    "parentPort.once('message', ({ descriptor, mutate }) => {",
    "  const tensor = Tensor.fromInterchange(descriptor);",
    "  const before = tensor.toArray();",
    "  if (mutate) tensor.set(88, 0);",
    "  parentPort.postMessage({ before, after: tensor.toArray(), shape: Array.from(tensor.shape) });",
    "});"
  ].join('\n');
  const workerUrl = new URL('data:text/javascript,' + encodeURIComponent(moduleSource));
  const worker = new Worker(workerUrl, { type: 'module' });
  const result = await new Promise((resolve, reject) => {
    worker.once('message', value => { worker.terminate(); resolve(value); });
    worker.once('error', error => { worker.terminate(); reject(error); });
    worker.postMessage({ descriptor: exported.descriptor, mutate: false }, exported.transferList);
  });
  assert.deepEqual(result.before, [12, 13, 14]);
  assert.deepEqual(result.after, [12, 13, 14]);
  assert.deepEqual(result.shape, [3]);
  assert.equal(source.data.buffer.byteLength, 0);
});

test('worker interchange preserves non-zero typed-array byte offsets for borrowed subarray storage', async () => {
  const backing = new Float32Array([90, 91, 12, 13, 14, 92]);
  const source = Tensor.from(backing.subarray(2, 5), [3]);
  const exported = source.toInterchange({ copy: false });
  assert.equal(exported.descriptor.storage.byteOffset, 2 * Float32Array.BYTES_PER_ELEMENT);
  assert.equal(exported.descriptor.layout.byteOffset, 2 * Float32Array.BYTES_PER_ELEMENT);
  const result = await runWorker({ descriptor: exported.descriptor, mutate: false }, exported.transferList);
  assert.deepEqual(result.before, [12, 13, 14]);
  assert.deepEqual(result.after, [12, 13, 14]);
  assert.equal(result.layout.byteOffset, 2 * Float32Array.BYTES_PER_ELEMENT);
  assert.equal(source.data.buffer.byteLength, 0);
});
