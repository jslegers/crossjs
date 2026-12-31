'use strict';
const { performance } = require('node:perf_hooks');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const BufferCompat = require('../src/node/buffer.cjs');
const { Blob: CompatBlob } = require('../src/web/polyfills/blob.cjs');
const { TextEncoder: NativeEncoder } = globalThis;
const { TextEncoder: CompatEncoder } = require('../src/web/polyfills/text-encoding.cjs');

function measure(name, fn, iterations) {
  for (let i = 0; i < 3; i++) fn();
  const samples = [];
  for (let i = 0; i < 7; i++) {
    const start = performance.now();
    for (let n = 0; n < iterations; n++) fn();
    samples.push((performance.now() - start) / iterations);
  }
  samples.sort((a, b) => a - b);
  return { name, medianMs: Number(samples[3].toFixed(4)), iterations };
}

function measureColdImport(name, expression) {
  const samples = [];
  for (let i = 0; i < 7; i++) {
    const source = `const { performance } = require('node:perf_hooks'); (async () => { const start = performance.now(); await (${expression}); process.stdout.write(String(performance.now() - start)); })().catch((error) => { process.stderr.write(error.stack || String(error)); process.exitCode = 1; });`;
    const result = spawnSync(process.execPath, ['-e', source], {
      cwd: path.join(__dirname, '..'),
      encoding: 'utf8'
    });
    if (result.status !== 0) {
      throw new Error(name + ' cold import failed: ' + (result.stderr || result.error || 'unknown error'));
    }
    const value = Number(result.stdout);
    if (!Number.isFinite(value)) throw new Error(name + ' returned an invalid timing');
    samples.push(value);
  }
  samples.sort((a, b) => a - b);
  return { name, medianMs: Number(samples[3].toFixed(4)), samples: samples.length, process: 'fresh Node.js process' };
}

const text = ('CrossJS performance: café, Ελληνικά, 日本語, 🙂🚀\n').repeat(12000);
const payload = new Uint8Array(1024 * 1024);
for (let i = 0; i < payload.length; i++) payload[i] = i & 255;
const nativeEncoder = new NativeEncoder();
const compatEncoder = new CompatEncoder();
function legacyArrayEncoder(value) {
  const out = [];
  for (let i = 0; i < value.length; i++) {
    let cp = value.charCodeAt(i);
    if (cp >= 0xD800 && cp <= 0xDBFF) { const low = value.charCodeAt(i + 1); if (low >= 0xDC00 && low <= 0xDFFF) { cp = 0x10000 + ((cp - 0xD800) << 10) + low - 0xDC00; i++; } else cp = 0xFFFD; }
    else if (cp >= 0xDC00 && cp <= 0xDFFF) cp = 0xFFFD;
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xC0 | (cp >> 6), 0x80 | (cp & 63));
    else if (cp < 0x10000) out.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    else out.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
  }
  return new Uint8Array(out);
}
const cases = [
  measure('TextEncoder native · 0.6 MB text', () => nativeEncoder.encode(text), 30),
  measure('TextEncoder previous array strategy · 0.6 MB text', () => legacyArrayEncoder(text), 30),
  measure('TextEncoder optimized fallback · 0.6 MB text', () => compatEncoder.encode(text), 30),
  measure('Buffer.from hex · 1 MB', () => BufferCompat.from('ab'.repeat(512 * 1024), 'hex'), 8),
  measure('Blob construction · 1 MB view', () => new CompatBlob([payload]), 30)
];
const coldImports = [
  measureColdImport('root CommonJS entry', "require('./index.cjs')"),
  measureColdImport('root ESM entry (synchronous named exports)', "import('./index.mjs')"),
  measureColdImport('lazy ESM resolver entry', "import('./lazy.mjs')"),
  measureColdImport('lazy ESM feature resolution · web.url', "import('./lazy.mjs').then(m => m.loadFeature('web.url'))"),
  measureColdImport('aggregate utility entry', "require('./src/util/index.cjs')"),
  measureColdImport('lazy ESM utility resolver entry', "import('./src/util/lazy.mjs')"),
  measureColdImport('lazy ESM utility resolution · array', "import('./src/util/lazy.mjs').then(m => m.loadUtilModule('array'))"),
  measureColdImport('focused array utility', "require('./src/util/array.cjs')")
];
const report = { node: process.version, generatedAt: new Date().toISOString(), coldImports, results: cases };
const json = JSON.stringify(report, null, 2);
fs.mkdirSync(path.join(__dirname, '..', 'reports'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'reports', 'performance.json'), json + '\n');
console.log(json);
