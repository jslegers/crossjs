import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import native from 'node:worker_threads';
import esm, * as esmNamespace from '../../src/node/worker_threads.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../../src/node/worker_threads.cjs');
const browserCjs = require('../../src/node/worker_threads-browser.cjs');

test('Node worker_threads entry points preserve the complete native module', () => {
  assert.strictEqual(cjs, native);
  assert.strictEqual(esm, native);
  for (const name of Object.keys(native)) {
    assert.strictEqual(cjs[name], native[name], name);
    assert.strictEqual(esmNamespace[name], native[name], name);
  }
  assert.strictEqual(esmNamespace.default, native);
});

test('browser worker_threads facade exposes explicit Web Worker capabilities', async () => {
  const fallback = await import('../../src/node/worker_threads-browser.mjs');
  assert.equal(browserCjs.isMainThread, true);
  assert.equal(browserCjs.parentPort, null);
  browserCjs.setEnvironmentData('cjs-key', 11);
  assert.equal(browserCjs.getEnvironmentData('cjs-key'), 11);
  assert.throws(() => browserCjs.receiveMessageOnPort(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  assert.equal(fallback.isMainThread, true);
  assert.equal(fallback.parentPort, null);
  assert.equal(fallback.threadId, 0);
  assert.equal(fallback.workerData, undefined);
  assert.deepEqual({ ...fallback.resourceLimits }, {});
  assert.equal(fallback.isInternalThread, false);
  fallback.setEnvironmentData('crossjs-test', { value: 7 });
  assert.deepEqual(fallback.getEnvironmentData('crossjs-test'), { value: 7 });
  assert.equal(fallback.isMarkedAsUntransferable({}), false);
  for (const name of ['markAsUntransferable', 'markAsUncloneable',
    'moveMessagePortToContext', 'receiveMessageOnPort', 'postMessageToThread']) {
    assert.throws(() => fallback[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
});

test('browser package condition selects the Web Worker facade for CJS and ESM', () => {
  const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
    "const w=require('crossjs/node/worker_threads'); const n=require('node:worker_threads'); if(w.Worker===n.Worker || w.SHARE_ENV===n.SHARE_ENV || w.parentPort!==null) throw new Error('native worker_threads selected for browser condition');"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

  const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
    "import w from 'crossjs/node/worker_threads'; import n from 'node:worker_threads'; if(w.Worker===n.Worker || w.SHARE_ENV===n.SHARE_ENV || w.parentPort!==null) throw new Error('native worker_threads selected for browser condition');"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
});
