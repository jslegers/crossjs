import test from 'node:test';
import assert from 'node:assert/strict';
import { Tensor } from '../../src/util/ml/tensor.mjs';

let TransformersTensor;
try {
  ({ Tensor: TransformersTensor } = await import('@huggingface/transformers'));
} catch {
  // The runtime is intentionally optional. This test activates in environments
  // that install @huggingface/transformers alongside CrossJS.
}

test('optional @huggingface/transformers CPU tensor interoperability', {
  skip: !TransformersTensor && '@huggingface/transformers is not installed'
}, () => {
  const external = new TransformersTensor(
    'float32',
    new Float32Array([0, 1, 2, 3, 4, 5]),
    [2, 3]
  );
  const imported = Tensor.fromTransformersJS(external);
  assert.deepEqual(imported.shape, external.dims);
  assert.deepEqual(imported.toArray(), external.tolist());

  const exported = imported.transpose().toTransformersJS(TransformersTensor);
  assert.deepEqual(exported.dims, [3, 2]);
  assert.deepEqual(exported.tolist(), [[0, 3], [1, 4], [2, 5]]);
});
