import _____nd_array from '../nd-array.mjs';
import _____storage from '../storage.mjs';
import _____dtype from '../dtype.mjs';
const module = { exports: {} };
(function (module, exports) {
const { NDArray } = _____nd_array;
const { NumericStorage } = _____storage;
const { dtypeForTypedArray, isNumericDType } = _____dtype;

const TENSOR_BRAND = Symbol.for('crossjs.Tensor');

function isTensor(value) {
  return value !== null && (typeof value === 'object' || typeof value === 'function') && value[TENSOR_BRAND] === true;
}

function unwrap(value) {
  if (!isTensor(value)) return value;
  const array = value.array;
  if (array instanceof NDArray) return array;
  if (!array || !Array.isArray(array.shape) || !Array.isArray(array.strides) ||
      !Number.isSafeInteger(array.offset) || typeof array.dtype !== 'string' ||
      !ArrayBuffer.isView(array.data) || dtypeForTypedArray(array.data) !== array.dtype) {
    throw new TypeError('invalid CrossJS tensor instance');
  }
  return NDArray.from(array.data, Array.from(array.shape), {
    dtype: array.dtype,
    offset: array.offset,
    strides: Array.from(array.strides),
    readonly: array.readonly === true
  });
}

/**
 * ML-oriented tensor facade over CrossJS NDArray and NumericStorage.
 * CPU is the only storage device in this initial contract; accelerators are
 * selected by compute adapters and must not be implied by this metadata.
 * @publicApi
 * @class Tensor
 * @module util.ml
 */
class Tensor {
  constructor(data, shape, options = {}) {
    if (isTensor(data)) {
      if (shape !== undefined) throw new TypeError('shape must be omitted when wrapping a Tensor');
      const array = unwrap(data);
      this.array = options.copy ? array.copy() : array;
    } else if (data instanceof NDArray) {
      if (shape !== undefined) throw new TypeError('shape must be omitted when wrapping an NDArray');
      this.array = options.copy ? data.copy() : data;
    } else {
      if (shape === undefined) throw new TypeError('shape is required when constructing a Tensor from data');
      this.array = NDArray.from(data, shape, options);
    }
    Object.defineProperty(this, TENSOR_BRAND, { value: true });
    Object.freeze(this);
  }

  static from(data, shape, options) { return new Tensor(data, shape, options); }

  /** Import a CPU tensor-shaped object compatible with the internal Transformers.js Tensor helper. */
  static fromTransformersJS(value, options = {}) {
    if (!value || !Array.isArray(value.dims) || typeof value.type !== 'string') {
      throw new TypeError('invalid Transformers.js tensor');
    }
    if (value.location !== undefined && value.location !== 'cpu') {
      throw new TypeError('only CPU Transformers.js tensors can be imported');
    }
    if (!isNumericDType(value.type)) throw new TypeError('unsupported dtype: ' + value.type);
    const data = value.data;
    if (!Array.isArray(data) && !(ArrayBuffer.isView(data) && !(data instanceof DataView))) {
      throw new TypeError('Transformers.js tensor data must be an array or typed array');
    }
    if (!isNumericDType(value.type)) throw new TypeError('unsupported dtype: ' + value.type);
    const actualDType = ArrayBuffer.isView(data) ? dtypeForTypedArray(data) : undefined;
    if (ArrayBuffer.isView(data) && !actualDType) {
      throw new TypeError('unsupported Transformers.js typed-array storage');
    }
    if (actualDType && actualDType !== value.type) {
      throw new TypeError('Transformers.js tensor type does not match its typed-array data');
    }
    let size = 1;
    for (const dimension of value.dims) {
      if (!Number.isSafeInteger(dimension) || dimension < 0) throw new RangeError('invalid Transformers.js tensor dimensions');
      size *= dimension;
      if (!Number.isSafeInteger(size)) throw new RangeError('Transformers.js tensor size exceeds the safe integer range');
    }
    if (data.length !== size) throw new RangeError('Transformers.js tensor data length does not match dimensions');
    const input = options.copy === false || !ArrayBuffer.isView(data) ? data : new data.constructor(data);
    return Tensor.from(input, value.dims, { dtype: value.type, copy: false });
  }
  static zeros(shape, options) { return new Tensor(NDArray.zeros(shape, options)); }
  static ones(shape, options) { return new Tensor(NDArray.ones(shape, options)); }

  static fromInterchange(value) {
    if (!value || !value.layout) throw new TypeError('invalid tensor interchange descriptor');
    return Tensor.fromTransferable(value);
  }
  static fromTransferable(value) {
    if (!value || value.type !== 'crossjs.tensor' || value.version !== 1 || !value.storage) {
      throw new TypeError('invalid tensor descriptor');
    }
    const storage = NumericStorage.fromTransferable(value.storage);
    const array = NDArray.from(storage, value.shape, {
      dtype: value.dtype,
      offset: value.offset,
      strides: value.strides,
      readonly: value.readonly === true
    });
    const tensor = new Tensor(array);
    if (value.layout !== undefined) {
      const layout = value.layout;
      const expectedByteOffset = tensor.data.byteOffset + tensor.offset * tensor.data.BYTES_PER_ELEMENT;
      const expectedByteStrides = tensor.strides.map(stride => stride * tensor.data.BYTES_PER_ELEMENT);
      if (!layout || !['host', 'shared'].includes(layout.memoryDomain) || layout.memoryDomain !== tensor.storage.memoryDomain || !['owned', 'borrowed', 'shared'].includes(layout.ownership) || layout.ownership !== tensor.storage.ownership || typeof layout.contiguous !== 'boolean' || layout.contiguous !== tensor.array.isContiguous() || layout.byteOffset !== expectedByteOffset || !Array.isArray(layout.byteStrides) || layout.byteStrides.length !== expectedByteStrides.length || layout.byteStrides.some((stride, index) => stride !== expectedByteStrides[index])) {
        throw new TypeError('tensor interchange layout does not match storage and view metadata');
      }
    }
    return tensor;
  }

  get shape() { return this.array.shape; }
  get strides() { return this.array.strides; }
  get offset() { return this.array.offset; }
  get dtype() { return this.array.dtype; }
  get size() { return this.array.size; }
  get rank() { return this.array.rank; }
  get data() { return this.array.data; }
  get storage() { return this.array.storage; }
  get device() { return 'cpu'; }
  get readonly() { return this.array.readonly; }

  get(...indices) { return this.array.get(...indices); }
  set(value, ...indices) { this.array.set(value, ...indices); return this; }
  toArray() { return this.array.toArray(); }
  toNDArray(options = {}) { return options.copy ? this.array.copy() : this.array; }
  copy() { return new Tensor(this.array.copy()); }
  reshape(shape) { return new Tensor(this.array.reshape(shape)); }
  transpose(axes) { return new Tensor(this.array.transpose(axes)); }
  slice(axis, start, end, step) { return new Tensor(this.array.slice(axis, start, end, step)); }
  broadcastTo(shape) { return new Tensor(this.array.broadcastTo(shape)); }
  map(callback, options) { return new Tensor(this.array.map(callback, options)); }
  sum(axis, options) { return axis === undefined ? this.array.sum() : new Tensor(this.array.sum(axis, options)); }
  mean(axis, options) { return axis === undefined ? this.array.mean() : new Tensor(this.array.mean(axis, options)); }
  min(axis, options) { return axis === undefined ? this.array.min() : new Tensor(this.array.min(axis, options)); }
  max(axis, options) { return axis === undefined ? this.array.max() : new Tensor(this.array.max(axis, options)); }
  add(other) { return new Tensor(this.array.add(unwrap(other))); }
  subtract(other) { return new Tensor(this.array.subtract(unwrap(other))); }
  multiply(other) { return new Tensor(this.array.multiply(unwrap(other))); }
  divide(other) { return new Tensor(this.array.divide(unwrap(other))); }
  matmul(other) { return new Tensor(this.array.matmul(unwrap(other))); }


  /** Export to a supplied Transformers.js-compatible constructor without adding a runtime dependency. */
  toTransformersJS(TensorConstructor, options = {}) {
    if (typeof TensorConstructor !== 'function') throw new TypeError('Transformers.js Tensor constructor is required');
    if (options.copy === false && !this.array.isContiguous()) {
      throw new TypeError('copy:false requires a contiguous CrossJS tensor');
    }
    const data = options.copy === false
      ? this.data.subarray(this.offset, this.offset + this.size)
      : this.array.copy().data;
    return new TensorConstructor(this.dtype, data, Array.from(this.shape));
  }

  /** Export a versioned, provider-neutral CPU tensor interchange descriptor. */
  toInterchange(options = {}) { return this.toTransferable(options); }
  toTransferable(options = {}) {
    const { descriptor, transferList } = this.storage.toTransferable({ copy: options.copy !== false });
    return {
      descriptor: Object.freeze({
        type: 'crossjs.tensor',
        version: 1,
        dtype: this.dtype,
        shape: Array.from(this.shape),
        strides: Array.from(this.strides),
        offset: this.offset,
        readonly: this.readonly,
        layout: Object.freeze({ memoryDomain: options.copy === false ? this.storage.memoryDomain : 'host', ownership: this.storage.memoryDomain === 'shared' && options.copy === false ? 'shared' : 'borrowed', contiguous: this.array.isContiguous(), byteOffset: descriptor.byteOffset + this.offset * this.data.BYTES_PER_ELEMENT, byteStrides: Object.freeze(this.strides.map(stride => stride * this.data.BYTES_PER_ELEMENT)) }),
        storage: descriptor
      }),
      transferList
    };
  }
}

module.exports = { Tensor };
})(module, module.exports);

export default module.exports;
export const { Tensor } = module.exports;
