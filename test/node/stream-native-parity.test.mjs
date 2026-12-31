import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeStream from 'node:stream';
import esmStream, * as esmNamespace from '../../src/node/stream.mjs';

const require = createRequire(import.meta.url);
const cjsStream = require('../../src/node/stream.cjs');

test('Node stream entry points preserve the complete native module', () => {
  assert.strictEqual(cjsStream, nativeStream);
  assert.strictEqual(esmStream, nativeStream);
  for (const name of ['Stream', 'Readable', 'Writable', 'Duplex', 'Transform',
    'PassThrough', 'pipeline', 'finished', 'addAbortSignal', 'compose',
    'isErrored', 'isReadable', 'isWritable']) {
    assert.strictEqual(cjsStream[name], nativeStream[name], name);
    assert.strictEqual(esmNamespace[name], nativeStream[name], name);
  }
  assert.strictEqual(esmNamespace.default, nativeStream);
});

test('browser package condition selects portable CommonJS and ESM stream fallbacks', () => {
  const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
    "const s=require('crossjs/node/stream'); const n=require('node:stream'); if (s.Readable===n.Readable || typeof s.Readable.from!=='function') process.exit(2);"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
  const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
    "import s from 'crossjs/node/stream'; import n from 'node:stream'; if (s.Readable===n.Readable || typeof s.Readable.from!=='function') process.exit(2);"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(esm.status, 0, esm.stderr || esm.stdout);
});

test('portable fallback retains async iteration, transform and pipeline behavior', async () => {
  const fallback = await import('../../src/node/stream-browser.mjs');
  const upper = new fallback.Transform({ transform(chunk, encoding, callback) {
    callback(null, String(chunk).toUpperCase());
  }});
  const sink = new fallback.Writable();
  const output = [];
  sink._write = (chunk, encoding, callback) => { output.push(String(chunk)); callback(); };
  const complete = fallback.pipeline(upper, sink);
  upper.write('cross');
  upper.end('js');
  await complete;
  assert.deepEqual(output, ['CROSS', 'JS']);
});

test('browser root entry avoids native Node stream imports in ESM and CommonJS', () => {
  const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
    "import * as crossjs from 'crossjs'; import native from 'node:stream'; if (crossjs.Readable === native.Readable) throw new Error('browser root selected native Node streams');"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(esm.status, 0, esm.stderr || esm.stdout);

  const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
    "const native = require('node:stream'); globalThis.process = undefined; const crossjs = require('crossjs'); if (crossjs.Readable === native.Readable) throw new Error('browser root selected native Node streams');"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
});
