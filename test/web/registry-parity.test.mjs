import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import * as esm from '../../index.mjs';
const cjs = createRequire(import.meta.url)('../../index.cjs');
const core = (p) => Object.keys(p).filter((k) => !k.startsWith('web.')).sort();
const ES = [['Array.prototype', 'at'], ['Object', 'hasOwn'], ['String.prototype', 'replaceAll'], ['Promise', 'withResolvers'],
  ['Array.prototype', 'toReversed'], ['Array.prototype', 'toSorted'], ['Array.prototype', 'toSpliced'], ['Array.prototype', 'with'],
  ['Object', 'groupBy'], ['Map', 'groupBy'], ['Promise', 'try']];

test('CommonJS and ESM register the same features', () => {
  assert.deepEqual(core(cjs.polyfills), core(esm.polyfills));
});
for (const [label, api] of [['cjs', cjs], ['esm', esm]]) {
  test(`${label} default install restores every realm-aware ES feature in a stripped realm`, () => {
    const g = vm.runInContext('globalThis', vm.createContext({}));
    const at = (path) => path.split('.').reduce((o, k) => o[k], g);
    for (const [target, key] of ES) delete at(target)[key];
    api.install({ global: g, features: core(api.polyfills).filter((k) => k.startsWith('es.') && k !== 'es.core-js') });
    for (const [target, key] of ES) assert.equal(typeof at(target)[key], 'function', `${target}.${key}`);
  });
}
test('root entry points export the same runtime classes', () => {
  for (const name of ['EventEmitter', 'Buffer', 'AbortController', 'TextEncoder', 'TextDecoder', 'Readable', 'Writable', 'Transform']) {
    assert.equal(typeof cjs[name], 'function', `cjs ${name}`);
    assert.equal(typeof esm[name], 'function', `esm ${name}`);
  }
});

test('CJS and ESM expose identical feature groups and installer registries', () => {
  assert.deepEqual(cjs.featureGroups, esm.featureGroups);
  assert.deepEqual(Object.keys(cjs.featureInstallers).sort(), Object.keys(esm.featureInstallers).sort());
  assert.equal(cjs.featureInstallers, cjs.polyfills);
  assert.equal(esm.featureInstallers, esm.polyfills);
});

for (const [label, api] of [['cjs', cjs], ['esm', esm]]) {
  test(`${label} feature groups install into an explicit realm`, () => {
    const g = vm.runInContext('globalThis', vm.createContext({}));
    const installed = api.installGroup('es', { global: g });
    assert.ok(installed.installed.includes('es.array.at'));
    assert.ok(installed.installed.includes('es.object.hasOwn'));
    assert.ok(!installed.installed.includes('es.core-js'));
    assert.equal(typeof g.Array.prototype.at, 'function');
  });

  test(`${label} rejects unknown feature groups`, () => {
    assert.throws(() => api.installGroup('not-a-group', { global: {} }), /Unknown CrossJS feature group/);
  });
}

test('installing a group preserves existing native implementations', () => {
  const nativeAt = Array.prototype.at;
  const nativeHasOwn = Object.hasOwn;
  esm.installGroup('es');
  assert.equal(Array.prototype.at, nativeAt);
  assert.equal(Object.hasOwn, nativeHasOwn);
});

test('CJS and ESM imports do not modify globals', () => {
  const source = `
    (async () => {
    const before = {
      at: Array.prototype.at,
      hasOwn: Object.hasOwn,
      fetch: globalThis.fetch,
      URL: globalThis.URL
    };
    await import('./index.mjs');
    require('./index.cjs');
    if (Array.prototype.at !== before.at || Object.hasOwn !== before.hasOwn ||
        globalThis.fetch !== before.fetch || globalThis.URL !== before.URL) process.exit(9);
    })().catch((error) => { console.error(error); process.exit(10); });
  `;
  const result = spawnSync(process.execPath, ['--input-type=commonjs', '-e', source], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('individual installers are exposed as side-effect-free package subpaths', async () => {
  const require = createRequire(import.meta.url);
  const cjsAt = require('crossjs/es/array-at');
  const esmAt = await import('crossjs/es/array-at');
  assert.equal(typeof cjsAt.install, 'function');
  assert.equal(typeof esmAt.default.install, 'function');
  assert.equal(typeof cjsAt.at, 'function');
  assert.equal(typeof esmAt.at, 'function');
});
