// GENERATED from src/util/nd-array.cjs by scripts/generate-esm.cjs. Do not edit.
import ____storage from './storage.mjs';
import ____dtype from './dtype.mjs';
const module = { exports: {} };
(function (module, exports) {

const { NumericStorage } = ____storage;
const { NUMERIC_DTYPES: DTYPES, dtypeForTypedArray, promoteNumericDTypes, castNumericArray, canCastNumericDType } = ____dtype;

function normalizeShape(shape) {
  if (!Array.isArray(shape)) throw new TypeError('shape must be an array');
  const result = shape.map((dimension) => {
    if (!Number.isSafeInteger(dimension) || dimension < 0) throw new RangeError('shape dimensions must be non-negative safe integers');
    return dimension;
  });
  // An array with any zero-length axis has no elements, regardless of the
  // sizes of its other axes; avoid overflowing before reaching that axis.
  const size = result.includes(0) ? 0 : result.reduce((product, dimension) => product * dimension, 1);
  if (!Number.isSafeInteger(size)) throw new RangeError('array size exceeds the safe integer range');
  return { shape: result, size };
}
function makeStrides(shape) {
  const strides = new Array(shape.length);
  let stride = 1;
  for (let i = shape.length - 1; i >= 0; i--) {
    // A zero-sized shape can have arbitrarily large dimensions after its
    // empty axis. Their suffix products are not addressable, so keep every
    // exposed stride within the safe-integer range.
    if (!Number.isSafeInteger(stride)) stride = 0;
    strides[i] = stride;
    stride = shape[i] === 0 ? 0 : stride * shape[i];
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
  const inferred = dtypeForTypedArray(data);
  if (inferred) return inferred;
  return 'float64';
}
function flattenValues(value, output) {
  if (Array.isArray(value) || (ArrayBuffer.isView(value) && !(value instanceof DataView))) {
    for (const item of value) flattenValues(item, output);
  } else {
    output.push(value);
  }
}
function broadcastShape(left, right) {
  const rank = Math.max(left.length, right.length), shape = new Array(rank);
  for (let i = 0; i < rank; i++) {
    const a = left[left.length - rank + i] ?? 1;
    const b = right[right.length - rank + i] ?? 1;
    if (a !== b && a !== 1 && b !== 1) throw new RangeError('array shapes are not broadcast-compatible');
    shape[i] = a === 1 ? b : a;
  }
  return shape;
}
function linearOffset(index, shape, strides, offset) {
  let result = offset;
  for (let axis = shape.length - 1; axis >= 0; axis--) {
    const dimension = shape[axis];
    const coordinate = dimension ? index % dimension : 0;
    index = dimension ? Math.floor(index / dimension) : 0;
    result += coordinate * strides[axis];
  }
  return result;
}

function normalizeIndexInput(indices) {
  if (indices instanceof NDArray) {
    const values = new Array(indices.size);
    for (let i = 0; i < indices.size; i++) {
      const value = indices.data[linearOffset(i, indices.shape, indices.strides, indices.offset)];
      if (!Number.isSafeInteger(value)) throw new TypeError('indices must contain safe integers');
      values[i] = value;
    }
    return { shape: Array.from(indices.shape), values };
  }
  if (typeof indices === 'number') {
    if (!Number.isSafeInteger(indices)) throw new TypeError('indices must contain safe integers');
    return { shape: [], values: [indices] };
  }
  if (ArrayBuffer.isView(indices) && !(indices instanceof DataView)) {
    const values = Array.from(indices);
    if (values.some((value) => !Number.isSafeInteger(value))) throw new TypeError('indices must contain safe integers');
    return { shape: [values.length], values };
  }
  if (!Array.isArray(indices)) throw new TypeError('indices must be an integer, array, typed array, or NDArray');
  const values = [];
  function visit(value) {
    if (!Array.isArray(value)) {
      if (!Number.isSafeInteger(value)) throw new TypeError('indices must contain safe integers');
      values.push(value);
      return [];
    }
    let childShape = null;
    for (const item of value) {
      const currentShape = visit(item);
      if (childShape === null) childShape = currentShape;
      else if (childShape.length !== currentShape.length || childShape.some((dimension, index) => dimension !== currentShape[index])) {
        throw new RangeError('indices must be rectangular');
      }
    }
    return [value.length, ...(childShape || [])];
  }
  const shape = visit(indices);
  return { shape, values };
}

function broadcastStrides(array, targetShape) {
  const shift = targetShape.length - array.rank;
  const strides = new Array(targetShape.length);
  for (let axis = 0; axis < targetShape.length; axis++) {
    if (axis < shift) { strides[axis] = 0; continue; }
    const sourceAxis = axis - shift;
    strides[axis] = array.shape[sourceAxis] === 1 && targetShape[axis] !== 1 ? 0 : array.strides[sourceAxis];
  }
  return strides;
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
    if (strides.length !== normalized.shape.length || strides.some((stride) => !Number.isSafeInteger(stride))) {
      throw new RangeError('strides must be safe integers matching the shape rank');
    }
    const offset = options.offset === undefined ? 0 : options.offset;
    if (!Number.isSafeInteger(offset) || offset < 0) throw new RangeError('offset must be a non-negative safe integer');
    let minimum = offset, maximum = offset;
    if (normalized.size) {
      for (let i = 0; i < normalized.shape.length; i++) {
        const extent = (normalized.shape[i] - 1) * strides[i];
        if (!Number.isSafeInteger(extent)) throw new RangeError('view stride extent exceeds the safe integer range');
        minimum += Math.min(0, extent);
        maximum += Math.max(0, extent);
      }
    }
    if (minimum < 0 || (normalized.size ? maximum >= storage.length : offset > storage.length)) throw new RangeError('view exceeds backing storage');
    this.storage = storage;
    this.data = storage.data;
    this.shape = Object.freeze(normalized.shape);
    this.strides = Object.freeze(strides);
    this.offset = offset;
    this.dtype = dtype;
    this.size = normalized.size;
    this.rank = normalized.shape.length;
    this.readonly = options.readonly === true || storage.readonly;
    this.memoryDomain = storage.memoryDomain;
    this.ownership = storage.ownership;
    this.alignment = storage.alignment;
  }

  static from(data, shape, options) {
    if (shape === undefined) {
      const values = [];
      flattenValues(data, values);
      throw new TypeError('shape is required; pass the intended dimensions explicitly');
    }
    if (data instanceof NumericStorage || (ArrayBuffer.isView(data) && !(data instanceof DataView))) return new NDArray(data, shape, options);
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
    const normalized = normalizeShape(shape);
    if (normalized.size !== this.size) throw new RangeError('reshape must preserve the number of elements');
    if (!this.isContiguous()) throw new TypeError('reshape requires contiguous storage; call copy() first');
    return new NDArray(this.storage, normalized.shape, { dtype: this.dtype, offset: this.offset, readonly: this.readonly });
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

  slice(axis, start, end, step = 1) {
    axis = normalizeAxis(axis, this.rank);
    const length = this.shape[axis];
    if (![step].every(Number.isInteger) || step === 0) throw new RangeError('slice step must be a non-zero integer');
    if (step > 0) {
      start = start === undefined ? 0 : start;
      end = end === undefined ? length : end;
      if (![start, end].every(Number.isInteger)) throw new TypeError('slice bounds must be integers');
      start = start < 0 ? Math.max(length + start, 0) : Math.min(start, length);
      end = end < 0 ? Math.max(length + end, 0) : Math.min(end, length);
    } else {
      start = start === undefined ? length - 1 : start;
      const endOmitted = end === undefined;
      end = endOmitted ? -1 : end;
      if (![start, end].every(Number.isInteger)) throw new TypeError('slice bounds must be integers');
      start = start < 0 ? start + length : start;
      start = Math.min(Math.max(start, -1), length - 1);
      if (!endOmitted && end < 0) end += length;
      end = Math.min(Math.max(end, -1), length - 1);
    }
    const count = step > 0
      ? Math.max(0, Math.ceil((end - start) / step))
      : Math.max(0, Math.ceil((start - end) / -step));
    const shape = Array.from(this.shape);
    const strides = Array.from(this.strides);
    shape[axis] = count;
    strides[axis] *= step;
    return new NDArray(this.storage, shape, {
      dtype: this.dtype,
      offset: this.offset + (count ? start : 0) * this.strides[axis],
      strides,
      readonly: this.readonly
    });
  }

  reverse(axis = 0) {
    return this.slice(axis, undefined, undefined, -1);
  }


  take(indices, axis) {
    const normalized = normalizeIndexInput(indices);
    const indexShape = normalized.shape;
    const indexValues = normalized.values;
    if (axis === undefined) {
      const output = NDArray.zeros(indexShape, { dtype: this.dtype });
      for (let i = 0; i < indexValues.length; i++) {
        let index = indexValues[i] < 0 ? indexValues[i] + this.size : indexValues[i];
        if (index < 0 || index >= this.size) throw new RangeError('index out of range');
        output.data[i] = this.data[linearOffset(index, this.shape, this.strides, this.offset)];
      }
      return output;
    }
    axis = normalizeAxis(axis, this.rank);
    const outputShape = [
      ...this.shape.slice(0, axis),
      ...indexShape,
      ...this.shape.slice(axis + 1)
    ];
    const output = NDArray.zeros(outputShape, { dtype: this.dtype });
    const outputCoordinates = new Array(outputShape.length);
    const indexRank = indexShape.length;
    for (let linear = 0; linear < output.size; linear++) {
      let remainder = linear;
      for (let i = outputShape.length - 1; i >= 0; i--) {
        outputCoordinates[i] = outputShape[i] ? remainder % outputShape[i] : 0;
        remainder = outputShape[i] ? Math.floor(remainder / outputShape[i]) : 0;
      }
      let indexLinear = 0;
      for (let i = 0; i < indexRank; i++) {
        indexLinear = indexLinear * indexShape[i] + outputCoordinates[axis + i];
      }
      let selected = indexValues[indexLinear];
      selected = selected < 0 ? selected + this.shape[axis] : selected;
      if (selected < 0 || selected >= this.shape[axis]) throw new RangeError('index out of range on axis ' + axis);
      let sourceOffset = this.offset;
      for (let sourceAxis = 0; sourceAxis < this.rank; sourceAxis++) {
        const coordinate = sourceAxis < axis
          ? outputCoordinates[sourceAxis]
          : sourceAxis === axis
            ? selected
            : outputCoordinates[sourceAxis - 1 + indexRank];
        sourceOffset += coordinate * this.strides[sourceAxis];
      }
      output.data[linear] = this.data[sourceOffset];
    }
    return output;
  }


  takeAlongAxis(indices, axis) {
    axis = normalizeAxis(axis, this.rank);
    const normalized = normalizeIndexInput(indices);
    if (normalized.shape.length !== this.rank) throw new RangeError('indices must have the same rank as the source array');
    for (let dimension = 0; dimension < this.rank; dimension++) {
      if (dimension !== axis && normalized.shape[dimension] !== this.shape[dimension]) {
        throw new RangeError('indices dimensions other than the selected axis must match the source');
      }
    }
    const output = NDArray.zeros(normalized.shape, { dtype: this.dtype });
    const coordinates = new Array(this.rank);
    for (let linear = 0; linear < output.size; linear++) {
      let remainder = linear;
      for (let dimension = this.rank - 1; dimension >= 0; dimension--) {
        coordinates[dimension] = normalized.shape[dimension] ? remainder % normalized.shape[dimension] : 0;
        remainder = normalized.shape[dimension] ? Math.floor(remainder / normalized.shape[dimension]) : 0;
      }
      let selected = normalized.values[linear];
      selected = selected < 0 ? selected + this.shape[axis] : selected;
      if (selected < 0 || selected >= this.shape[axis]) throw new RangeError('index out of range on axis ' + axis);
      let sourceOffset = this.offset;
      for (let dimension = 0; dimension < this.rank; dimension++) {
        sourceOffset += (dimension === axis ? selected : coordinates[dimension]) * this.strides[dimension];
      }
      output.data[linear] = this.data[sourceOffset];
    }
    return output;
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
    // Empty arrays are contiguous by definition. Singleton axes do not
    // constrain the stride because advancing along them never changes offset.
    if (this.size === 0) return true;
    let expected = 1;
    for (let axis = this.rank - 1; axis >= 0; axis--) {
      if (this.shape[axis] > 1 && this.strides[axis] !== expected) return false;
      expected *= this.shape[axis];
    }
    return true;
  }

  astype(dtype, options = {}) {
    if (!Object.prototype.hasOwnProperty.call(DTYPES, dtype)) throw new TypeError('unsupported dtype: ' + dtype);
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('options must be an object');
    const casting = options.casting === undefined ? 'unsafe' : options.casting;
    if (!canCastNumericDType(this.dtype, dtype, casting)) throw new TypeError('cannot cast ' + this.dtype + ' to ' + dtype + ' under ' + casting + ' casting');
    if (dtype === this.dtype && options.copy === false) return this;
    const values = new this.data.constructor(this.size);
    for (let i = 0; i < this.size; i++) values[i] = this.data[linearOffset(i, this.shape, this.strides, this.offset)];
    const converted = castNumericArray(values, dtype, { sourceDType: this.dtype, casting });
    return new NDArray(converted, this.shape, { dtype });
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

  map(callback, options = {}) {
    if (typeof callback !== 'function') throw new TypeError('callback must be a function');
    const output = NDArray.zeros(this.shape, { dtype: options.dtype || this.dtype });
    for (let i = 0; i < this.size; i++) {
      const value = this.data[linearOffset(i, this.shape, this.strides, this.offset)];
      output.data[i] = callback(value, i);
    }
    return output;
  }

  reduce(callback, initialValue) {
    if (typeof callback !== 'function') throw new TypeError('callback must be a function');
    if (this.size === 0 && arguments.length < 2) throw new TypeError('reduce of empty array with no initial value');
    let index = 0, accumulator = initialValue;
    if (arguments.length < 2) {
      accumulator = this.data[linearOffset(0, this.shape, this.strides, this.offset)];
      index = 1;
    }
    for (; index < this.size; index++) {
      const value = this.data[linearOffset(index, this.shape, this.strides, this.offset)];
      accumulator = callback(accumulator, value, index);
    }
    return accumulator;
  }

  _binary(other, operation, options = {}) {
    if (typeof other !== 'number' && !(other instanceof NDArray)) throw new TypeError('operand must be a number or NDArray');
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('options must be an object');
    const shape = other instanceof NDArray ? broadcastShape(this.shape, other.shape) : Array.from(this.shape);
    // Align strides directly, avoiding temporary broadcast-view allocations.
    const leftStrides = broadcastStrides(this, shape);
    const rightStrides = other instanceof NDArray ? broadcastStrides(other, shape) : null;
    const outputDType = options.dtype === 'promote'
      ? promoteNumericDTypes(this.dtype, other instanceof NDArray ? other.dtype : 'float64')
      : options.dtype === undefined ? 'float64' : options.dtype;
    const output = NDArray.zeros(shape, { dtype: outputDType });
    for (let i = 0; i < output.size; i++) {
      const a = this.data[linearOffset(i, shape, leftStrides, this.offset)];
      const b = rightStrides ? other.data[linearOffset(i, shape, rightStrides, other.offset)] : other;
      output.data[i] = operation(a, b);
    }
    return output;
  }

  add(other, options) { return this._binary(other, (a, b) => a + b, options); }
  subtract(other, options) { return this._binary(other, (a, b) => a - b, options); }
  multiply(other, options) { return this._binary(other, (a, b) => a * b, options); }
  divide(other, options) { return this._binary(other, (a, b) => a / b, options); }

  _reduceAxis(axis, reducer, initial, options = {}) {
    axis = normalizeAxis(axis, this.rank);
    const keepdims = options.keepdims === true;
    const outputShape = keepdims
      ? this.shape.map((dimension, index) => index === axis ? 1 : dimension)
      : this.shape.filter((_, index) => index !== axis);
    const output = NDArray.zeros(outputShape, { dtype: 'float64' });
    const outputCoordinates = new Array(outputShape.length);
    for (let linear = 0; linear < output.size; linear++) {
      let remainder = linear;
      for (let i = outputShape.length - 1; i >= 0; i--) {
        outputCoordinates[i] = outputShape[i] ? remainder % outputShape[i] : 0;
        remainder = outputShape[i] ? Math.floor(remainder / outputShape[i]) : 0;
      }
      let base = this.offset, cursor = 0;
      for (let sourceAxis = 0; sourceAxis < this.rank; sourceAxis++) {
        if (sourceAxis === axis) continue;
        const coordinate = keepdims ? outputCoordinates[sourceAxis] : outputCoordinates[cursor++];
        base += coordinate * this.strides[sourceAxis];
      }
      let value = initial, count = 0;
      for (let i = 0; i < this.shape[axis]; i++) {
        const item = this.data[base + i * this.strides[axis]];
        value = reducer(value, item, count++);
      }
      output.data[linear] = count ? value : (options.emptyValue === undefined ? NaN : options.emptyValue);
    }
    return output;
  }

  sum(axis, options = {}) {
    return axis === undefined
      ? this.reduce((total, value) => total + value, 0)
      : this._reduceAxis(axis, (total, value) => total + value, 0, { ...options, emptyValue: 0 });
  }
  mean(axis, options = {}) {
    if (axis === undefined) return this.size ? this.sum() / this.size : NaN;
    const result = this._reduceAxis(axis, (total, value) => total + value, 0, options);
    const count = this.shape[normalizeAxis(axis, this.rank)];
    for (let i = 0; i < result.size; i++) result.data[i] = count ? result.data[i] / count : NaN;
    return result;
  }
  min(axis, options = {}) {
    if (axis === undefined) return this.size ? this.reduce((result, value) => Math.min(result, value)) : NaN;
    return this._reduceAxis(axis, (result, value) => Math.min(result, value), Infinity, options);
  }
  max(axis, options = {}) {
    if (axis === undefined) return this.size ? this.reduce((result, value) => Math.max(result, value)) : NaN;
    return this._reduceAxis(axis, (result, value) => Math.max(result, value), -Infinity, options);
  }

  matmul(other) {
    if (!(other instanceof NDArray) || this.rank !== 2 || other.rank !== 2) {
      throw new TypeError('matmul expects two rank-2 NDArrays');
    }
    const [rows, inner] = this.shape, [otherInner, columns] = other.shape;
    if (inner !== otherInner) throw new RangeError('matmul dimensions do not align');
    const output = NDArray.zeros([rows, columns], { dtype: 'float64' });
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        let total = 0;
        for (let k = 0; k < inner; k++) {
          total += this.data[this.offset + row * this.strides[0] + k * this.strides[1]]
            * other.data[other.offset + k * other.strides[0] + column * other.strides[1]];
        }
        output.data[row * columns + column] = total;
      }
    }
    return output;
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
