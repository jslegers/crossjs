import test from 'node:test';
import assert from 'node:assert/strict';
import * as canvas from 'crossjs/web/canvas';
import * as base64 from '../../src/web/base64.js';
import * as encoding from '../../src/web/encoding.js';
import { createOptionalLoader } from '../../src/util/optional-import.mjs';
import { createRequire } from 'node:module';

const { DOMMatrix, DOMPoint } = canvas;
const close = (actual, expected) => actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 1e-9, `${actual} != ${expected}`));

test('DOMMatrix transforms, inverts and keeps the 3D flag', () => {
  const m = new DOMMatrix().translate(10, 20).scale(2).rotate(90);
  const p = m.transformPoint(new DOMPoint(1, 0));
  close([p.x, p.y], [10, 22]);
  const back = m.inverse().transformPoint(p);
  close([back.x, back.y], [1, 0]);
  assert.equal(String(new DOMMatrix('matrix(1, 0, 0, 1, 5, 6)')), 'matrix(1, 0, 0, 1, 5, 6)');
  const deep = new DOMMatrix().translate(0, 0, 5).scale(2);
  assert.equal(deep.is2D, false);
  assert.match(String(deep), /^matrix3d\(/);
});

test('installCanvas only fills in what is missing', () => {
  const target = { DOMPoint: class {} };
  assert.deepEqual(canvas.installCanvas(target).installed, ['DOMMatrix']);
  assert.deepEqual(canvas.installCanvas(target).installed, []);
  assert.equal(canvas.canvasSupport(target).DOMMatrix, true);
  assert.equal(canvas.canvasSupport(target).software, true);
});

test('createCanvas picks host, then Cairo, then JavaScript', async () => {
  const offscreen = await canvas.createCanvas(2, 3, { target: { OffscreenCanvas: class { constructor(w, h) { this.size = [w, h]; } } } });
  assert.deepEqual(offscreen.size, [2, 3]);
  const element = await canvas.createCanvas(4, 5, { target: { document: { createElement: () => ({}) } } });
  assert.deepEqual([element.width, element.height], [4, 5]);
  const cairo = await canvas.createCanvas(6, 7, { target: {}, importer: async () => ({ default: { createCanvas: (w, h) => ({ w, h }) } }) });
  assert.deepEqual(cairo, { w: 6, h: 7 });
  const missing = async () => { throw new Error('not built'); };
  assert.ok(await canvas.createCanvas(1, 1, { target: {}, importer: missing }) instanceof canvas.SoftwareCanvas);
  await assert.rejects(canvas.createCanvas(1, 1, { backend: 'cairo', importer: missing }), /build:canvas.*not built/);
  await assert.rejects(canvas.createCanvas(1, 1, { backend: 'other' }), TypeError);
  await assert.rejects(canvas.createCanvas(-1, 1), RangeError);
});

test('canvasToPNG handles every canvas flavour', async () => {
  const blob = new Blob([new Uint8Array([1, 2])]);
  for (const fake of [{ convertToBlob: async () => blob }, { toBlob: done => done(blob) }, { toBuffer: () => Buffer.from([1, 2]) }]) {
    assert.deepEqual(await canvas.canvasToPNG(fake), new Uint8Array([1, 2]));
  }
  await assert.rejects(canvas.canvasToPNG({ toBlob: done => done(null) }), /encoding failed/);
  await assert.rejects(canvas.canvasToPNG({}), TypeError);
});

test('optional imports are cached and retried after failure', async () => {
  let calls = 0;
  const importer = async () => { if (++calls === 1) throw new Error('once'); return { ok: true }; };
  const loader = createOptionalLoader();
  assert.equal((await loader.load(importer)).error, 'once');
  assert.equal((await loader.load(importer)).module.ok, true);
  await loader.load(importer);
  assert.equal(calls, 2);
  loader.forget(importer);
  await loader.load(importer);
  assert.equal(calls, 3);
});

test('base64 and UTF-8 fallbacks match native behaviour', () => {
  const native = { btoa, atob, TextEncoder, TextDecoder };
  const inputs = ['', 'a', 'ab', 'abc', 'é\u00ff\u0000'];
  const bad = ['€'];
  const encodedInputs = ['YQ', 'YQ==', ' Y W J j \n', 'a', '!!!!', 'YQ='];
  const outcome = fn => { try { return fn(); } catch (e) { return e.name; } };
  const expectedEncode = [...inputs, ...bad].map(s => outcome(() => native.btoa(s)));
  const expectedDecode = encodedInputs.map(s => outcome(() => native.atob(s)));
  try {
    for (const name of Object.keys(native)) globalThis[name] = undefined;
    assert.deepEqual([...inputs, ...bad].map(s => outcome(() => base64.btoaPolyfill(s))), expectedEncode);
    assert.deepEqual(encodedInputs.map(s => outcome(() => base64.atobPolyfill(s))), expectedDecode);
    const decoder = encoding.createTextDecoder('utf-8', { fatal: true });
    assert.throws(() => decoder.decode(new Uint8Array([0xc3, 0x28])), TypeError);
    assert.equal(decoder.decode(new Uint8Array([0xc3]), { stream: true }) + decoder.decode(new Uint8Array([0xa9])), 'é');
    assert.deepEqual(encoding.createTextEncoder().encodeInto('ab€', new Uint8Array(4)), { read: 2, written: 2 });
  } finally {
    Object.assign(globalThis, native);
  }
});

test('DOMMatrix operations agree with each other', () => {
  const values = m => Array.from(m.toFloat64Array());
  const base = new DOMMatrix([1, 2, 3, 4, 5, 6]);
  close(values(base.multiply(base.inverse())), values(new DOMMatrix()));
  close(values(base.scale3d(2)), values(base.scale(2, 2, 2)));
  close(values(base.scaleNonUniform(2, 3)), values(base.scale(2, 3)));
  close(values(base.flipX()), values(base.multiply(new DOMMatrix([-1, 0, 0, 1, 0, 0]))));
  close(values(base.flipY()), values(base.multiply(new DOMMatrix([1, 0, 0, -1, 0, 0]))));
  close(values(base.rotateFromVector(0, 1)), values(base.rotate(90)));
  close(values(base.rotateAxisAngle(0, 0, 5, 30)), values(base.rotate(30)));
  close(values(new DOMMatrix().skewX(45).skewY(0)), [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const shift = new DOMMatrix([1, 0, 0, 1, 1, 0]);
  const double = new DOMMatrix([2, 0, 0, 2, 0, 0]);
  close(values(DOMMatrix.fromMatrix(shift).preMultiplySelf(double)), values(double.multiply(shift)));
  assert.equal(new DOMMatrix([1, 2, 2, 4, 0, 0]).inverse().is2D, false);
});

test('DOMMatrix and DOMPoint conversions and accessors', () => {
  const m = new DOMMatrix();
  assert.equal(m.isIdentity, true);
  for (const [i, key] of ['a', 'b', 'c', 'd', 'e', 'f'].entries()) { m[key] = i + 1; assert.equal(m[key], i + 1); }
  assert.equal(m.toJSON().m42, 6);
  assert.equal(m.toFloat32Array().length, 16);
  assert.deepEqual(DOMMatrix.fromFloat32Array(m.toFloat32Array()).toJSON(), m.toJSON());
  assert.deepEqual(DOMMatrix.fromFloat64Array(m.toFloat64Array()).toJSON(), m.toJSON());
  assert.equal(new DOMMatrix().setMatrixValue('matrix(1, 2, 3, 4, 5, 6)').d, 4);
  m.m13 = 1; m.m33 = 2;
  assert.equal(m.is2D, false);
  assert.match(m[Symbol.for('nodejs.util.inspect.custom')](0, {}), /^DOMMatrix \[/);
  assert.equal(m[Symbol.for('nodejs.util.inspect.custom')](-1, {}), '[DOMMatrix]');
  const point = DOMPoint.fromPoint({ x: 1, y: 2, z: 3, w: 1 });
  assert.deepEqual(point.matrixTransform(new DOMMatrix()).toJSON(), { x: 1, y: 2, z: 3, w: 1 });
  for (const bad of ['rotate(1deg)', 'matrix(1)', 'matrix3d(1)']) assert.throws(() => new DOMMatrix(bad));
  assert.throws(() => new DOMMatrix({}), TypeError);
  assert.throws(() => DOMMatrix.fromMatrix({}), TypeError);
  assert.throws(() => DOMMatrix.fromFloat32Array([]), TypeError);
  assert.throws(() => DOMMatrix.fromFloat64Array([]), TypeError);
});

test('canvas feature detection probes Cairo only in Node', async () => {
  let calls = 0;
  const browser = await canvas.detectCanvasFeatures({
    target: { OffscreenCanvas: class {}, DOMMatrix, DOMPoint },
    importer: async () => { calls++; return { createCanvas() {} }; }
  });
  assert.equal(browser.OffscreenCanvas, true);
  assert.equal(browser.node, false);
  assert.equal(browser.cairo, false);
  assert.equal(calls, 0);

  const node = await canvas.detectCanvasFeatures({
    target: { process: { versions: { node: '22.0.0' } } },
    importer: async () => { calls++; return { createCanvas() {}, cairoVersion: '1.18.0' }; }
  });
  assert.equal(node.node, true);
  assert.equal(node.cairo, true);
  assert.equal(node.cairoVersion, '1.18.0');
  assert.equal(calls, 1);

  const missing = await canvas.detectCanvasFeatures({
    target: { process: { versions: { node: '22.0.0' } } },
    importer: async () => { throw new Error('Cairo unavailable'); }
  });
  assert.equal(missing.cairo, false);
  assert.equal(missing.cairoVersion, null);
});

test('CommonJS and ESM Canvas entry points expose the same API', async () => {
  const require = createRequire(import.meta.url);
  const cjs = await require('crossjs/web/canvas');
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(canvas).sort());
  for (const key of Object.keys(canvas)) {
    assert.equal(typeof cjs[key], typeof canvas[key], key);
  }
});
