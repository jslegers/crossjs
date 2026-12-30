import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const modules = [
  ['http2', 'node:http2', '../../src/node/http2.mjs', 'connect'],
  ['async_hooks', 'node:async_hooks', '../../src/node/async_hooks.mjs', 'createHook'],
  ['perf_hooks', 'node:perf_hooks', '../../src/node/perf_hooks.mjs', 'monitorEventLoopDelay'],
  ['inspector', 'node:inspector', '../../src/node/inspector.mjs', 'open'],
  ['trace_events', 'node:trace_events', '../../src/node/trace_events.mjs', 'createTracing'],
  ['v8', 'node:v8', '../../src/node/v8.mjs', 'getHeapStatistics'],
  ['vm', 'node:vm', '../../src/node/vm.mjs', 'createContext'],
  ['module', 'node:module', '../../src/node/module.mjs', 'createRequire'],
  ['wasi', 'node:wasi', '../../src/node/wasi.mjs', 'WASI'],
  ['domain', 'node:domain', '../../src/node/domain.mjs', 'create'],
  ['constants', 'node:constants', '../../src/node/constants.mjs', 'fs'],
  ['stream/promises', 'node:stream/promises', '../../src/node/stream-promises.mjs', 'pipeline'],
  ['stream/consumers', 'node:stream/consumers', '../../src/node/stream-consumers.mjs', 'text']
];

for (const [name, builtin, entry, probe] of modules) {
  test(`Node ${name} entry points preserve native module identity and exports`, async () => {
    const native = require(builtin);
    const cjs = require(entry.replace(/\.mjs$/, '.cjs'));
    const esm = await import(entry);
    assert.strictEqual(cjs, native);
    assert.strictEqual(esm.default, native);
    for (const key of Object.keys(native)) {
      assert.strictEqual(cjs[key], native[key], key);
      if (key in esm) assert.strictEqual(esm[key], native[key], key);
    }
    if (probe in native && typeof native[probe] === 'function') {
      assert.strictEqual(cjs[probe], native[probe]);
    }
  });
}

test('browser fallbacks reject Node-only runtime operations consistently', async () => {
  for (const [name, _builtin, entry, probe] of modules) {
    const slug = name.replaceAll('/', '-');
    const cjs = require(`../../src/node/${slug}-browser.cjs`);
    const esm = await import(`../../src/node/${slug}-browser.mjs`);
    for (const api of [cjs, esm.default]) {
      assert.throws(() => api[probe](), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', name);
    }
    if (probe in esm) {
      assert.throws(() => esm[probe](), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', name);
    }
  }
});

test('browser package conditions route CJS and ESM imports to unavailable facades', () => {
  for (const [name, _builtin, _entry, probe] of modules) {
    const subpath = name.startsWith('stream/') ? `stream/${name.split('/')[1]}` : name;
    const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.${probe}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
    const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api, { ${probe} } from 'crossjs/node/${subpath}'; try{${probe}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  }
});
