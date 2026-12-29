import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { createCanvas, canvasToPNG, DOMMatrix } from 'crossjs/web/canvas';

// zlib.crc32 does not exist on Node 18.
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function make(width = 20, height = 20) {
  const canvas = await createCanvas(width, height, { backend: 'javascript' });
  return [canvas, canvas.getContext('2d')];
}
const pixel = (context, x, y) => [...context.getImageData(x, y, 1, 1).data];
const alpha = (context, x, y) => pixel(context, x, y)[3];

test('fills with coverage anti-aliasing, alpha blending and clearRect', async () => {
  const [, c] = await make();
  c.fillStyle = 'red';
  c.fillRect(0.5, 0, 4, 4);
  assert.deepEqual(pixel(c, 2, 2), [255, 0, 0, 255]);
  assert.equal(alpha(c, 0, 2), 128);
  c.globalAlpha = 0.5;
  c.fillStyle = 'blue';
  c.fillRect(0, 0, 20, 20);
  assert.deepEqual(pixel(c, 2, 2), [128, 0, 128, 255]);
  c.clearRect(0, 0, 3, 3);
  assert.deepEqual(pixel(c, 1, 1), [0, 0, 0, 0]);
});

test('arcs cover full turns in both directions', async () => {
  for (const [start, end, ccw] of [[0, Math.PI * 2, false], [0, Math.PI * 2, true], [Math.PI * 2, 0, false], [0, -Math.PI * 2, true]]) {
    const [, c] = await make();
    c.arc(10, 10, 8, start, end, ccw);
    c.fill();
    for (const [x, y] of [[10, 4], [10, 15], [4, 10], [15, 10]]) assert.equal(alpha(c, x, y), 255, `${start} ${end} ${ccw}`);
  }
  const [, c] = await make();
  assert.throws(() => c.arc(0, 0, -1, 0, 1), { name: 'IndexSizeError' });
});

test('path curves, winding rules, hit testing and clipping', async () => {
  const [, c] = await make();
  c.rect(2, 2, 16, 16);
  c.rect(6, 6, 8, 8);
  assert.equal(c.isPointInPath(10, 10), true);
  assert.equal(c.isPointInPath(10, 10, 'evenodd'), false);
  c.save();
  c.clip('evenodd');
  c.fillRect(0, 0, 20, 20);
  assert.equal(alpha(c, 4, 10), 255);
  assert.equal(alpha(c, 10, 10), 0);
  c.restore();
  c.beginPath();
  c.moveTo(7, 7);
  c.quadraticCurveTo(10, 14, 13, 7);
  c.closePath();
  c.fill();
  assert.equal(alpha(c, 10, 8), 255);
  c.beginPath();
  c.roundRect(20, 20, -18, -18, 6);
  c.fill();
  assert.equal(alpha(c, 10, 3), 255);
});

test('strokes honour width, caps, joins, dashes and transforms', async () => {
  const [, c] = await make();
  c.lineWidth = 4;
  c.lineCap = 'square';
  c.moveTo(4, 10);
  c.lineTo(16, 10);
  c.stroke();
  assert.equal(alpha(c, 2, 9), 255);
  assert.equal(alpha(c, 10, 6), 0);
  for (const join of ['miter', 'round', 'bevel']) {
    const [, joined] = await make();
    Object.assign(joined, { lineWidth: 6, lineJoin: join });
    joined.strokeRect(5, 5, 10, 10);
    assert.equal(alpha(joined, 2, 2) === 255, join === 'miter', join);
    assert.equal(alpha(joined, 10, 10), 0);
  }
  const [, dashed] = await make();
  dashed.setLineDash([5]);
  assert.deepEqual(dashed.getLineDash(), [5, 5]);
  dashed.lineWidth = 2;
  dashed.moveTo(0, 10);
  dashed.lineTo(20, 10);
  dashed.stroke();
  assert.deepEqual([2, 7, 12].map(x => alpha(dashed, x, 10)), [255, 0, 255]);
  const [, scaled] = await make();
  scaled.scale(1, 4);
  scaled.moveTo(0, 2.5);
  scaled.lineTo(20, 2.5);
  scaled.stroke();
  assert.deepEqual([7, 8, 11, 12].map(y => alpha(scaled, 5, y)), [0, 255, 255, 0]);
  assert.ok(scaled.getTransform() instanceof DOMMatrix);
  scaled.resetTransform();
  assert.equal(scaled.getTransform().isIdentity, true);
});

test('pixel data round-trips and is clipped to the canvas', async () => {
  const [canvas, c] = await make(4, 4);
  const image = c.createImageData(2, 2);
  image.data.fill(255);
  c.putImageData(image, 3, -1);
  assert.equal(alpha(c, 3, 0), 255);
  assert.equal(alpha(c, 2, 0), 0);
  assert.equal(c.getImageData(3, 0, 3, 3).data[3], 255);
  canvas.width = 4;
  assert.equal(alpha(c, 3, 0), 0);
});

test('PNG output is valid for images larger than one deflate block', async () => {
  const [canvas, c] = await make(200, 100);
  c.fillStyle = '#0f0';
  c.fillRect(0, 0, 200, 100);
  const png = Buffer.from(await canvasToPNG(canvas));
  const length = png.readUInt32BE(33);
  const raw = zlib.inflateSync(png.subarray(41, 41 + length));
  assert.equal(raw.length, 801 * 100);
  assert.deepEqual([...raw.subarray(raw.length - 4)], [0, 255, 0, 255]);
  assert.equal(png.readUInt32BE(41 + length), crc32(png.subarray(37, 41 + length)));
  assert.match(canvas.toDataURL(), /^data:image\/png;base64,iVBOR/);
});

test('colours parse, serialize and ignore invalid input', async () => {
  const [, c] = await make();
  const cases = { 'RebeccaPurple': '#663399', '#abc': '#aabbcc', 'rgb(100% 0% 0% / 50%)': 'rgba(255, 0, 0, 0.5)', 'hsl(120deg, 100%, 25%)': '#008000', transparent: 'rgba(0, 0, 0, 0)' };
  for (const [input, expected] of Object.entries(cases)) {
    c.fillStyle = input;
    assert.equal(c.fillStyle, expected, input);
  }
  c.strokeStyle = 'nonsense';
  assert.equal(c.strokeStyle, '#000000');
});

test('unimplemented features throw instead of drawing nothing', async () => {
  const [canvas, c] = await make();
  for (const call of [() => c.fillText('x', 0, 0), () => c.drawImage(canvas, 0, 0), () => c.createLinearGradient(0, 0, 1, 1), () => { c.shadowBlur = 2; }, () => { c.globalCompositeOperation = 'multiply'; }, () => canvas.toBuffer('image/jpeg')]) {
    assert.throws(call, { name: 'NotSupportedError' });
  }
  assert.equal(canvas.getContext('webgl'), null);
});
