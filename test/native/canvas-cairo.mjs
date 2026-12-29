// Needs the vendored addon (npm run build:canvas). Compares the JavaScript renderer with Cairo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createCanvas, canvasToPNG } from 'crossjs/web/canvas';

const cairo = createRequire(import.meta.url)('../../src/node/vendor/node-canvas/index.js');

const scenes = {
  rects: c => { c.fillStyle = 'rebeccapurple'; c.fillRect(2.5, 3.25, 30, 20); c.clearRect(10, 8, 5, 5); c.lineWidth = 3; c.strokeRect(20, 30, 30, 20); },
  curves: c => { c.beginPath(); c.moveTo(5, 50); c.bezierCurveTo(10, 0, 50, 0, 60, 50); c.quadraticCurveTo(30, 70, 5, 50); c.fillStyle = '#0a8'; c.fill(); },
  arcs: c => { c.beginPath(); c.arc(32, 32, 25, 0, Math.PI * 2); c.arc(32, 32, 10, 0, Math.PI * 2, true); c.fill(); c.beginPath(); c.moveTo(4, 4); c.arcTo(40, 4, 40, 40, 12); c.stroke(); },
  joins: c => { c.lineWidth = 7; ['miter', 'round', 'bevel'].forEach((join, i) => { c.lineJoin = join; c.lineCap = ['butt', 'round', 'square'][i]; c.beginPath(); c.moveTo(6, 10 + i * 18); c.lineTo(30, 20 + i * 18); c.lineTo(55, 8 + i * 18); c.stroke(); }); },
  dashes: c => { c.setLineDash([6, 3]); c.lineDashOffset = 2; c.lineWidth = 2; c.beginPath(); c.moveTo(2, 10); c.lineTo(60, 10); c.lineTo(60, 55); c.stroke(); },
  transforms: c => { c.translate(32, 32); c.rotate(0.5); c.scale(2, 1); c.globalAlpha = 0.5; c.fillStyle = 'hsl(200, 80%, 40%)'; c.fillRect(-10, -10, 20, 20); c.lineWidth = 4; c.strokeRect(-12, -18, 24, 36); },
  clipping: c => { c.beginPath(); c.ellipse(32, 32, 24, 14, 0.4, 0, Math.PI * 2); c.clip(); c.fillStyle = 'rgba(200, 30, 30, 0.8)'; c.fillRect(0, 0, 64, 64); },
  evenodd: c => { c.beginPath(); c.rect(5, 5, 50, 50); c.rect(15, 15, 30, 30); c.fill('evenodd'); },
  rounded: c => { c.beginPath(); c.roundRect(6, 8, 50, 40, [12, 4]); c.fillStyle = 'orange'; c.fill(); }
};

for (const [name, draw] of Object.entries(scenes)) {
  test(`JavaScript renderer is close to Cairo: ${name}`, async () => {
    const images = [];
    for (const backend of ['javascript', 'cairo']) {
      const canvas = await createCanvas(64, 64, { backend });
      const context = canvas.getContext('2d');
      draw(context);
      images.push(context.getImageData(0, 0, 64, 64).data);
    }
    let total = 0;
    let far = 0;
    for (let i = 3; i < images[0].length; i += 4) {
      const difference = Math.abs(images[0][i] - images[1][i]);
      total += difference;
      if (difference > 64) far++;
    }
    assert.ok(total / 4096 < 2, `mean alpha difference ${total / 4096}`);
    assert.ok(far < 20, `${far} pixels differ strongly`);
  });
}

test('named colours and serialization match Cairo', async () => {
  const software = (await createCanvas(1, 1, { backend: 'javascript' })).getContext('2d');
  const native = (await createCanvas(1, 1, { backend: 'cairo' })).getContext('2d');
  const source = (await import('node:fs')).readFileSync(new URL('../../src/web/canvas-color.js', import.meta.url), 'utf8');
  const names = [...source.split('match(')[0].matchAll(/\b([a-z]{3,}) [0-9a-f]{6}\b/g)].map(m => m[1]);
  assert.equal(names.length, 148);
  for (const color of [...names, '#abc', '#11223344', 'rgb(10, 20, 30)', 'rgba(1,2,3,0.5)', 'hsl(120, 50%, 50%)']) {
    software.fillStyle = color;
    native.fillStyle = color;
    // Cairo prints alpha with two decimals; browsers and this renderer keep three.
    const parts = style => style.match(/#[0-9a-f]+|[\d.]+/g);
    const [a, b] = [parts(software.fillStyle), parts(native.fillStyle)];
    assert.deepEqual(a.slice(0, 3), b.slice(0, 3), color);
    if (a.length > 3) assert.ok(Math.abs(a[3] - b[3]) < 0.01, color);
  }
});

test('Cairo reads PNG produced by the JavaScript renderer', async () => {
  const canvas = await createCanvas(300, 100, { backend: 'javascript' });
  const context = canvas.getContext('2d');
  context.fillStyle = '#123456';
  context.fillRect(0, 0, 300, 100);
  const image = await cairo.loadImage(Buffer.from(await canvasToPNG(canvas)));
  const check = cairo.createCanvas(300, 100).getContext('2d');
  check.drawImage(image, 0, 0);
  assert.deepEqual([...check.getImageData(299, 99, 1, 1).data], [18, 52, 86, 255]);
});

test('vendored Cairo canvas renders text', async () => {
  const context = (await createCanvas(60, 30, { backend: 'cairo' })).getContext('2d');
  context.font = '20px sans-serif';
  context.fillText('Hi', 5, 22);
  assert.ok(context.getImageData(0, 0, 60, 30).data.some((value, i) => i % 4 === 3 && value > 0));
});
