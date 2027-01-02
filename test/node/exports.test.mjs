import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const pkg = require('../../package.json');
const url = p => new URL('../../' + p.slice(2), import.meta.url);
const versionGatedBuiltins = new Set(['./node/inspector/promises', './node/sqlite', './node/sea']);
function resolveTarget(value) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return null;
  for (const condition of ['default', 'node', 'import', 'require', 'browser']) {
    if (Object.hasOwn(value, condition)) {
      const target = resolveTarget(value[condition]);
      if (target) return target;
    }
  }
  return null;
}

function nativeBuiltinUnavailable(exportName) {
  if (!versionGatedBuiltins.has(exportName)) return false;
  try {
    require('node:' + exportName.slice('./node/'.length));
    return false;
  } catch (error) {
    if (error.code === 'ERR_UNKNOWN_BUILTIN_MODULE' || error.code === 'ERR_MODULE_NOT_FOUND') return true;
    throw error;
  }
}

// RC2 shipped four ESM entry points that threw on import; load every published one.
for (const [name, entry] of Object.entries(pkg.exports)) {
  // Export patterns are templates, not importable specifiers; test concrete subpaths separately.
  if (name.includes('*') || typeof entry === 'string') continue;
  const skip = nativeBuiltinUnavailable(name) ? 'Native builtin is not available in this Node version' : false;
  const importTarget = resolveTarget(entry.import);
  const requireTarget = resolveTarget(entry.require);
  if (importTarget) test(`import ${name}`, { skip }, async () => { assert.ok(await import(url(importTarget))); });
  if (requireTarget) test(`require ${name}`, { skip }, () => { assert.ok(require('../../' + requireTarget.slice(2))); });
}

test('CommonJS root reports the same package version as ESM', () => {
  const cjs = require('../../index.cjs');
  assert.equal(cjs.version, pkg.version);
  assert.equal(cjs.capabilities().version, pkg.version);
});

test('browser util declarations match browser root named exports', async () => {
  const declaration = readFileSync(new URL('../../types/util-browser.d.ts', import.meta.url), 'utf8');
  const match = declaration.match(/export\s*\{([\s\S]*?)\}\s*from\s*['"]\.\/util['"]/);
  assert.ok(match, 'browser utility declaration must re-export an explicit symbol list');
  const declared = match[1].split(',').map(name => name.trim()).filter(Boolean).sort();
  const browser = await import(url('./src/util/index-browser.mjs'));
  const runtime = Object.keys(browser).filter(name => name !== 'default').sort();
  assert.deepEqual(declared, runtime, 'browser utility declaration names must match browser runtime named exports');
  assert.equal(pkg.exports['./util'].browser.types, './types/util-browser.d.ts');
});

// Host provider extraction contracts: old paths remain identity-preserving facades.
test('Node async_hooks facade preserves native CommonJS and ESM identity', async () => {
  const nativeCjs = require('node:async_hooks');
  const facadeCjs = require('../../src/node/async_hooks.cjs');
  assert.equal(facadeCjs, nativeCjs);
  const nativeEsm = await import('node:async_hooks');
  const facadeEsm = await import('../../src/node/async_hooks.mjs');
  assert.equal(facadeEsm.default, nativeEsm.default);
  for (const name of Object.keys(nativeEsm)) assert.equal(facadeEsm[name], nativeEsm[name], `async_hooks export ${name}`);
  assert.equal(pkg.exports['./node/async_hooks'].browser.import, './src/node/async_hooks-browser.mjs');
  assert.equal(pkg.exports['./node/async_hooks'].browser.require, './src/node/async_hooks-browser.cjs');
  const browserFacade = await import('../../src/node/async_hooks-browser.mjs');
  assert.throws(() => browserFacade.createHook(() => {}), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' });
  assert.throws(() => new browserFacade.AsyncLocalStorage(), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' });
});

test('Node OS facade preserves native CommonJS and ESM identity', async () => {
  const nativeCjs = require('node:os');
  const facadeCjs = require('../../src/node/os.cjs');
  assert.equal(facadeCjs, nativeCjs);
  const nativeEsm = await import('node:os');
  const facadeEsm = await import('../../src/node/os.mjs');
  assert.equal(facadeEsm.default, nativeEsm.default);
  for (const name of Object.keys(nativeEsm)) assert.equal(facadeEsm[name], nativeEsm[name], `os export ${name}`);
  assert.equal(pkg.exports['./node/os'].browser.import, './src/node/os-browser.mjs');
  assert.equal(pkg.exports['./node/os'].browser.require, './src/node/os-browser.cjs');
  const browserFacade = await import('../../src/node/os-browser.mjs');
  assert.equal(browserFacade.default.platform(), 'browser');
  assert.equal(browserFacade.default.arch(), 'unknown');
});


test('Node path facade preserves native CommonJS and ESM identity', async () => {
  const nativeCjs = require('node:path');
  const facadeCjs = require('../../src/node/path.cjs');
  assert.equal(facadeCjs, nativeCjs);
  assert.equal(facadeCjs.posix, nativeCjs.posix);
  assert.equal(facadeCjs.win32, nativeCjs.win32);
  const nativeEsm = await import('node:path');
  const facadeEsm = await import('../../src/node/path.mjs');
  assert.equal(facadeEsm.default, nativeEsm.default);
  for (const name of Object.keys(nativeEsm)) assert.equal(facadeEsm[name], nativeEsm[name], `path export ${name}`);
  assert.equal(pkg.exports['./node/path'].browser.import, './src/node/path-browser.mjs');
  assert.equal(pkg.exports['./node/path'].browser.require, './src/node/path-browser.cjs');
  const browserFacade = await import('../../src/node/path-browser.mjs');
  assert.equal(browserFacade.default.sep, '/');
  assert.equal(browserFacade.default.delimiter, ':');
  assert.equal(browserFacade.default.posix, browserFacade.default);
  assert.equal(browserFacade.default.normalize('/a/../b'), '/b');
});


test('Node util/types facade preserves native CommonJS and ESM identity', async () => {
  const nativeCjs = require('node:util/types');
  const facadeCjs = require('../../src/node/util-types.cjs');
  assert.equal(facadeCjs, nativeCjs);
  const nativeEsm = await import('node:util/types');
  const facadeEsm = await import('../../src/node/util-types.mjs');
  assert.equal(facadeEsm.default, nativeEsm.default);
  for (const name of Object.keys(nativeEsm)) assert.equal(facadeEsm[name], nativeEsm[name], `util/types export ${name}`);
  assert.equal(pkg.exports['./node/util/types'].browser.import, './src/node/util-types-browser.mjs');
  assert.equal(pkg.exports['./node/util/types'].browser.require, './src/node/util-types-browser.cjs');
  const browserFacade = await import('../../src/node/util-types-browser.mjs');
  assert.throws(() => browserFacade.isDate(new Date()), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' });
});


test('Node test facade preserves native CommonJS and ESM identity', async () => {
  const nativeCjs = require('node:test');
  const facadeCjs = require('../../src/node/test.cjs');
  assert.equal(facadeCjs, nativeCjs);
  const nativeEsm = await import('node:test');
  const facadeEsm = await import('../../src/node/test.mjs');
  assert.equal(facadeEsm.default, nativeEsm.default);
  for (const name of Object.keys(nativeEsm)) assert.equal(facadeEsm[name], nativeEsm[name], `node:test export ${name}`);
  assert.equal(pkg.exports['./node/test'].browser.import, './src/node/test-browser.mjs');
  assert.equal(pkg.exports['./node/test'].browser.require, './src/node/test-browser.cjs');
  const browserFacade = await import('../../src/node/test-browser.mjs');
  assert.throws(() => browserFacade.default(), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' });
});
