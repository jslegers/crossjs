import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeStream from 'node:stream/promises';
import nativeTimers from 'node:timers/promises';
import streamEsm, * as streamNamespace from '../../src/node/stream-promises.mjs';
import timersEsm, * as timersNamespace from '../../src/node/timers-promises.mjs';

const require = createRequire(import.meta.url);
const modules = [
  ['stream/promises', nativeStream, require('../../src/node/stream-promises.cjs'), streamEsm, streamNamespace],
  ['timers/promises', nativeTimers, require('../../src/node/timers-promises.cjs'), timersEsm, timersNamespace]
];

for (const [name, native, cjs, esm, namespace] of modules) {
  test(`Node ${name} entry points preserve the complete native module`, () => {
    assert.strictEqual(cjs, native);
    assert.strictEqual(esm, native);
    for (const key of Object.keys(native)) {
      assert.strictEqual(cjs[key], native[key], key);
      assert.strictEqual(namespace[key], native[key], key);
    }
    assert.strictEqual(namespace.default, native);
  });
}

test('browser promise subpath facades fail explicitly', async () => {
  const fallbacks = [
    [require('../../src/node/stream-promises-browser.cjs'), await import('../../src/node/stream-promises-browser.mjs'), 'pipeline'],
    [require('../../src/node/timers-promises-browser.cjs'), await import('../../src/node/timers-promises-browser.mjs'), 'setTimeout']
  ];
  for (const [cjs, esm, method] of fallbacks) {
    for (const api of [cjs, esm]) {
      assert.throws(() => api[method](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
  for (const api of [fallbacks[1][0], fallbacks[1][1]]) {
    assert.throws(() => api.scheduler.wait(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
});

test('browser package conditions select explicit stream and timer promise facades', () => {
  for (const [subpath, method] of [['stream/promises', 'pipeline'], ['timers/promises', 'setTimeout']]) {
    const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

    const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
  }
});
