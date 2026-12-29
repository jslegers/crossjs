// Zero-dependency benchmarks: CrossJS implementations against native Node.
//   npm run bench -- [--filter=text] [--json=out.json] [--compare=base.json] [--threshold=25]
import { performance } from 'node:perf_hooks';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import nativePath from 'node:path';
import NativeEmitter from 'node:events';

const require = createRequire(import.meta.url);
const Compat = require('../src/polyfills/node/buffer.cjs');
const Emitter = require('../src/polyfills/node/events.cjs');
const path = require('../src/polyfills/node/path.cjs');
const encoding = (await import('../modules/web/text-encoding.mjs')).default;

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const bytes = Buffer.alloc(1 << 20).map((_, i) => i % 251);
const compat = Compat.from({ type: 'Buffer', data: [...bytes] });
const text = 'héllo wörld 🙂 '.repeat(5000);
const emitter = E => { const e = new E(); e.on('x', () => {}); return () => e.emit('x', 1); };

// [name, crossjs, native]
const cases = [
  ...['hex', 'base64', 'latin1', 'utf16le', 'utf8'].map(enc =>
    [`Buffer.toString ${enc} 1MB`, () => compat.toString(enc), () => bytes.toString(enc)]),
  ['Buffer.indexOf miss 1MB', () => compat.indexOf('zzzz'), () => bytes.indexOf('zzzz')],
  ['Buffer.from utf8 short', () => Compat.from('hello'), () => Buffer.from('hello')],
  ['TextEncoder fallback 90KB', () => new encoding.TextEncoder().encode(text), () => new TextEncoder().encode(text)],
  ['EventEmitter.emit', emitter(Emitter), emitter(NativeEmitter)],
  ['path.join', () => path.join('/a', 'b/../c', 'd'), () => nativePath.posix.join('/a', 'b/../c', 'd')]
];

let sink; // keeps results observable so calls are not optimised away
function time(fn, n) { const t = performance.now(); for (let i = 0; i < n; i++) sink = fn(); return performance.now() - t; }
function measure(fn) {
  let n = 1;
  while (time(fn, n) < 20) n *= 2; // calibrate to at least 20 ms per sample
  const samples = Array.from({ length: 9 }, () => time(fn, n) / n).sort((a, b) => a - b);
  return samples[4]; // median, in ms per call
}

const base = args.compare ? JSON.parse(readFileSync(args.compare, 'utf8')).results : null;
const limit = Number(args.threshold ?? 25);
const results = {};
let regressions = 0;
for (const [name, ours, native] of cases) {
  if (args.filter && !name.toLowerCase().includes(args.filter.toLowerCase())) continue;
  const ms = measure(ours), ref = measure(native);
  results[name] = { ms, nativeMs: ref };
  let note = '';
  if (base?.[name]) {
    const change = (ms / base[name].ms - 1) * 100;
    note = `  ${change >= 0 ? '+' : ''}${change.toFixed(0)}% vs baseline`;
    if (change > limit) { regressions++; note += '  REGRESSION'; }
  }
  console.log(`${name.padEnd(30)} ${(ms * 1000).toFixed(2).padStart(11)} µs  ${(ms / ref).toFixed(1).padStart(7)}x native${note}`);
}
if (args.json) writeFileSync(args.json, JSON.stringify({ node: process.version, date: new Date().toISOString(), results }, null, 2) + '\n');
if (regressions) process.exitCode = 1;
