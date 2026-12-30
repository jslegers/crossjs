import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const modules = [
  { name: 'test', builtin: 'node:test', entry: '../../src/node/test.mjs', probe: 'test', defaultFunction: true },
  { name: 'test/reporters', builtin: 'node:test/reporters', entry: '../../src/node/test-reporters.mjs', probe: 'spec' },
  { name: 'inspector/promises', builtin: 'node:inspector/promises', entry: '../../src/node/inspector-promises.mjs', probe: 'open', versionGated: true },
  { name: 'sqlite', builtin: 'node:sqlite', entry: '../../src/node/sqlite.mjs', probe: 'DatabaseSync', classProbe: true, versionGated: true },
  { name: 'sea', builtin: 'node:sea', entry: '../../src/node/sea.mjs', probe: 'isSea', versionGated: true },
  { name: 'stream/web', builtin: 'node:stream/web', entry: '../../src/node/stream-web.mjs', probe: 'ReadableStream' }
];

function loadNative(spec) {
  try { return { value: require(spec.builtin), error: null }; }
  catch (error) {
    if (spec.versionGated && ['ERR_UNKNOWN_BUILTIN_MODULE', 'ERR_MODULE_NOT_FOUND'].includes(error.code)) {
      return { value: null, error };
    }
    throw error;
  }
}

for (const spec of modules) {
  test(`Node ${spec.name} preserves native exports when available`, async () => {
    const loaded = loadNative(spec);
    if (loaded.error) {
      assert.throws(() => require(spec.entry.replace(/\.mjs$/, '.cjs')), error =>
        error.code === loaded.error.code);
      await assert.rejects(import(spec.entry), error => error.code === loaded.error.code);
      return;
    }
    const cjs = require(spec.entry.replace(/\.mjs$/, '.cjs'));
    const esm = await import(spec.entry);
    assert.strictEqual(cjs, loaded.value);
    for (const key of Object.keys(loaded.value)) {
      // The CJS module identity assertion above already proves the full native
      // object is forwarded. Some Node releases expose accessor-backed values
      // (for example node:test.assert and reporters.lcov) that intentionally
      // create a fresh object on every read, so identity is not stable.
      const descriptor = Object.getOwnPropertyDescriptor(loaded.value, key);
      if (!descriptor?.get && !descriptor?.set) {
        assert.strictEqual(cjs[key], loaded.value[key], key);
        if (key in esm) assert.strictEqual(esm[key], loaded.value[key], key);
      } else if (key in esm) {
        assert.equal(typeof esm[key], typeof loaded.value[key], key);
      }
    }
    if (spec.defaultFunction) assert.strictEqual(esm.default, loaded.value);
    else assert.strictEqual(esm.default[spec.probe], loaded.value[spec.probe]);
  });
}

test('browser and worker fallbacks reject unavailable runtime operations', async () => {
  for (const spec of modules) {
    const slug = spec.name.replaceAll('/', '-');
    const cjs = require(`../../src/node/${slug}-browser.cjs`);
    const esm = await import(`../../src/node/${slug}-browser.mjs`);
    if (spec.name === 'stream/web') {
      assert.strictEqual(cjs.ReadableStream, globalThis.ReadableStream);
      assert.strictEqual(esm.ReadableStream, globalThis.ReadableStream);
      continue;
    }
    const invoke = api => {
      if (spec.name === 'test') (typeof api === 'function' ? api() : api.test());
      else if (spec.classProbe) new api[spec.probe](':memory:');
      else api[spec.probe]();
    };
    for (const api of [cjs, esm.default]) {
      assert.throws(() => invoke(api), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', spec.name);
    }
    if (spec.probe in esm) {
      assert.throws(() => spec.classProbe ? new esm[spec.probe](':memory:') : esm[spec.probe](), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', spec.name);
    }
  }
});

test('browser package conditions route nested Node subpaths to browser-safe exports', () => {
  for (const spec of modules) {
    const operation = spec.name === 'stream/web'
      ? `if(api.ReadableStream!==globalThis.ReadableStream)throw new Error('Web Streams globals not forwarded')`
      : spec.name === 'test'
        ? `try{(typeof api==='function'?api():api.test());throw new Error('Node test runner unexpectedly available')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
        : spec.classProbe
          ? `try{new api.${spec.probe}(':memory:');throw new Error('SQLite unexpectedly available')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
          : `try{api.${spec.probe}();throw new Error('Node-only operation unexpectedly available')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`;
    const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${spec.name}'); ${operation}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
    const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${spec.name}'; ${operation}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  }
});
