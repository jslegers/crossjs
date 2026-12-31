import assert from 'node:assert/strict';
import test from 'node:test';
import {
  Cartesian3,
  Cartesian4,
  ComponentDatatype,
  DeveloperError,
  Matrix3,
  Matrix4,
  Quaternion,
  RuntimeError,
  WebGLConstants,
  clone,
  defined,
  getMagic,
  getStringFromTypedArray
} from '../../src/util/io/gltf/core.mjs';

test('Cesium core compatibility: defined values, errors and component datatypes', () => {
  assert.equal(defined(undefined), false);
  assert.equal(defined(null), false);
  assert.equal(defined(0), true);
  assert.equal(defined(false), true);
  assert.equal(new DeveloperError('bad input').name, 'DeveloperError');
  assert.equal(new RuntimeError('bad runtime').name, 'RuntimeError');

  assert.equal(ComponentDatatype.getSizeInBytes(ComponentDatatype.UNSIGNED_SHORT), 2);
  assert.equal(ComponentDatatype.getSizeInBytes(ComponentDatatype.DOUBLE), 8);
  assert.deepEqual(Array.from(ComponentDatatype.createTypedArray(ComponentDatatype.UNSIGNED_SHORT, [2, 4])), [2, 4]);
  assert.throws(() => ComponentDatatype.getSizeInBytes(0), DeveloperError);
  assert.throws(() => ComponentDatatype.createTypedArray(0, []), DeveloperError);
  assert.throws(() => ComponentDatatype.createArrayBufferView(0, new ArrayBuffer(4)), DeveloperError);

  const buffer = new Uint8Array([0x34, 0x12, 0x78, 0x56]).buffer;
  assert.deepEqual(Array.from(ComponentDatatype.createArrayBufferView(ComponentDatatype.UNSIGNED_SHORT, buffer)), [0x1234, 0x5678]);
  assert.deepEqual(Array.from(ComponentDatatype.createArrayBufferView(ComponentDatatype.UNSIGNED_SHORT, buffer, 0, 1)), [0x1234]);
  assert.equal(WebGLConstants.TRIANGLES, 4);
  assert.equal(WebGLConstants.ARRAY_BUFFER, 34962);
});

test('Cesium core compatibility: clone handles primitives, objects and binary views', () => {
  assert.equal(clone(null), null);
  assert.equal(clone(7), 7);
  const original = { nested: { value: 1 }, items: [{ value: 2 }] };
  const shallow = clone(original);
  assert.notEqual(shallow, original);
  assert.equal(shallow.nested, original.nested);
  assert.equal(shallow.items, original.items);
  const shallowItems = clone(original.items);
  assert.notEqual(shallowItems, original.items);
  assert.equal(shallowItems[0], original.items[0]);

  const deep = clone(original, true);
  assert.notEqual(deep.nested, original.nested);
  assert.notEqual(deep.items[0], original.items[0]);

  const nullPrototype = Object.assign(Object.create(null), { value: 3 });
  assert.equal(Object.getPrototypeOf(clone(nullPrototype, true)), null);

  const typed = new Uint16Array([10, 20]);
  assert.deepEqual(Array.from(clone(typed)), [10, 20]);
  const bytes = new Uint8Array([10, 20, 30, 40]);
  const dataView = new DataView(bytes.buffer, 1, 2);
  const dataViewCopy = clone(dataView);
  assert.equal(dataViewCopy.byteLength, 2);
  assert.equal(dataViewCopy.getUint8(0), 20);
  const bufferCopy = clone(bytes.buffer);
  assert.notEqual(bufferCopy, bytes.buffer);
  assert.deepEqual(Array.from(new Uint8Array(bufferCopy)), [10, 20, 30, 40]);
});

test('Cesium core compatibility: binary magic and UTF-8 string decoding', () => {
  const bytes = new TextEncoder().encode('glTF🌍');
  assert.equal(getMagic(bytes), 'glTF');
  assert.equal(getStringFromTypedArray(bytes), 'glTF🌍');
  assert.equal(getStringFromTypedArray(bytes, 4, 4), '🌍');
});

test('Cesium core compatibility: Cartesian and quaternion primitives', () => {
  const cartesian = Cartesian3.fromArray([9, 1, 2, 3], 1);
  assert.deepEqual([cartesian.x, cartesian.y, cartesian.z], [1, 2, 3]);
  const result3 = new Cartesian3();
  assert.equal(Cartesian3.unpack([4, 5, 6], 0, result3), result3);
  assert.equal(result3.equals(new Cartesian3(4, 5, 6)), true);
  assert.equal(Cartesian3.ZERO.equals(new Cartesian3(0, 0, 0)), true);
  assert.equal(Object.isFrozen(Cartesian3.ZERO), true);

  const cartesian4 = Cartesian4.fromArray([1, 2, 3, 4]);
  assert.equal(cartesian4.equals(new Cartesian4(1, 2, 3, 4)), true);
  assert.equal(cartesian4.equals(null), false);

  const unpacked = Quaternion.unpack([1, 2, 3, 4]);
  assert.deepEqual([unpacked.x, unpacked.y, unpacked.z, unpacked.w], [1, 2, 3, 4]);
  const rotation = Quaternion.fromAxisAngle(new Cartesian3(0, 0, 1), Math.PI);
  assert.ok(Math.abs(rotation.z - 1) < 1e-12);
  assert.ok(Math.abs(rotation.w) < 1e-12);
  assert.deepEqual(Quaternion.pack(Quaternion.IDENTITY), [0, 0, 0, 1]);
  assert.equal(Object.isFrozen(Quaternion.IDENTITY), true);
});

test('Cesium core compatibility: Matrix3 and Matrix4 operations use column-major layout', () => {
  const scale = Matrix3.fromScale(new Cartesian3(2, 3, 4));
  assert.deepEqual(scale, [2, 0, 0, 0, 3, 0, 0, 0, 4]);
  const identity3 = Matrix3.fromQuaternion(Quaternion.IDENTITY);
  assert.deepEqual(identity3, [1, 0, 0, 0, 1, 0, 0, 0, 1]);

  const scaled = Matrix3.multiplyByScale(identity3, new Cartesian3(2, 3, 4), identity3);
  assert.deepEqual(scaled, scale);
  const product = Matrix3.multiply(identity3, scale, scale);
  assert.deepEqual(product, scale);
  const packed3 = Matrix3.pack(scale, [], 2);
  assert.deepEqual(packed3.slice(2), scale);

  const transform = Matrix4.fromTranslationQuaternionRotationScale(
    new Cartesian3(5, 6, 7), Quaternion.IDENTITY, new Cartesian3(2, 3, 4)
  );
  assert.deepEqual(transform, [2, 0, 0, 0, 0, 3, 0, 0, 0, 0, 4, 0, 5, 6, 7, 1]);
  const packed4 = Matrix4.pack(transform, [], 1);
  assert.deepEqual(packed4.slice(1), transform);
  const unpacked4 = Matrix4.fromColumnMajorArray(transform);
  assert.equal(Matrix4.equals(transform, unpacked4), true);
  assert.equal(Matrix4.equals(transform, null), false);
  assert.equal(Matrix4.equals(transform, Matrix4.IDENTITY), false);
});
