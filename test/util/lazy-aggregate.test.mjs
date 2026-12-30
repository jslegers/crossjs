import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadUtilModule, loadUtils, utilModules } from '../../src/util/lazy.mjs';

const require = createRequire(import.meta.url);

test('CommonJS utility aggregate exposes the full key surface without eager module loading', () => {
  const util = require('../../src/util/index.cjs');
  const keys = Object.keys(util);
  assert.ok(keys.includes('range'));
  assert.ok(keys.includes('parseCSV'));
  assert.ok(keys.includes('getGPUCapabilities'));
  assert.ok(keys.includes('resolveComputeBackend'));
  assert.equal(require.cache[require.resolve('../../src/util/gpu.cjs')], undefined);
  assert.equal(require.cache[require.resolve('../../src/util/io/index.cjs')], undefined);
  const commonRange = [...util.range(1, 3)];
  assert.deepEqual(commonRange, [1, 2, 3]);
  assert.ok(require.cache[require.resolve('../../src/util/array.cjs')]);
  assert.equal(require.cache[require.resolve('../../src/util/gpu.cjs')], undefined);
});

test('ESM utility loader imports and caches only selected modules', async () => {
  assert.ok(utilModules.includes('array'));
  const first = await loadUtilModule('array');
  const second = await loadUtilModule('array');
  assert.equal(first, second);
  const selected = await loadUtils(['string']);
  assert.equal(typeof selected.camelCase, 'function');
  assert.equal(selected.range, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(selected, 'default'), false);
  const commonArray = require('../../src/util/array.cjs');
  assert.deepEqual([...first.range(1, 3)], [...commonArray.range(1, 3)]);
  assert.deepEqual(Object.keys(first).sort(), Object.keys(commonArray).sort());
  await assert.rejects(loadUtilModule('not-a-module'), RangeError);
});


test('Node ESM utility aggregate exposes GPU backend helpers', async () => {
  const util = await import('../../src/util/index.mjs');
  assert.equal(typeof util.getGPUCapabilities, 'function');
  assert.equal(typeof util.resolveComputeBackend, 'function');
});
