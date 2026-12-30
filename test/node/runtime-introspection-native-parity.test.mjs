import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeAsyncHooks from 'node:async_hooks';
import nativePerfHooks from 'node:perf_hooks';
import nativeInspector from 'node:inspector';
import nativeV8 from 'node:v8';
import nativeModule from 'node:module';
import nativeVm from 'node:vm';
import asyncHooksEsm, * as asyncHooksNamespace from '../../src/node/async_hooks.mjs';
import perfHooksEsm, * as perfHooksNamespace from '../../src/node/perf_hooks.mjs';
import inspectorEsm, * as inspectorNamespace from '../../src/node/inspector.mjs';
import v8Esm, * as v8Namespace from '../../src/node/v8.mjs';
import moduleEsm, * as moduleNamespace from '../../src/node/module.mjs';
import vmEsm, * as vmNamespace from '../../src/node/vm.mjs';

const require = createRequire(import.meta.url);
const modules = [
  ['async_hooks', nativeAsyncHooks, require('../../src/node/async_hooks.cjs'), asyncHooksEsm, asyncHooksNamespace],
  ['perf_hooks', nativePerfHooks, require('../../src/node/perf_hooks.cjs'), perfHooksEsm, perfHooksNamespace],
  ['inspector', nativeInspector, require('../../src/node/inspector.cjs'), inspectorEsm, inspectorNamespace],
  ['v8', nativeV8, require('../../src/node/v8.cjs'), v8Esm, v8Namespace],
  ['module', nativeModule, require('../../src/node/module.cjs'), moduleEsm, moduleNamespace],
  ['vm', nativeVm, require('../../src/node/vm.cjs'), vmEsm, vmNamespace]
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

test('browser runtime introspection facades fail explicitly', async () => {
  const fallbacks = [
    [require('../../src/node/async_hooks-browser.cjs'), await import('../../src/node/async_hooks-browser.mjs'), 'createHook', 'AsyncLocalStorage'],
    [require('../../src/node/perf_hooks-browser.cjs'), await import('../../src/node/perf_hooks-browser.mjs'), 'monitorEventLoopDelay', 'PerformanceObserver'],
    [require('../../src/node/inspector-browser.cjs'), await import('../../src/node/inspector-browser.mjs'), 'open', 'Session'],
    [require('../../src/node/v8-browser.cjs'), await import('../../src/node/v8-browser.mjs'), 'getHeapStatistics', 'Serializer'],
    [require('../../src/node/module-browser.cjs'), await import('../../src/node/module-browser.mjs'), 'createRequire', 'Module'],
    [require('../../src/node/vm-browser.cjs'), await import('../../src/node/vm-browser.mjs'), 'runInThisContext', 'Script']
  ];
  for (const [cjs, esm, method, ctor] of fallbacks) {
    for (const api of [cjs, esm]) {
      assert.throws(() => api[method](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
      assert.throws(() => new api[ctor](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
});

test('browser package conditions select explicit introspection facades for CJS and ESM', () => {
  const methods = [
    ['async_hooks', 'createHook'], ['perf_hooks', 'monitorEventLoopDelay'],
    ['inspector', 'open'], ['v8', 'getHeapStatistics'],
    ['module', 'createRequire'], ['vm', 'runInThisContext']
  ];
  for (const [subpath, method] of methods) {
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
