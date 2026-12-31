// GENERATED from src/util/nd-array.cjs by scripts/generate-esm.cjs. Do not edit.
import ____storage from './storage.mjs';
const module = { exports: {} };
(function (module, exports) {

const { NumericStorage } = ____storage;

const DTYPES = Object.freeze({
  float64: Float64Array,
  float32: Float32Array,
  int32: Int32Array,
  uint32: Uint32Array,
  int16: Int16Array,
  uint16: Uint16Array,
  int8: Int8Array,
  uint8: Uint8Array,
  uint8clamped: Uint8ClampedArray
});
const ARRAY_DTYPES = new Map(Object.entries(DTYPES).map(([name, Type]) => [Type, name]));

function normalizeShape(shape) {
  if (!Array.isArray(shape)) throw new TypeError('shape must be an array');
  const result = shape.map((dimension) => {
    if (!Number.isSafeInteger(dimension) || dimension < 0) throw new RangeError('shape dimensions must be non-negative safe integers');
    return dimension;
  });
  const size = result.reduce((product, dimension) => product * dimension, 1);
  if (!Number.isSafeInteger(size)) throw new RangeError('array size exceeds the safe integer range');
  return { shape: result, size };
}
function makeStrides(shape) {
  const strides = new Array(shape.length);
  let stride = 1;
  for (let i = shape.length - 1; i >= 0; i--) {
    strides[i] = stride;
    stride *= shape[i];
  }
  return strides;
}
function normalizeAxis(axis, rank) {
  if (!Number.isInteger(axis)) throw new TypeError('axis must be an integer');
  const normalized = axis < 0 ? axis + rank : axis;
  if (normalized < 0 || normalized >= rank) throw new RangeError('axis out of range');
  return normalized;
}
function inferDtype(data, dtype) {
  if (dtype !== undefined) {
    if (!Object.prototype.hasOwnProperty.call(DTYPES, dtype)) throw new TypeError('unsupported dtype: ' + dtype);
    return dtype;
  }
  if (data instanceof NumericStorage) return data.dtype;
  if (ArrayBuffer.isView(data) && ARRAY_DTYPES.has(data.constructor)) return ARRAY_DTYPES.get(data.constructor);
  return 'float64';
}
function flattenValues(value, output) {
  if (Array.isArray(value) || (ArrayBuffer.isView(value) && !(value instanceof DataView))) {
    for (const item of value) flattenValues(item, output);
  } else {
    output.push(value);
  }
}

/**
 * Shared typed-array-backed N-dimensional numerical storage.
 * Views share their backing buffer; copy() creates independent storage.
 * @publicApi
 * @module util.nd-array
 */
class NDArray {
  constructor(data, shape, options = {}) {
    const normalized = normalizeShape(shape);
    const dtype = inferDtype(data, options.dtype);
    if (data instanceof NumericStorage && options.dtype !== undefined && options.dtype !== data.dtype) throw new TypeError('cannot reinterpret NumericStorage with another dtype');
    const storage = data instanceof NumericStorage ? data : new NumericStorage(data, { dtype, length: normalized.size });
    const strides = options.strides === undefined ? makeStrides(normalized.shape) : Array.from(options.strides);
    if (strides.length !== normalized.shape.length || strides.some((stride) => !Number.isSafeInteger(stride) || stride < 0)) {
      throw new RangeError('strides must be non-negative safe integers matching the shape rank');
    }
    const offset = options.offset === undefined ? 0 : options.offset;
    if (!Number.isSafeInteger(offset) || offset < 0) throw new RangeError('offset must be a non-negative safe integer');
    let maximum = offset;
    if (normalized.size) for (let i = 0; i < normalized.shape.length; i++) maximum += (normalized.shape[i] - 1) * strides[i];
    if (offset > storage.length || (normalized.size && maximum >= storage.length)) throw new RangeError('view exceeds backing storage');
    this.storage = storage;
    this.data = storage.data;
    this.shape = Object.freeze(normalized.shape);
    this.strides = Object.freeze(strides);
    this.offset = offset;
    this.dtype = dtype;
    this.size = normalized.size;
    this.rank = normalized.shape.length;
    this.readonly = options.readonly === true || storage.readonly;
  }

  static from(data, shape, options) {
    if (shape === undefined) {
      const values = [];
      flattenValues(data, values);
      throw new TypeError('shape is required; pass the intended dimensions explicitly');
    }
    if (data instanceof NumericStorage) return new NDArray(data, shape, options);
    const values = [];
    flattenValues(data, values);
    return new NDArray(values, shape, options);
  }

  static zeros(shape, options = {}) {
    return new NDArray(null, shape, options);
  }

  static ones(shape, options = {}) {
    const array = NDArray.zeros(shape, options);
    array.data.fill(1, array.offset, array.offset + array.size);
    return array;
  }

  _offset(indices) {
    if (indices.length !== this.rank) throw new RangeError('expected ' + this.rank + ' indices');
    let offset = this.offset;
    for (let axis = 0; axis < this.rank; axis++) {
      const index = indices[axis];
      if (!Number.isInteger(index)) throw new TypeError('indices must be integers');
      const normalized = index < 0 ? index + this.shape[axis] : index;
      if (normalized < 0 || normalized >= this.shape[axis]) throw new RangeError('index out of range on axis ' + axis);
      offset += normalized * this.strides[axis];
    }
    return offset;
  }

  get(...indices) {
    return this.data[this._offset(indices)];
  }

  set(value, ...indices) {
    if (this.readonly) throw new TypeError('cannot write to a read-only array');
    this.data[this._offset(indices)] = value;
    return this;
  }

  view(shape, options = {}) {
    const normalized = normalizeShape(shape);
    if (normalized.size !== this.size) throw new RangeError('view must preserve the number of elements');
    return new NDArray(this.storage, normalized.shape, {
      dtype: this.dtype,
      offset: options.offset === undefined ? this.offset : options.offset,
      strides: options.strides === undefined ? makeStrides(normalized.shape) : options.strides,
      readonly: this.readonly
    });
  }

  reshape(shape) {
    if (!this.isContiguous()) throw new TypeError('reshape requires contiguous storage; call copy() first');
    return new NDArray(this.storage, shape, { dtype: this.dtype, offset: this.offset });
  }

  transpose(axes) {
    const order = axes === undefined ? Array.from({ length: this.rank }, (_, i) => this.rank - i - 1) : Array.from(axes);
    if (order.length !== this.rank || new Set(order).size !== this.rank || order.some((axis) => !Number.isInteger(axis) || axis < 0 || axis >= this.rank)) {
      throw new RangeError('axes must be a permutation of all dimensions');
    }
    return new NDArray(this.storage, order.map((axis) => this.shape[axis]), {
      dtype: this.dtype,
      offset: this.offset,
      strides: order.map((axis) => this.strides[axis]),
      readonly: this.readonly
    });
  }

  slice(axis, start = 0, end, step = 1) {
    axis = normalizeAxis(axis, this.rank);
    const length = this.shape[axis];
    end = end === undefined ? length : end;
    if (![start, end, step].every(Number.isInteger) || step <= 0) throw new RangeError('slice bounds must be integers and step must be positive');
    start = start < 0 ? Math.max(length + start, 0) : Math.min(start, length);
    end = end < 0 ? Math.max(length + end, 0) : Math.min(end, length);
    const count = Math.max(0, Math.ceil((end - start) / step));
    const shape = Array.from(this.shape);
    const strides = Array.from(this.strides);
    shape[axis] = count;
    strides[axis] *= step;
    return new NDArray(this.storage, shape, {
      dtype: this.dtype,
      offset: this.offset + start * this.strides[axis],
      strides,
      readonly: this.readonly
    });
  }

  broadcastTo(shape) {
    const target = normalizeShape(shape).shape;
    if (target.length < this.rank) throw new RangeError('cannot broadcast to a lower rank');
    const strides = new Array(target.length);
    const shift = target.length - this.rank;
    for (let i = target.length - 1; i >= 0; i--) {
      const sourceDimension = i < shift ? 1 : this.shape[i - shift];
      const sourceStride = i < shift ? 0 : this.strides[i - shift];
      if (sourceDimension !== target[i] && sourceDimension !== 1) throw new RangeError('shapes are not broadcast-compatible');
      strides[i] = sourceDimension === target[i] ? sourceStride : 0;
    }
    return new NDArray(this.storage, target, { dtype: this.dtype, offset: this.offset, strides, readonly: true });
  }

  isContiguous() {
    return this.strides.every((stride, axis) => stride === makeStrides(this.shape)[axis]);
  }

  copy() {
    const Type = DTYPES[this.dtype];
    const output = new Type(this.size);
    let cursor = 0;
    const visit = (axis, offset) => {
      if (axis === this.rank) {
        output[cursor++] = this.data[offset];
        return;
      }
      for (let i = 0; i < this.shape[axis]; i++) visit(axis + 1, offset + i * this.strides[axis]);
    };
    if (this.rank === 0) output[0] = this.data[this.offset];
    else visit(0, this.offset);
    return new NDArray(output, this.shape, { dtype: this.dtype });
  }

  toArray() {
    let cursor = 0;
    const visit = (axis, offset) => {
      if (axis === this.rank) return this.data[offset];
      const values = new Array(this.shape[axis]);
      for (let i = 0; i < values.length; i++) values[i] = visit(axis + 1, offset + i * this.strides[axis]);
      return values;
    };
    return this.rank === 0 ? this.data[this.offset] : visit(0, this.offset);
  }
}

module.exports = { NDArray, NDARRAY_DTYPES: DTYPES };
})(module, module.exports);

export default module.exports;
export const { NDArray, NDARRAY_DTYPES } = module.exports;
