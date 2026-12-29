import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { inspect } from 'node:util';

const require = createRequire(import.meta.url);
const { DOMMatrix, DOMPoint } = require('../../src/node/vendor/node-canvas/lib/DOMMatrix.js');
const close = (actual, expected) => actual.forEach((value, index) => {
  assert.ok(Math.abs(value - expected[index]) < 1e-8, `index ${index}: ${value} != ${expected[index]}`);
});
const values = matrix => Array.from(matrix.toFloat64Array());

test('vendored DOMMatrix parses 2D and 3D inputs and exposes matrix accessors', () => {
  const identity = new DOMMatrix();
  assert.equal(identity.isIdentity, true);
  assert.equal(identity.is2D, true);
  assert.equal(new DOMMatrix('').isIdentity, true);
  const twoD = new DOMMatrix('matrix(1, 2, 3, 4, 5, 6)');
  assert.deepEqual([twoD.a, twoD.b, twoD.c, twoD.d, twoD.e, twoD.f], [1, 2, 3, 4, 5, 6]);
  const threeD = new DOMMatrix('matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 4, 5, 6, 1)');
  assert.equal(threeD.is2D, false);
  assert.equal(threeD.m43, 6);
  assert.throws(() => new DOMMatrix('matrix(1,2)'), /Failed to parse/);
  assert.throws(() => new DOMMatrix('matrix3d(1)'), /Failed to parse/);
  assert.throws(() => new DOMMatrix('rotate(30)'), /not implemented/);
  assert.throws(() => new DOMMatrix({}), /Expected string or array/);
  assert.throws(() => { twoD.a = '1'; }, TypeError);
  twoD.m13 = 1;
  assert.equal(twoD.is2D, false);
  twoD.m33 = 1;
  assert.equal(twoD.m13, 1);
  assert.deepEqual(twoD.toJSON().a, twoD.a);
  assert.match(twoD.toString(), /^matrix3d/);
});

test('vendored DOMMatrix transformation methods preserve expected matrix operations', () => {
  const base = new DOMMatrix([1, 2, 3, 4, 5, 6]);
  close(values(base.multiply(base.inverse())), values(new DOMMatrix()));
  close(values(base.scale3d(2)), values(base.scale(2, 2, 2)));
  close(values(base.scaleNonUniform(2, 3)), values(base.scale(2, 3)));
  close(values(base.flipX()), values(base.multiply(new DOMMatrix([-1, 0, 0, 1, 0, 0]))));
  close(values(base.flipY()), values(base.multiply(new DOMMatrix([1, 0, 0, -1, 0, 0]))));
  close(values(base.rotateFromVector(0, 1)), values(base.rotate(90)));
  close(values(base.rotateFromVector(0, 0)), values(base.rotate(0)));
  close(values(base.rotateAxisAngle(0, 0, 5, 30)), values(base.rotate(30)));
  close(values(base.rotateAxisAngle(0, 0, 0, 30)), values(base));
  close(values(new DOMMatrix().skewX(0).skewY(0)), values(new DOMMatrix()));
  close(values(new DOMMatrix().translate(2, 3).scale(2).translate(-2, -3)), values(new DOMMatrix().translate(2, 3).scale(2, 2).translate(-2, -3)));
  const mutable = new DOMMatrix();
  assert.equal(mutable.translateSelf(1, 2), mutable);
  assert.equal(mutable.scaleSelf(2, 3), mutable);
  assert.equal(mutable.rotateSelf(10, 20, 30), mutable);
  assert.equal(mutable.rotateAxisAngleSelf(1, 0, 0, 45), mutable);
  assert.equal(mutable.skewXSelf(10), mutable);
  assert.equal(mutable.skewYSelf(10), mutable);
  assert.equal(mutable.multiplySelf(new DOMMatrix()), mutable);
  assert.equal(mutable.preMultiplySelf(new DOMMatrix()), mutable);
  assert.equal(mutable.scale3dSelf(2), mutable);
  assert.equal(mutable.rotateFromVectorSelf(1, 1), mutable);
  assert.equal(mutable.skewXSelf('no-op'), mutable);
  assert.equal(mutable.skewYSelf('no-op'), mutable);
  assert.equal(mutable.translateSelf('x', null, undefined), mutable);
});

test('vendored DOMMatrix inversion, points, typed arrays and Node inspection', () => {
  const singular = new DOMMatrix([1, 2, 2, 4, 0, 0]).invertSelf();
  assert.equal(singular.is2D, false);
  assert.ok(Number.isNaN(singular.a));
  const point = new DOMPoint({ x: 1, y: 2, z: 3, w: 1 });
  assert.deepEqual(point.toJSON(), { x: 1, y: 2, z: 3, w: 1 });
  assert.deepEqual(DOMPoint.fromPoint(point).toJSON(), point.toJSON());
  assert.deepEqual(new DOMMatrix().transformPoint(point).toJSON(), point.toJSON());
  assert.deepEqual(point.matrixTransform(new DOMMatrix()).toJSON(), point.toJSON());
  const matrix = new DOMMatrix([1, 0, 0, 1, 4, 5]);
  assert.deepEqual(DOMMatrix.fromMatrix(matrix).toJSON(), matrix.toJSON());
  assert.deepEqual(DOMMatrix.fromFloat32Array(matrix.toFloat32Array()).toJSON(), matrix.toJSON());
  assert.deepEqual(DOMMatrix.fromFloat64Array(matrix.toFloat64Array()).toJSON(), matrix.toJSON());
  assert.throws(() => DOMMatrix.fromMatrix({}), /Expected DOMMatrix/);
  assert.throws(() => DOMMatrix.fromFloat32Array([]), /Expected Float32Array/);
  assert.throws(() => DOMMatrix.fromFloat64Array([]), /Expected Float64Array/);
  assert.match(inspect(matrix), /^DOMMatrix/);
  assert.equal(matrix[inspect.custom](-1, {}), '[DOMMatrix]');
});
