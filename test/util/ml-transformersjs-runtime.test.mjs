import test from 'node:test';
import assert from 'node:assert/strict';
import { Tensor as CrossTensor } from '../../src/util/ml/tensor.mjs';

let TransformersTensor;
try {
  ({ Tensor: TransformersTensor } = await import('@huggingface/transformers'));
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND' && error?.code !== 'MODULE_NOT_FOUND') throw error;
}

const optional = TransformersTensor ? test : test.skip;

optional('Transformers.js runtime: CPU tensor import preserves dtype, shape and values', () => {
  const external = new TransformersTensor(
    'float32',
    new Float32Array([1, 2, 3, 4, 5, 6]),
    [2, 3]
  );
  const tensor = CrossTensor.fromTransformersJS(external);
  assert.equal(tensor.dtype, 'float32');
  assert.deepEqual(tensor.shape, [2, 3]);
  assert.deepEqual(tensor.toArray(), [[1, 2, 3], [4, 5, 6]]);
});

optional('Transformers.js runtime: CrossJS export round-trips through the real constructor', () => {
  const source = CrossTensor.from(
    new Float32Array([90, 1, 2, 3, 4, 91]).subarray(1, 5),
    [2, 2]
  );
  const external = source.toTransformersJS(TransformersTensor);
  assert.ok(external instanceof TransformersTensor);
  assert.equal(external.type, 'float32');
  assert.deepEqual(external.dims, [2, 2]);
  assert.deepEqual(external.tolist(), [[1, 2], [3, 4]]);

  const borrowed = source.toTransformersJS(TransformersTensor, { copy: false });
  assert.equal(borrowed.data.buffer, source.data.buffer);
  assert.equal(borrowed.data.byteOffset, source.data.byteOffset + source.offset * Float32Array.BYTES_PER_ELEMENT);
  borrowed.data[0] = 7;
  assert.equal(source.get(0, 0), 7);
});

optional('Transformers.js runtime: import copy and borrow policies preserve observable ownership', () => {
  const source = new Float32Array([1, 2, 3, 4]);
  const external = new TransformersTensor('float32', source, [2, 2]);

  const copied = CrossTensor.fromTransformersJS(external);
  assert.notEqual(copied.data.buffer, source.buffer);
  source[0] = 9;
  assert.equal(copied.get(0, 0), 1);

  const borrowed = CrossTensor.fromTransformersJS(external, { copy: false });
  assert.equal(borrowed.data.buffer, source.buffer);
  source[1] = 8;
  assert.equal(borrowed.get(0, 1), 8);
});

optional('Transformers.js runtime: strided exports materialize by default and reject unsafe borrowing', () => {
  const source = CrossTensor.from(new Float32Array([1, 2, 3, 4, 5, 6]), [2, 3]);
  const transposed = source.transpose();
  const external = transposed.toTransformersJS(TransformersTensor);

  assert.deepEqual(external.dims, [3, 2]);
  assert.deepEqual(external.tolist(), [[1, 4], [2, 5], [3, 6]]);
  assert.notEqual(external.data.buffer, source.data.buffer);
  assert.throws(() => transposed.toTransformersJS(TransformersTensor, { copy: false }), /contiguous/);
});


optional('Transformers.js runtime: int32 tensors preserve dtype, scalar shape and empty dimensions', () => {
  const integer = new TransformersTensor('int32', new Int32Array([-7, 0, 42, 900]), [2, 2]);
  const imported = CrossTensor.fromTransformersJS(integer);
  assert.equal(imported.dtype, 'int32');
  assert.deepEqual(imported.shape, [2, 2]);
  assert.deepEqual(imported.toArray(), [[-7, 0], [42, 900]]);
  const exported = imported.toTransformersJS(TransformersTensor);
  assert.equal(exported.type, 'int32');
  assert.deepEqual(exported.dims, [2, 2]);
  assert.deepEqual(exported.tolist(), [[-7, 0], [42, 900]]);

  const scalar = new TransformersTensor('float32', new Float32Array([3.5]), []);
  const scalarRoundTrip = CrossTensor.fromTransformersJS(scalar).toTransformersJS(TransformersTensor);
  assert.deepEqual(scalarRoundTrip.dims, []);
  assert.equal(scalarRoundTrip.tolist(), 3.5);

  const empty = new TransformersTensor('float32', new Float32Array(0), [0, 2]);
  const emptyRoundTrip = CrossTensor.fromTransformersJS(empty).toTransformersJS(TransformersTensor);
  assert.deepEqual(emptyRoundTrip.dims, [0, 2]);
  assert.deepEqual(emptyRoundTrip.tolist(), []);
});


optional('Transformers.js runtime: declared dtype must match typed-array storage', () => {
  assert.throws(
    () => CrossTensor.fromTransformersJS({
      type: 'int32',
      data: new Float32Array([1, 2]),
      dims: [2],
      location: 'cpu'
    }),
    /type does not match/
  );
  assert.throws(
    () => CrossTensor.fromTransformersJS({
      type: 'float32',
      data: new Int32Array([1, 2]),
      dims: [2],
      location: 'cpu'
    }),
    /type does not match/
  );
  const converted = CrossTensor.fromTransformersJS({
    type: 'int32',
    data: [1, 2],
    dims: [2],
    location: 'cpu'
  });
  assert.equal(converted.dtype, 'int32');
  assert.deepEqual(converted.toArray(), [1, 2]);
});

optional('Transformers.js runtime: supported numeric dtype matrix round-trips without reinterpretation', () => {
  const cases = [
    ['float64', Float64Array, [-1.25, 0, 9.5]],
    ['float32', Float32Array, [-1.25, 0, 9.5]],
    ['int32', Int32Array, [-7, 0, 42]],
    ['uint32', Uint32Array, [0, 42, 900]],
    ['int16', Int16Array, [-7, 0, 42]],
    ['uint16', Uint16Array, [0, 42, 900]],
    ['int8', Int8Array, [-7, 0, 42]],
    ['uint8', Uint8Array, [0, 42, 200]]
  ];

  for (const [dtype, ArrayType, values] of cases) {
    const external = new TransformersTensor(dtype, new ArrayType(values), [3]);
    const imported = CrossTensor.fromTransformersJS(external);
    assert.equal(imported.dtype, dtype, dtype);
    assert.deepEqual(imported.toArray(), values, dtype);
    const exported = imported.toTransformersJS(TransformersTensor);
    assert.equal(exported.type, dtype, dtype);
    assert.ok(exported.data instanceof ArrayType, dtype);
    assert.deepEqual(exported.tolist(), values, dtype);
  }
});
