import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { Tensor } from '../../src/util/ml/tensor.mjs';
import { NDArray } from '../../src/util/nd-array.mjs';
import { NumericStorage } from '../../src/util/storage.mjs';

const require = createRequire(import.meta.url);
const { Tensor: CjsTensor } = require('../../src/util/ml/tensor.cjs');
const { NDArray: CjsNDArray } = require('../../src/util/nd-array.cjs');
const { NumericStorage: CjsNumericStorage } = require('../../src/util/storage.cjs');
const fixturePath = fileURLToPath(new URL('../../conformance/tensor-interchange/reference-fixtures.json', import.meta.url));
const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));

function flatten(value, output = []) {
  if (Array.isArray(value)) for (const item of value) flatten(item, output);
  else if (value !== undefined) output.push(value);
  return output;
}

for (const [provider, cases] of Object.entries(fixture.cases)) {
  for (const reference of cases) {
    for (const [runtime, T, ArrayType, StorageType] of [
      ['ESM', Tensor, NDArray, NumericStorage],
      ['CJS', CjsTensor, CjsNDArray, CjsNumericStorage]
    ]) {
      test(`${runtime}: ${provider} reference layout — ${reference.name}`, () => {
        const storage = new StorageType(new Float32Array(reference.storage));
        if (!reference.crossjsSupported) {
          assert.throws(() => new ArrayType(storage, reference.shape, {
            dtype: 'float32', offset: reference.offset, strides: reference.strides, readonly: reference.readonly
          }), /negative stride/i);
          return;
        }
        const tensor = new T(new ArrayType(storage, reference.shape, {
          dtype: 'float32', offset: reference.offset, strides: reference.strides, readonly: reference.readonly
        }));
        assert.deepEqual(Array.from(tensor.shape), reference.shape);
        assert.deepEqual(Array.from(tensor.strides), reference.strides);
        assert.equal(tensor.offset, reference.offset);
        assert.equal(tensor.dtype, reference.dtype);
        assert.equal(tensor.array.isContiguous(), reference.contiguous);
        assert.equal(tensor.readonly, reference.readonly);
        assert.equal(reference.overlapping, reference.shape.reduce((size, dimension) => size * dimension, 1) > 0 && reference.shape.some((dimension, index) => dimension > 1 && reference.strides[index] === 0));
        assert.deepEqual(flatten(tensor.toArray()), reference.values);

        const borrowed = tensor.toInterchange({ copy: false });
        const descriptor = borrowed.descriptor;
        assert.deepEqual(descriptor.shape, reference.shape);
        assert.deepEqual(descriptor.strides, reference.strides);
        assert.equal(descriptor.offset, reference.offset);
        assert.equal(descriptor.readonly, reference.readonly);
        assert.equal(descriptor.layout.byteOffset,
          descriptor.storage.byteOffset + reference.offset * Float32Array.BYTES_PER_ELEMENT);
        assert.deepEqual(descriptor.layout.byteStrides,
          reference.strides.map(stride => stride * Float32Array.BYTES_PER_ELEMENT));
        assert.equal(descriptor.layout.contiguous, reference.contiguous);
        assert.equal(descriptor.layout.memoryDomain, 'host');
        assert.equal(descriptor.layout.ownership, 'borrowed');
        assert.equal(descriptor.storage.buffer, storage.buffer);
        const restored = T.fromInterchange(descriptor);
        assert.equal(restored.readonly, reference.readonly);
        assert.deepEqual(flatten(restored.toArray()), reference.values);
        if (reference.readonly) assert.throws(() => restored.set(99, 0, 0), /read-only/);

        const copied = tensor.toInterchange({ copy: true });
        assert.notEqual(copied.descriptor.storage.buffer, storage.buffer);
        const copiedRestored = T.fromInterchange(copied.descriptor);
        assert.equal(copiedRestored.readonly, reference.readonly);
        assert.deepEqual(flatten(copiedRestored.toArray()), reference.values);
      });
    }
  }
}

test('reference fixture records external framework provenance and negative-stride support', () => {
  assert.match(fixture.references.numpy, /^2\./);
  assert.match(fixture.references.pytorch, /^2\./);
  const negative = fixture.cases.numpy.find(item => item.name === 'negative-stride');
  assert.equal(negative.crossjsSupported, true);
  assert.equal(negative.reason, undefined);
  assert.ok(fixture.cases.pytorch.every(item => item.crossjsSupported));
});


for (const [runtime, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(`${runtime}: NumPy/PyTorch numeric dtype interchange preserves typed storage`, () => {
    const cases = [
      { dtype: 'float64', data: new Float64Array([1.25, -2.5, 3.75, 4.5]), Type: Float64Array },
      { dtype: 'int16', data: new Int16Array([-32768, -7, 0, 32767]), Type: Int16Array },
      { dtype: 'uint8', data: new Uint8Array([0, 1, 127, 255]), Type: Uint8Array },
      { dtype: 'uint8clamped', data: new Uint8ClampedArray([0, 1, 127, 255]), Type: Uint8ClampedArray }
    ];
    for (const reference of cases) {
      const tensor = T.from(reference.data, [2, 2]);
      assert.equal(tensor.dtype, reference.dtype);
      assert.ok(tensor.data instanceof reference.Type);
      const exported = tensor.toInterchange({ copy: false });
      assert.equal(exported.descriptor.dtype, reference.dtype);
      assert.equal(exported.descriptor.layout.byteOffset, 0);
      assert.deepEqual(exported.descriptor.layout.byteStrides,
        [2 * reference.Type.BYTES_PER_ELEMENT, reference.Type.BYTES_PER_ELEMENT]);
      assert.equal(exported.descriptor.layout.contiguous, true);
      assert.equal(exported.descriptor.layout.ownership, 'borrowed');
      assert.equal(exported.descriptor.storage.buffer, reference.data.buffer);
      const restored = T.fromInterchange(exported.descriptor);
      assert.ok(restored.data instanceof reference.Type);
      assert.equal(restored.dtype, reference.dtype);
      assert.deepEqual(Array.from(restored.data), Array.from(reference.data));
      assert.deepEqual(restored.toArray(), [[reference.data[0], reference.data[1]], [reference.data[2], reference.data[3]]]);
    }
  });
}
