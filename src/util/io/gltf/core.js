// CrossJS-owned compatibility subset for the Cesium glTF package.
// Only the primitives used by the glTF package's public API are implemented here.
export function defined(value) {
  return value !== undefined && value !== null;
}

export class RuntimeError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RuntimeError';
  }
}

export class DeveloperError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DeveloperError';
  }
}

const componentArrayTypes = Object.freeze({
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5124: Int32Array,
  5125: Uint32Array,
  5126: Float32Array,
  5130: Float64Array
});

const componentSizes = Object.freeze({
  5120: 1, 5121: 1, 5122: 2, 5123: 2,
  5124: 4, 5125: 4, 5126: 4, 5130: 8
});

export const ComponentDatatype = Object.freeze({
  BYTE: 5120,
  UNSIGNED_BYTE: 5121,
  SHORT: 5122,
  UNSIGNED_SHORT: 5123,
  INT: 5124,
  UNSIGNED_INT: 5125,
  FLOAT: 5126,
  DOUBLE: 5130,
  getSizeInBytes(type) {
    const size = componentSizes[type];
    if (!size) throw new DeveloperError('Invalid componentType.');
    return size;
  },
  createTypedArray(type, values) {
    const ArrayType = componentArrayTypes[type];
    if (!ArrayType) throw new DeveloperError('Invalid componentType.');
    return new ArrayType(values);
  },
  createArrayBufferView(type, buffer, byteOffset = 0, length) {
    const ArrayType = componentArrayTypes[type];
    if (!ArrayType) throw new DeveloperError('Invalid componentType.');
    return length === undefined
      ? new ArrayType(buffer, byteOffset)
      : new ArrayType(buffer, byteOffset, length);
  }
});

export const WebGLConstants = Object.freeze({
  BYTE: 5120,
  UNSIGNED_BYTE: 5121,
  SHORT: 5122,
  UNSIGNED_SHORT: 5123,
  INT: 5124,
  UNSIGNED_INT: 5125,
  FLOAT: 5126,
  TRIANGLES: 4,
  BLEND: 3042,
  CULL_FACE: 2884,
  ARRAY_BUFFER: 34962,
  ELEMENT_ARRAY_BUFFER: 34963,
  REPEAT: 10497
});

export function clone(value, deep = false) {
  if (!defined(value) || typeof value !== 'object') return value;
  if (ArrayBuffer.isView(value)) {
    if (value instanceof DataView) {
      return new DataView(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength));
    }
    return new value.constructor(value);
  }
  if (value instanceof ArrayBuffer) return value.slice(0);
  if (Array.isArray(value)) {
    return deep ? value.map(item => clone(item, true)) : value.slice();
  }
  const result = Object.create(Object.getPrototypeOf(value) === null ? null : Object.prototype);
  for (const key of Object.keys(value)) result[key] = deep ? clone(value[key], true) : value[key];
  return result;
}

export function getMagic(bytes) {
  return String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
}

export function getStringFromTypedArray(bytes, byteOffset = 0, length) {
  const end = length === undefined ? bytes.length : byteOffset + length;
  return new TextDecoder('utf-8').decode(bytes.subarray(byteOffset, end));
}

export class Cartesian3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  equals(other) { return !!other && this.x === other.x && this.y === other.y && this.z === other.z; }
  static fromArray(array, startingIndex = 0, result) {
    result = result || new Cartesian3();
    result.x = array[startingIndex];
    result.y = array[startingIndex + 1];
    result.z = array[startingIndex + 2];
    return result;
  }
  static unpack(array, startingIndex = 0, result) { return Cartesian3.fromArray(array, startingIndex, result); }
}
Cartesian3.ZERO = Object.freeze(new Cartesian3(0, 0, 0));

export class Cartesian4 {
  constructor(x = 0, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; }
  equals(other) { return !!other && this.x === other.x && this.y === other.y && this.z === other.z && this.w === other.w; }
  static fromArray(array, startingIndex = 0, result) {
    result = result || new Cartesian4();
    result.x = array[startingIndex];
    result.y = array[startingIndex + 1];
    result.z = array[startingIndex + 2];
    result.w = array[startingIndex + 3];
    return result;
  }
}

export class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  static unpack(array, startingIndex = 0, result) {
    result = result || new Quaternion();
    result.x = array[startingIndex];
    result.y = array[startingIndex + 1];
    result.z = array[startingIndex + 2];
    result.w = array[startingIndex + 3];
    return result;
  }
  static fromAxisAngle(axis, angle, result) {
    result = result || new Quaternion();
    const half = angle * 0.5;
    const sine = Math.sin(half);
    result.x = axis.x * sine;
    result.y = axis.y * sine;
    result.z = axis.z * sine;
    result.w = Math.cos(half);
    return result;
  }
  static pack(value, array, startingIndex = 0) {
    array = array || new Array(4);
    array[startingIndex] = value.x;
    array[startingIndex + 1] = value.y;
    array[startingIndex + 2] = value.z;
    array[startingIndex + 3] = value.w;
    return array;
  }
}
Quaternion.IDENTITY = Object.freeze(new Quaternion(0, 0, 0, 1));

export const Matrix3 = Object.freeze({
  fromScale(scale, result) {
    result = result || new Array(9);
    result[0] = scale.x; result[1] = 0; result[2] = 0;
    result[3] = 0; result[4] = scale.y; result[5] = 0;
    result[6] = 0; result[7] = 0; result[8] = scale.z;
    return result;
  },
  multiplyByScale(matrix, scale, result) {
    result = result || new Array(9);
    for (let row = 0; row < 3; row++) {
      result[row] = matrix[row] * scale.x;
      result[3 + row] = matrix[3 + row] * scale.y;
      result[6 + row] = matrix[6 + row] * scale.z;
    }
    return result;
  },
  fromQuaternion(q, result) {
    result = result || new Array(9);
    const x = q.x, y = q.y, z = q.z, w = q.w;
    const xx = x * x, xy = x * y, xz = x * z, xw = x * w;
    const yy = y * y, yz = y * z, yw = y * w;
    const zz = z * z, zw = z * w;
    result[0] = 1 - 2 * (yy + zz);
    result[1] = 2 * (xy + zw);
    result[2] = 2 * (xz - yw);
    result[3] = 2 * (xy - zw);
    result[4] = 1 - 2 * (xx + zz);
    result[5] = 2 * (yz + xw);
    result[6] = 2 * (xz + yw);
    result[7] = 2 * (yz - xw);
    result[8] = 1 - 2 * (xx + yy);
    return result;
  },
  multiply(left, right, result) {
    const out = new Array(9);
    for (let column = 0; column < 3; column++) {
      for (let row = 0; row < 3; row++) {
        out[column * 3 + row] =
          left[row] * right[column * 3] +
          left[3 + row] * right[column * 3 + 1] +
          left[6 + row] * right[column * 3 + 2];
      }
    }
    result = result || new Array(9);
    for (let i = 0; i < 9; i++) result[i] = out[i];
    return result;
  },
  pack(value, array, startingIndex = 0) {
    array = array || new Array(startingIndex + 9);
    for (let i = 0; i < 9; i++) array[startingIndex + i] = value[i];
    return array;
  }
});

export const Matrix4 = Object.freeze({
  fromTranslationQuaternionRotationScale(translation, q, scale, result) {
    const r = Matrix3.fromQuaternion(q);
    result = result || new Array(16);
    result[0] = r[0] * scale.x; result[1] = r[1] * scale.x; result[2] = r[2] * scale.x; result[3] = 0;
    result[4] = r[3] * scale.y; result[5] = r[4] * scale.y; result[6] = r[5] * scale.y; result[7] = 0;
    result[8] = r[6] * scale.z; result[9] = r[7] * scale.z; result[10] = r[8] * scale.z; result[11] = 0;
    result[12] = translation.x; result[13] = translation.y; result[14] = translation.z; result[15] = 1;
    return result;
  },
  pack(value, array, startingIndex = 0) {
    array = array || new Array(startingIndex + 16);
    for (let i = 0; i < 16; i++) array[startingIndex + i] = value[i];
    return array;
  },
  fromColumnMajorArray(array, result) {
    result = result || new Array(16);
    for (let i = 0; i < 16; i++) result[i] = array[i];
    return result;
  },
  equals(left, right) {
    if (!left || !right) return false;
    for (let i = 0; i < 16; i++) if (left[i] !== right[i]) return false;
    return true;
  }
});
Matrix4.IDENTITY = Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
