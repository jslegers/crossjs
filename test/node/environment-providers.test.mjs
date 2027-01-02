import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';

import nativeAsyncHooks from 'node:async_hooks';
import * as asyncHooks from '../../src/node/async_hooks.mjs';
import nativeOs from 'node:os';
import * as os from '../../src/node/os.mjs';
import nativePath from 'node:path';
import * as path from '../../src/node/path.mjs';
import nativeTest from 'node:test';
import * as nodeTest from '../../src/node/test.mjs';
import nativeUtilTypes from 'node:util/types';
import * as utilTypes from '../../src/node/util-types.mjs';

import envAsyncHooksEsm from '../../src/env/node/async_hooks.mjs';
import envOsEsm from '../../src/env/node/os.mjs';
import envPathEsm from '../../src/env/node/path.mjs';
import envTestEsm from '../../src/env/node/test.mjs';
import envUtilTypesEsm from '../../src/env/node/util-types.mjs';

import * as browserAsyncHooks from '../../src/node/async_hooks-browser.mjs';
import * as browserOs from '../../src/node/os-browser.mjs';
import * as browserPath from '../../src/node/path-browser.mjs';
import * as browserTest from '../../src/node/test-browser.mjs';
import * as browserUtilTypes from '../../src/node/util-types-browser.mjs';

const require = createRequire(import.meta.url);
const cjsAsyncHooks = require('../../src/node/async_hooks.cjs');
const cjsOs = require('../../src/node/os.cjs');
const cjsPath = require('../../src/node/path.cjs');
const cjsTest = require('../../src/node/test.cjs');
const cjsUtilTypes = require('../../src/node/util-types.cjs');
const envAsyncHooks = require('../../src/env/node/async_hooks.cjs');
const envOs = require('../../src/env/node/os.cjs');
const envPath = require('../../src/env/node/path.cjs');
const envTest = require('../../src/env/node/test.cjs');
const envUtilTypes = require('../../src/env/node/util-types.cjs');

const unavailable = { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' };

test('Node environment providers and CJS/ESM facades preserve native module identity', () => {
  for (const [provider, providerEsm, cjs, esm, native] of [
    [envAsyncHooks, envAsyncHooksEsm, cjsAsyncHooks, asyncHooks.default, nativeAsyncHooks],
    [envOs, envOsEsm, cjsOs, os.default, nativeOs],
    [envPath, envPathEsm, cjsPath, path.default, nativePath],
    [envTest, envTestEsm, cjsTest, nodeTest.default, nativeTest],
    [envUtilTypes, envUtilTypesEsm, cjsUtilTypes, utilTypes.default, nativeUtilTypes]
  ]) {
    assert.strictEqual(provider, native);
    assert.strictEqual(providerEsm, native);
    assert.strictEqual(cjs, native);
    assert.strictEqual(esm, native);
  }
});

test('async_hooks provider preserves AsyncLocalStorage context and named ESM exports', () => {
  assert.strictEqual(asyncHooks.AsyncLocalStorage, nativeAsyncHooks.AsyncLocalStorage);
  const storage = new asyncHooks.AsyncLocalStorage();
  storage.run('crossjs-context', () => {
    assert.equal(storage.getStore(), 'crossjs-context');
  });
  assert.equal(typeof asyncHooks.executionAsyncId, 'function');
  assert.equal(typeof asyncHooks.createHook, 'function');
});

test('os provider exposes native host facts without browser sentinels', () => {
  assert.equal(os.platform(), process.platform);
  assert.equal(os.arch(), process.arch);
  assert.strictEqual(os.cpus, nativeOs.cpus);
  assert.strictEqual(os.networkInterfaces, nativeOs.networkInterfaces);
});

test('path provider preserves native POSIX and Windows namespaces', () => {
  assert.strictEqual(path.posix, nativePath.posix);
  assert.strictEqual(path.win32, nativePath.win32);
  assert.strictEqual(path.join, nativePath.join);
  assert.equal(path.win32.normalize('C:\\\\a\\\\..\\\\b'), nativePath.win32.normalize('C:\\\\a\\\\..\\\\b'));
});

test('util/types provider exposes native V8-backed predicates', () => {
  assert.strictEqual(utilTypes.isDate, nativeUtilTypes.isDate);
  assert.equal(utilTypes.isDate(new Date()), true);
  assert.equal(utilTypes.isPromise(Promise.resolve()), true);
  assert.equal(utilTypes.isTypedArray(new Uint8Array()), true);
});

test('browser async_hooks, test and util/types fallbacks fail explicitly', () => {
  assert.throws(() => new browserAsyncHooks.AsyncLocalStorage(), unavailable);
  assert.throws(() => browserAsyncHooks.executionAsyncId(), unavailable);
  assert.throws(() => browserTest.test(), unavailable);
  assert.throws(() => browserUtilTypes.isDate(new Date()), unavailable);
});

test('browser os fallback returns documented neutral metadata sentinels', () => {
  assert.equal(browserOs.platform(), 'browser');
  assert.equal(browserOs.arch(), 'unknown');
  assert.equal(browserOs.type(), 'Browser');
  assert.deepEqual(browserOs.cpus(), []);
  assert.deepEqual(browserOs.networkInterfaces(), {});
  assert.equal(browserOs.totalmem(), 0);
});

test('browser path fallback promises POSIX semantics only', () => {
  assert.strictEqual(browserPath.default, browserPath.posix);
  assert.equal(browserPath.sep, '/');
  assert.equal(browserPath.delimiter, ':');
  assert.equal('win32' in browserPath.default, false);
  assert.equal(browserPath.join('/a', 'b', '..', 'c'), '/a/c');
  assert.throws(() => browserPath.join('a', null), TypeError);
});

test('browser provider entrypoints never statically import Node builtins', () => {
  for (const file of [
    'async_hooks-browser.cjs', 'async_hooks-browser.mjs',
    'os-browser.cjs', 'os-browser.mjs',
    'path-browser.cjs', 'path-browser.mjs',
    'test-browser.cjs', 'test-browser.mjs',
    'util-types-browser.cjs', 'util-types-browser.mjs'
  ]) {
    const source = readFileSync(new URL('../../src/node/' + file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /(?:require\s*\(\s*|from\s*)['"]node:/, file + ' must not load a Node builtin');
  }
});

test('browser and worker fallback sources do not import Node built-ins', () => {
  const fallbacks = [
    'async_hooks-browser.cjs', 'async_hooks-browser.mjs',
    'os-browser.cjs', 'os-browser.mjs',
    'path-browser.cjs', 'path-browser.mjs',
    'test-browser.cjs', 'test-browser.mjs',
    'util-types-browser.cjs', 'util-types-browser.mjs'
  ];
  for (const file of fallbacks) {
    const source = readFileSync(new URL('../../src/node/' + file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /(?:require\\s*\\(\\s*['"]node:|from\\s+['"]node:|import\\s*\\(\\s*['"]node:)/);
  }
});

test('browser CommonJS fallbacks expose the same explicit capability boundary', () => {
  const cjsBrowserAsyncHooks = require('../../src/node/async_hooks-browser.cjs');
  const cjsBrowserOs = require('../../src/node/os-browser.cjs');
  const cjsBrowserPath = require('../../src/node/path-browser.cjs');
  const cjsBrowserTest = require('../../src/node/test-browser.cjs');
  const cjsBrowserUtilTypes = require('../../src/node/util-types-browser.cjs');

  assert.throws(() => new cjsBrowserAsyncHooks.AsyncLocalStorage(), unavailable);
  assert.equal(cjsBrowserOs.platform(), 'browser');
  assert.equal(cjsBrowserPath.sep, '/');
  assert.equal('win32' in cjsBrowserPath, false);
  assert.throws(() => cjsBrowserTest.test(), unavailable);
  assert.throws(() => cjsBrowserUtilTypes.isDate(new Date()), unavailable);
});
