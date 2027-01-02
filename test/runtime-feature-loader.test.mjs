import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadFeature as loadLazyFeature, loadFeatures as loadLazyFeatures, featureStatus as lazyFeatureStatus } from '../lazy.mjs';
import * as rootEsm from '../index.mjs';
import { registry as foundationRegistry } from '../src/foundation/feature-registry.mjs';
import {
  createFeatureRuntime,
  registry,
  FeatureResolutionError,
  NotImplementedError,
  OutOfScopeError
} from '../src/util/runtime/feature-loader.mjs';

const require = createRequire(import.meta.url);
const commonjs = require('../src/util/runtime/feature-loader.cjs');
const foundationRegistryCjs = require('../src/foundation/feature-registry.cjs');

test('foundation owns the feature registry and legacy CJS/ESM paths preserve identity', () => {
  assert.strictEqual(registry, foundationRegistry);
  assert.strictEqual(commonjs.registry, foundationRegistryCjs);
  assert.strictEqual(require('../src/util/runtime/feature-registry.cjs'), foundationRegistryCjs);
  assert.deepEqual(Object.keys(registry), Object.keys(commonjs.registry));
  for (const [feature, descriptor] of Object.entries(registry)) {
    const cjs = commonjs.registry[feature];
    assert.equal(cjs.domain, descriptor.domain, feature);
    assert.equal(cjs.status, descriptor.status, feature);
    assert.deepEqual(cjs.globals || [], descriptor.globals || [], feature);
    assert.deepEqual(cjs.native || null, descriptor.native || null, feature);
    assert.equal(cjs.installer || null, descriptor.installer || null, feature);
    assert.equal(cjs.root || false, descriptor.root || false, feature);
    if (Array.isArray(descriptor.native)) assert.equal(Object.isFrozen(descriptor.native), true);
  }
  assert.equal(Object.isFrozen(registry), true);
  assert.equal(FeatureResolutionError.prototype instanceof Error, true);
});

test('ESM resolver loads asynchronously, caches modules and preserves native globals', async () => {
  const native = function NativeURL() {};
  const target = { URL: native };
  const runtime = createFeatureRuntime({ global: target });
  const first = await runtime.loadFeature('web.url');
  const second = await runtime.loadFeature('web.url');

  assert.equal(first, second);
  const loaded = await runtime.ensureFeature('web.url');
  assert.equal(loaded, first);
  assert.equal(target.URL, native);
  assert.equal(typeof loaded.URL, 'function');
  assert.equal(typeof target.URLSearchParams, 'function');
});

test('ESM resolver installs missing globals through its async entry point', async () => {
  const target = {};
  const runtime = createFeatureRuntime({ global: target });
  await runtime.installLazyGlobals(['web.url']);

  assert.equal(typeof target.URL, 'function');
  assert.equal(typeof target.URLSearchParams, 'function');
});

test('ESM resolver reports feature status and distinguishes planned from out-of-scope', async () => {
  const runtime = createFeatureRuntime({ global: {} });

  assert.deepEqual(runtime.featureStatus('web.webgpu'), {
    feature: 'web.webgpu',
    status: 'planned',
    domain: 'web'
  });
  assert.equal(runtime.featureStatus('runtime.untrusted-eval').status, 'out-of-scope');
  assert.equal(runtime.featureStatus('runtime.missing').status, 'out-of-scope');

  await assert.rejects(runtime.ensureFeature('web.webgpu'), NotImplementedError);
  await assert.rejects(runtime.ensureFeature('runtime.untrusted-eval'), OutOfScopeError);
  await assert.rejects(runtime.ensureFeature('runtime.missing'), OutOfScopeError);
});

test('lightweight ESM entry loads selected features asynchronously and caches imports', async () => {
  const first = await loadLazyFeature('web.url');
  const [second] = await loadLazyFeatures(['web.url']);
  assert.equal(first, second);
  assert.equal(typeof first.URL, 'function');
  const common = require('../lazy.cjs');
  const commonFeature = await common.loadFeature('web.url');
  assert.deepEqual(Object.keys(first).sort(), Object.keys(commonFeature).sort());
  assert.equal(lazyFeatureStatus('web.url').status, 'implemented');
});

test('root ESM and CommonJS installers derive feature groups from the shared registry', () => {
  const rootCjs = require('../index.cjs');
  const expected = Object.keys(registry).filter(feature => registry[feature].root).sort();
  assert.deepEqual(Object.keys(rootEsm.polyfills).sort(), expected);
  assert.deepEqual(Object.keys(rootCjs.polyfills).sort(), expected);
  assert.deepEqual(rootEsm.featureGroups, rootCjs.featureGroups);
});

test('ESM feature installer avoids resolving an already-satisfied native API', async () => {
  const nativeURL = function NativeURL() {};
  const nativeParams = function NativeURLSearchParams() {};
  const target = { URL: nativeURL, URLSearchParams: nativeParams };
  const runtime = createFeatureRuntime({ global: target });
  assert.equal(await runtime.installFeature('web.url'), undefined);
  assert.equal(target.URL, nativeURL);
  assert.equal(target.URLSearchParams, nativeParams);
});
