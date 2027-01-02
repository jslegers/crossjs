'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

test('CommonJS root import and detection do not evaluate component implementations', () => {
  const root = path.resolve(__dirname, '..');
  const source = `
    const api = require('./index.cjs');
    const loadedComponents = () => Object.keys(require.cache).filter(file =>
      file.includes('/src/es/') || file.includes('/src/node/') || file.includes('/src/web/')
    );
    if (loadedComponents().length) throw new Error('component modules loaded during root import: ' + loadedComponents());
    api.detect();
    api.capabilities();
    if (loadedComponents().length) throw new Error('component modules loaded during detection: ' + loadedComponents());
    if (typeof api.URL !== 'function') throw new Error('URL export was not resolved');
    const loaded = loadedComponents();
    if (loaded.length !== 1 || !loaded[0].endsWith('/src/web/polyfills/url.cjs')) {
      throw new Error('unexpected modules loaded by URL access: ' + loaded);
    }
  `;
  const result = spawnSync(process.execPath, ['-e', source], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('CommonJS installer skips a native ECMAScript feature without loading its fallback', () => {
  const root = path.resolve(__dirname, '..');
  const source = `
    const api = require('./index.cjs');
    const before = Object.keys(require.cache);
    const result = api.install({ features: ['es.array.at'], global: { Array } });
    const after = Object.keys(require.cache);
    if (!result.installed.includes('es.array.at')) throw new Error('feature not acknowledged');
    if (after.some(file => !before.includes(file) && file.endsWith('/src/es/array-at.cjs'))) {
      throw new Error('native Array.prototype.at fallback was loaded');
    }
  `;
  const result = spawnSync(process.execPath, ['-e', source], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test('lightweight CommonJS lazy entry exposes the same asynchronous resolver contract', async () => {
  const lazy = require('../lazy.cjs');
  const first = await lazy.loadFeature('web.url');
  const [second] = await lazy.loadFeatures(['web.url']);
  assert.equal(first, second);
  assert.equal(typeof first.URL, 'function');
  assert.equal(lazy.featureStatus('web.url').status, 'implemented');
});


test('CommonJS and ESM root capability reports expose their declared module-specific fields', async () => {
  const commonjs = require('../index.cjs').capabilities();
  const esm = (await import('../index.mjs')).capabilities();

  for (const report of [commonjs, esm]) {
    assert.equal(typeof report.version, 'string');
    assert.ok(['node', 'browser', 'unknown'].includes(report.environment));
    assert.equal(typeof report.features, 'object');
    assert.equal(typeof report.native, 'object');
  }

  assert.equal(Object.hasOwn(commonjs, 'web'), false);
  assert.equal(Object.hasOwn(esm, 'web'), true);
  assert.ok(esm.web === null || typeof esm.web === 'object');
});


test('CommonJS and ESM root exports and result shapes retain their intentional differences', async () => {
  const commonjs = require('../index.cjs');
  const esm = await import('../index.mjs');

  assert.equal(typeof commonjs.loadWeb, 'function');
  assert.equal(typeof commonjs.installWeb, 'function');
  assert.equal(typeof commonjs.ensureWeb, 'function');
  assert.equal(Object.hasOwn(commonjs, 'web'), false);
  assert.equal('installAll' in commonjs, false);

  assert.equal(typeof esm.web, 'object');
  assert.equal(typeof esm.installAll, 'function');
  assert.equal(typeof esm.ensurePlatform, 'function');
  assert.equal('loadWeb' in esm, false);
  assert.equal('installWeb' in esm, false);

  const cjsInstall = commonjs.install({ features: [], global: {} });
  const esmInstall = esm.install({ features: [], global: {}, mode: 'polyfill' });
  assert.deepEqual(Object.keys(cjsInstall).sort(), ['global', 'installed']);
  assert.deepEqual(Object.keys(esmInstall).sort(), ['global', 'installed', 'mode']);
  assert.equal(esmInstall.mode, 'polyfill');

  assert.equal(commonjs.uninstall({ features: [], global: {} }), undefined);
  assert.deepEqual(esm.uninstall(), { removed: [] });

  const cjsCapabilities = commonjs.capabilities({});
  const esmCapabilities = esm.capabilities({});
  assert.equal(Object.hasOwn(cjsCapabilities, 'web'), false);
  assert.equal(Object.hasOwn(esmCapabilities, 'web'), true);
  assert.equal(typeof esmCapabilities.web, 'object');
  assert.notEqual(esmCapabilities.web, null);

  assert.equal('loadWeb' in commonjs, true);
  assert.equal('loadWeb' in esm.default, false);
  assert.equal('web' in esm.default, true);
  assert.equal('installAll' in esm.default, true);
});
