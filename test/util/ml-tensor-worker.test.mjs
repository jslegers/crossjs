import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { Tensor } from '../../src/util/ml/tensor.mjs';

const require = createRequire(import.meta.url);
const { Tensor: CjsTensor } = require('../../src/util/ml/tensor.cjs');
const esmUrl = pathToFileURL(resolve('src/util/ml/tensor.mjs')).href;
const cjsPath = resolve('src/util/ml/tensor.cjs');

function runWorker(payload, transferList = [], moduleKind = 'esm') {
  const source = `
    import { parentPort } from 'node:worker_threads';
    import { createRequire } from 'node:module';
    import { Tensor as EsmTensor } from ${JSON.stringify(esmUrl)};
    const require = createRequire(import.meta.url);
    const CjsTensor = require(${JSON.stringify(cjsPath)}).Tensor;
    parentPort.once('message', ({ descriptor, mutate, useCjs }) => {
      const T = useCjs ? CjsTensor : EsmTensor;
      const tensor = T.fromInterchange(descriptor);
      const before = tensor.toArray();
      if (mutate) tensor.set(77, 0);
      parentPort.postMessage({ before, after: tensor.toArray(), byteLength: tensor.data.buffer.byteLength });
    });
  `;
  const worker = new Worker(source, { eval: true, type: 'module' });
  return new Promise((resolve, reject) => {
    worker.once('message', value => { worker.terminate(); resolve(value); });
    worker.once('error', error => { worker.terminate(); reject(error); });
    worker.postMessage(payload, transferList);
  });
}

test('tensor interchange crosses worker boundary between independent ESM and CJS instances', async () => {
  const source = Tensor.from(new Float32Array([1, 2, 3]), [3]);
  const exported = source.toInterchange();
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
