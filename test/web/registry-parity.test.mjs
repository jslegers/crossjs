import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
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
