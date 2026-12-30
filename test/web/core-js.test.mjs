import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const cjsRequire = createRequire(import.meta.url);

const read = d => fs.readFileSync(new URL(`../../src/${d}/vendor/core-js/core-js.js`, import.meta.url), 'utf8');

test('importing the core-js entry points leaves globals untouched', async () => {
  const before = Array.prototype.at;
  for (const d of ['es', 'web']) assert.equal((await import(`crossjs/${d}/core-js`)).version, '3.51.0');
  assert.equal(Array.prototype.at, before);
  assert.equal(globalThis['__core-js_shared__'], undefined);
});

test('the es bundle restores missing language built-ins', () => {
  const realm = vm.createContext({});
  vm.runInContext('delete Array.prototype.at; delete Object.hasOwn; delete globalThis.Map; delete Promise.any;', realm);
  vm.runInContext(read('es'), realm);
  const result = vm.runInContext("JSON.stringify([[1, 2].at(-1), Object.hasOwn({ a: 1 }, 'a'), new Map([[1, 2]]).get(1), typeof Promise.any, typeof URL])", realm);
  assert.deepEqual(JSON.parse(result), [2, true, 2, 'function', 'undefined']);
});

test('the root registry exposes core-js as an explicit opt-in feature', async () => {
  const api = await import('../../index.mjs');
  assert.equal(api.polyfills['es.core-js'].version, '3.51.0');
  assert.equal(api.coreJS.version, '3.51.0');
  assert.equal(typeof api.polyfills['es.core-js'].detect, 'function');
  assert.equal(typeof api.polyfills['es.core-js'].installAsync, 'function');
  assert.equal(typeof api.installAsync, 'function');
  assert.throws(() => api.install({ features: ['es.core-js'] }), /requires installAsync/);
});

test('the core-js installer rejects unsupported custom realms', async () => {
  const core = await import('crossjs/es/core-js');
  await assert.rejects(() => core.install({}), /current globalThis realm/);
});

test('the web compatibility entry delegates to the ES core-js bundle', async () => {
  const web = await import('crossjs/web/core-js');
  assert.equal(web.version, '3.51.0');
  assert.equal(typeof web.install, 'function');
  assert.equal(web.default.version, '3.51.0');
});

test('install() patches the current realm from both module systems', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  for (const d of ['es', 'web']) {
    await (await import(`crossjs/${d}/core-js`)).install();
    assert.equal(require(`crossjs/${d}/core-js`).install(), globalThis);
  }
  assert.ok(globalThis['__core-js_shared__']);
  const cjs = cjsRequire('../../index.cjs');
  const cjsResult = await cjs.installAsync({ features: ['es.core-js'] });
  assert.deepEqual(cjsResult.installed, ['es.core-js']);
  assert.equal(cjsResult.global, globalThis);
});

test('the CommonJS root registers the same explicit core-js feature', () => {
  const api = cjsRequire('../../index.cjs');
  assert.equal(api.polyfills['es.core-js'].version, '3.51.0');
  assert.equal(api.coreJS.version, '3.51.0');
  assert.throws(() => api.coreJS.install({}), /current globalThis realm/);
  assert.equal(typeof api.installAsync, 'function');
  assert.throws(() => api.install({ features: ['es.core-js'] }), /requires installAsync/);
});

test('the root async installer awaits the core-js feature', async () => {
  const api = await import('../../index.mjs');
  const result = await api.installAsync({ features: ['es.core-js'] });
  assert.deepEqual(result.installed, ['es.core-js']);
  assert.equal(result.global, globalThis);
  assert.ok(globalThis['__core-js_shared__']);
});
