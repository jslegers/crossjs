import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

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

test('the web bundle provides web built-ins on its own', () => {
  const realm = vm.createContext({});
  vm.runInContext(read('web'), realm);
  const result = vm.runInContext("JSON.stringify([new URL('/b', 'https://a.example/').href, structuredClone(new Map([[1, 2]])).get(1), typeof queueMicrotask])", realm);
  assert.deepEqual(JSON.parse(result), ['https://a.example/b', 2, 'function']);
});

test('install() patches the current realm from both module systems', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  for (const d of ['es', 'web']) {
    await (await import(`crossjs/${d}/core-js`)).install();
    assert.equal(require(`crossjs/${d}/core-js`).install(), globalThis);
  }
  assert.ok(globalThis['__core-js_shared__']);
});
