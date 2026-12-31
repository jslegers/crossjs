import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const modules = [
  ['trace_events', 'node:trace_events', '../../src/node/trace_events.mjs', 'createTracing', false],
  ['wasi', 'node:wasi', '../../src/node/wasi.mjs', 'WASI', true],
  ['domain', 'node:domain', '../../src/node/domain.mjs', 'create', false],
  ['constants', 'node:constants', '../../src/node/constants.mjs', null, false],
  ['stream/promises', 'node:stream/promises', '../../src/node/stream-promises.mjs', 'pipeline', false],
  ['stream/consumers', 'node:stream/consumers', '../../src/node/stream-consumers.mjs', 'text', false]
];

for (const [name, builtin, entry, probe] of modules) {
  test(`Node ${name} entry points preserve native CJS and ESM identity`, async () => {
    const native = require(builtin);
    const cjs = require(entry.replace(/\.mjs$/, '.cjs'));
    const esm = await import(entry);
    assert.strictEqual(cjs, native);
    assert.strictEqual(esm.default, native);
    for (const key of Object.keys(native)) {
      assert.strictEqual(cjs[key], native[key], key);
      if (key in esm) assert.strictEqual(esm[key], native[key], key);
    }
    if (probe && typeof native[probe] === 'function') {
      assert.strictEqual(cjs[probe], native[probe]);
    }
  });
}

test('browser and worker fallbacks report unsupported Node-only operations', async () => {
  for (const [name, _builtin, entry, probe, isClass] of modules) {
    const slug = name.replaceAll('/', '-');
    const cjs = require(`../../src/node/${slug}-browser.cjs`);
    const esm = await import(`../../src/node/${slug}-browser.mjs`);
    if (name === 'constants') {
      assert.deepEqual(Object.keys(cjs), []);
      assert.deepEqual(Object.keys(esm.default), []);
      continue;
    }
    for (const api of [cjs, esm.default]) {
      assert.throws(() => isClass ? new api[probe]() : api[probe](), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', name);
    }
    if (probe in esm) {
      assert.throws(() => isClass ? new esm[probe]() : esm[probe](), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', name);
    }
  }
});

test('browser package conditions route CJS and ESM subpaths to their fallbacks', () => {
  for (const [name, _builtin, _entry, probe, isClass] of modules) {
    const subpath = name.startsWith('stream/') ? name : name;
    const operation = name === 'constants'
      ? `if(Object.keys(api).length!==0)throw new Error('host constants leaked into browser')`
      : isClass
        ? `try{new api.${probe}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
        : `try{api.${probe}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`;
    const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); ${operation}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
    const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; ${operation}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  }
});
