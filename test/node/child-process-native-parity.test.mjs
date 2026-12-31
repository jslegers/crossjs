import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import native from 'node:child_process';
import esm, * as esmNamespace from '../../src/node/child_process.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../../src/node/child_process.cjs');
const browserCjs = require('../../src/node/child_process-browser.cjs');

test('Node child_process entry points preserve the complete native module', () => {
  assert.strictEqual(cjs, native);
  assert.strictEqual(esm, native);
  for (const name of Object.keys(native)) {
    assert.strictEqual(cjs[name], native[name], name);
    assert.strictEqual(esmNamespace[name], native[name], name);
  }
  assert.strictEqual(esmNamespace.default, native);
});

test('browser child_process facade fails explicitly without starting processes', async () => {
  const fallback = await import('../../src/node/child_process-browser.mjs');
  for (const name of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile',
    'execFileSync', 'fork', '_forkChild']) {
    assert.throws(() => browserCjs[name](), error =>
      error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' && error.message.includes(name));
    assert.throws(() => fallback[name](), error =>
      error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' && error.message.includes(name));
  }
  assert.throws(() => new browserCjs.ChildProcess(), error =>
    error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  assert.deepEqual({ ...fallback.constants }, {});
});

test('browser package condition selects the unavailable facade for CJS and ESM', () => {
  const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
    "const cp=require('crossjs/node/child_process'); if(cp.spawn===require('node:child_process').spawn) throw new Error('native child_process selected'); try{cp.spawn('node',[]);throw new Error('spawn unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

  const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
    "import cp from 'crossjs/node/child_process'; import native from 'node:child_process'; if(cp.spawn===native.spawn) throw new Error('native child_process selected'); try{cp.spawn('node',[]);throw new Error('spawn unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
});
