import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Tensor } from '../../src/util/ml/tensor.mjs';
import { NDArray as ESMNDArray } from '../../src/util/nd-array.mjs';
const require = createRequire(import.meta.url);
const { Tensor: CjsTensor } = require('../../src/util/ml/tensor.cjs');
const { NDArray: CJSNDArray } = require('../../src/util/nd-array.cjs');

test('ESM and CommonJS Tensor instances interoperate without copying their backing storage', () => {
  const backing = new Float32Array([1, 2, 3, 4]);
  const cjsSource = CjsTensor.from(backing, [2, 2]);
  const esmWrapped = new Tensor(cjsSource);
  assert.deepEqual(esmWrapped.toArray(), [[1, 2], [3, 4]]);
  esmWrapped.set(9, 0, 1);
  assert.equal(cjsSource.get(0, 1), 9);

  const esmSource = Tensor.from(new Float32Array([5, 6, 7, 8]), [2, 2]).transpose();
  const cjsWrapped = new CjsTensor(esmSource);
  assert.deepEqual(cjsWrapped.toArray(), [[5, 7], [6, 8]]);
  cjsWrapped.set(10, 1, 0);
  assert.equal(esmSource.get(1, 0), 10);

  const copied = new Tensor(cjsSource, undefined, { copy: true });
  copied.set(11, 0, 0);
  assert.equal(cjsSource.get(0, 0), 1);

  const left = Tensor.from([[1, 2], [3, 4]], [2, 2]);
  const right = CjsTensor.from([[5, 6], [7, 8]], [2, 2]);
  assert.deepEqual(left.add(right).toArray(), [[6, 8], [10, 12]]);
  assert.deepEqual(right.add(left).toArray(), [[6, 8], [10, 12]]);
  assert.deepEqual(left.matmul(right).toArray(), [[19, 22], [43, 50]]);
  assert.deepEqual(right.matmul(left).toArray(), [[23, 34], [31, 46]]);
});

for (const [label, T, ArrayType] of [['ESM', Tensor, ESMNDArray], ['CJS', CjsTensor, CJSNDArray]]) {
  test(label + ': wraps NDArray storage without copying and preserves view semantics', () => {
    const array = ArrayType.from([1, 2, 3, 4], [2, 2]);
    const tensor = new T(array);
    assert.equal(tensor.device, 'cpu');
    assert.equal(tensor.storage, array.storage);
    const view = tensor.transpose();
    view.set(9, 0, 1);
    assert.equal(tensor.get(1, 0), 9);
    assert.deepEqual(tensor.copy().toArray(), [[1, 2], [9, 4]]);
    assert.notEqual(tensor.copy().storage, tensor.storage);
  });
  test(label + ': arithmetic, reductions and matrix multiplication reuse NDArray', () => {
    const a = T.from([[1, 2], [3, 4]], [2, 2]);
    const b = T.from([[2], [3]], [2, 1]);
    assert.deepEqual(a.add(1).toArray(), [[2, 3], [4, 5]]);
    assert.deepEqual(a.matmul(b).toArray(), [[8], [18]]);
    assert.equal(a.sum(), 10);
    assert.deepEqual(a.sum(0).toArray(), [4, 6]);
    assert.equal(a.mean(), 2.5);
  });
  test(label + ': transferable descriptors preserve logical views and validate input', () => {
    const source = T.from([0, 1, 2, 3, 4, 5], [2, 3]).transpose().slice(0, 1, 3);
    const transfer = source.toTransferable();
    const restored = T.fromTransferable(transfer.descriptor);
    assert.deepEqual(restored.toArray(), source.toArray());
    assert.deepEqual(restored.shape, source.shape);
    assert.equal(restored.dtype, source.dtype);
    const readonly = T.from([5], [1]).broadcastTo([3]);
    const restoredReadonly = T.fromTransferable(readonly.toTransferable().descriptor);
    assert.throws(() => restoredReadonly.set(8, 0), /read-only/);
    assert.throws(() => T.fromTransferable({ type: 'wrong', version: 1 }), /invalid tensor descriptor/);
  });
}

for (const [label, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(label + ': interchange descriptors expose byte layout and preserve strided views', () => {
    const source = T.from(new Float32Array([0, 1, 2, 3, 4, 5]), [2, 3]).transpose().slice(0, 1, 3);
    const exported = source.toInterchange();
    const descriptor = exported.descriptor;
    assert.equal(descriptor.type, 'crossjs.tensor');
    assert.equal(descriptor.layout.memoryDomain, 'host');
    assert.equal(descriptor.layout.contiguous, false);
    assert.deepEqual(descriptor.layout.byteStrides, source.strides.map(value => value * 4));
    assert.equal(descriptor.layout.byteOffset, source.data.byteOffset + source.offset * 4);
    const restored = T.fromInterchange(descriptor);
    assert.deepEqual(restored.toArray(), source.toArray());
    assert.deepEqual(restored.strides, source.strides);
    assert.equal(restored.dtype, 'float32');
  });
}

test('tensor interchange rejects inconsistent layout metadata', () => {
  const descriptor = Tensor.from([1, 2, 3, 4], [2, 2]).toInterchange().descriptor;
  const malformed = { ...descriptor, layout: { ...descriptor.layout, byteOffset: descriptor.layout.byteOffset + 4 } };
  assert.throws(() => Tensor.fromInterchange(malformed), /layout does not match/);
});

test('tensor interchange byte offsets describe the exported buffer, including copied subviews', () => {
  const backing = new Float32Array([90, 91, 0, 1, 2, 3, 4, 5]);
  const source = Tensor.from(backing.subarray(2), [2, 3]).transpose().slice(0, 1, 3);
  const exported = source.toInterchange();
  assert.equal(exported.descriptor.storage.byteOffset, 0);
  assert.equal(exported.descriptor.layout.byteOffset, source.offset * Float32Array.BYTES_PER_ELEMENT);
  assert.deepEqual(Tensor.fromInterchange(exported.descriptor).toArray(), source.toArray());
});


test('tensor interchange requires layout metadata while legacy transferable descriptors remain accepted', () => {
  for (const T of [Tensor, CjsTensor]) {
    const descriptor = T.from([1, 2, 3, 4], [2, 2]).toInterchange().descriptor;
    const { layout, ...legacy } = descriptor;
    assert.ok(layout);
    assert.doesNotThrow(() => T.fromTransferable(legacy));
    assert.throws(() => T.fromInterchange(legacy), /invalid tensor interchange descriptor/);
    const inconsistent = { ...descriptor, layout: { ...layout, memoryDomain: 'shared', ownership: 'borrowed' } };
    assert.throws(() => T.fromInterchange(inconsistent), /layout does not match/);
  }
});

if (typeof SharedArrayBuffer === 'function') {
  test('shared tensor interchange preserves shared-memory ownership without a transfer list', () => {
    for (const T of [Tensor, CjsTensor]) {
      const buffer = new SharedArrayBuffer(4 * Float32Array.BYTES_PER_ELEMENT);
      const tensor = T.from(new Float32Array(buffer), [4]);
      const exported = tensor.toInterchange({ copy: false });
      assert.equal(exported.descriptor.layout.memoryDomain, 'shared');
      assert.equal(exported.descriptor.layout.ownership, 'shared');
      assert.deepEqual(exported.transferList, []);
      const restored = T.fromInterchange(exported.descriptor);
      assert.equal(restored.storage.memoryDomain, 'shared');
      assert.equal(restored.storage.ownership, 'shared');
    }
  });
}

for (const [label, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(label + ': Transformers.js CPU tensor adapter maps type, dims and typed data', () => {
    class ExternalTensor {
      constructor(type, data, dims) { this.type = type; this.data = data; this.dims = dims; this.location = 'cpu'; }
      tolist() {
        const visit = (axis, offset) => {
          if (axis === this.dims.length) return this.data[offset];
          const stride = this.dims.slice(axis + 1).reduce((a, b) => a * b, 1);
          return Array.from({ length: this.dims[axis] }, (_, i) => visit(axis + 1, offset + i * stride));
        };
        return this.dims.length ? visit(0, 0) : this.data[0];
      }
    }
    const external = new ExternalTensor('float32', new Float32Array([0, 1, 2, 3, 4, 5]), [2, 3]);
    const tensor = T.fromTransformersJS(external);
    assert.deepEqual(tensor.shape, [2, 3]);
    assert.deepEqual(tensor.toArray(), [[0, 1, 2], [3, 4, 5]]);
    const roundTrip = tensor.transpose().toTransformersJS(ExternalTensor);
    assert.equal(roundTrip.type, 'float32');
    assert.deepEqual(roundTrip.dims, [3, 2]);
    assert.deepEqual(roundTrip.tolist(), [[0, 3], [1, 4], [2, 5]]);
    assert.throws(() => tensor.transpose().toTransformersJS(ExternalTensor, { copy: false }), /contiguous/);
    assert.throws(() => T.fromTransformersJS({ ...external, location: 'gpu-buffer' }), /only CPU/);
  });
}


for (const [label, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(label + ': Transformers.js import makes copy and borrowed-memory semantics explicit', () => {
    const source = new Float32Array([1, 2, 3, 4]);
    const copied = T.fromTransformersJS({ type: 'float32', data: source, dims: [2, 2], location: 'cpu' });
    assert.notEqual(copied.data.buffer, source.buffer);
    source[0] = 9;
    assert.equal(copied.get(0, 0), 1);

    const borrowed = T.fromTransformersJS(
      { type: 'float32', data: source, dims: [2, 2], location: 'cpu' },
      { copy: false }
    );
    assert.equal(borrowed.data.buffer, source.buffer);
    source[1] = 8;
    assert.equal(borrowed.get(0, 1), 8);
  });

  test(label + ': Transformers.js export preserves typed storage and copy policy', () => {
    class ExternalTensor {
      constructor(type, data, dims) {
        this.type = type;
        this.data = data;
        this.dims = dims;
        this.location = 'cpu';
      }
    }
    const backing = new Float32Array([90, 1, 2, 3, 4, 91]);
    const tensor = T.from(backing.subarray(1, 5), [2, 2]);
    const borrowed = tensor.toTransformersJS(ExternalTensor, { copy: false });
    assert.equal(borrowed.type, 'float32');
    assert.deepEqual(borrowed.dims, [2, 2]);
    assert.ok(borrowed.data instanceof Float32Array);
    assert.equal(borrowed.data.buffer, backing.buffer);
    assert.equal(borrowed.data.byteOffset, backing.byteOffset + Float32Array.BYTES_PER_ELEMENT);
    borrowed.data[0] = 7;
    assert.equal(tensor.get(0, 0), 7);

    const copied = tensor.toTransformersJS(ExternalTensor);
    assert.notEqual(copied.data.buffer, tensor.data.buffer);
    copied.data[1] = 99;
    assert.equal(tensor.get(0, 1), 2);
  });

  test(label + ': Transformers.js adapter rejects malformed and unsupported CPU descriptors', () => {
    const base = { type: 'float32', data: new Float32Array([1, 2]), dims: [2], location: 'cpu' };
    assert.throws(() => T.fromTransformersJS(null), /invalid Transformers.js tensor/);
    assert.throws(() => T.fromTransformersJS({ ...base, dims: [-1] }), /invalid Transformers.js tensor dimensions/);
    assert.throws(() => T.fromTransformersJS({ ...base, dims: [3] }), /data length does not match/);
    assert.throws(() => T.fromTransformersJS({ ...base, type: 'float16' }), /unsupported dtype/);
    assert.throws(() => T.fromTransformersJS({ ...base, data: new DataView(new ArrayBuffer(8)) }), /must be an array or typed array/);
    assert.throws(() => T.fromTransformersJS({ ...base, location: 'gpu' }), /only CPU/);
    assert.throws(() => T.from([1], [1]).toTransformersJS(null), /constructor is required/);
  });
}


for (const [label, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(label + ': Transformers.js import rejects typed storage that contradicts declared dtype', () => {
    assert.throws(() => T.fromTransformersJS({
      type: 'int32', data: new Float32Array([1, 2]), dims: [2], location: 'cpu'
    }), /type does not match/);
    assert.throws(() => T.fromTransformersJS({
      type: 'float32', data: new Int32Array([1, 2]), dims: [2], location: 'cpu'
    }), /type does not match/);
    const arrayInput = T.fromTransformersJS({
      type: 'int32', data: [1, 2], dims: [2], location: 'cpu'
    });
    assert.equal(arrayInput.dtype, 'int32');
    assert.deepEqual(arrayInput.toArray(), [1, 2]);
  });
}


for (const [label, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(label + ': Transformers.js adapter preserves every directly mapped numeric typed-array dtype', () => {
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
    class ExternalTensor {
      constructor(type, data, dims) { this.type = type; this.data = data; this.dims = dims; this.location = 'cpu'; }
    }
    for (const [dtype, ArrayType, values] of cases) {
      const external = new ExternalTensor(dtype, new ArrayType(values), [3]);
      const imported = T.fromTransformersJS(external);
      assert.equal(imported.dtype, dtype, dtype);
      assert.deepEqual(imported.toArray(), values, dtype);
      const exported = imported.toTransformersJS(ExternalTensor);
      assert.equal(exported.type, dtype, dtype);
      assert.ok(exported.data instanceof ArrayType, dtype);
      assert.deepEqual(Array.from(exported.data), values, dtype);
    }
  });
}


for (const [label, T] of [['ESM', Tensor], ['CJS', CjsTensor]]) {
  test(label + ': Transformers.js adapter rejects typed-array classes without a supported numeric dtype mapping', () => {
    const base = { type: 'float32', dims: [1], location: 'cpu' };
    if (typeof BigInt64Array === 'function') {
      assert.throws(
        () => T.fromTransformersJS({ ...base, data: new BigInt64Array([1n]) }),
        /unsupported Transformers.js typed-array storage/
      );
    }
    if (typeof BigUint64Array === 'function') {
      assert.throws(
        () => T.fromTransformersJS({ ...base, data: new BigUint64Array([1n]) }),
        /unsupported Transformers.js typed-array storage/
      );
    }
    assert.throws(
      () => T.fromTransformersJS({ ...base, data: new DataView(new ArrayBuffer(4)) }),
      /must be an array or typed array/
    );
  });
}
