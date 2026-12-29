import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const bundle = fs.readFileSync(new URL('../../modules/core-js/vendor/minified.js', import.meta.url), 'utf8');

test('importing crossjs/core-js leaves globals untouched', async () => {
  const before = Array.prototype.at;
  const coreJs = (await import('crossjs/core-js')).default;
  assert.equal(coreJs.version, '3.51.0');
  assert.equal(Array.prototype.at, before);
  assert.equal(globalThis['__core-js_shared__'], undefined);
});

test('the vendored bundle restores missing built-ins in a bare realm', () => {
  const realm = vm.createContext({});
  vm.runInContext('delete Array.prototype.at; delete Object.hasOwn; delete globalThis.Map; delete globalThis.Set; delete globalThis.Symbol; delete globalThis.Reflect; delete Promise.any;', realm);
  vm.runInContext(bundle, realm);
  const result = vm.runInContext(`JSON.stringify({
    at: [1, 2].at(-1),
    hasOwn: Object.hasOwn({ a: 1 }, 'a'),
    map: new Map([[1, 2]]).get(1),
    union: Array.from(new Set([1]).union(new Set([2]))),
    symbol: (function () { var o = {}; o[Symbol('x')] = 1; return Object.keys(o).length; })(),
    reflect: Reflect.has({ a: 1 }, 'a'),
    any: typeof Promise.any,
    url: new URL('/b', 'https://a.example/').href,
    clone: structuredClone(new Map([[1, 2]])).get(1)
  })`, realm);
  assert.deepEqual(JSON.parse(result), { at: 2, hasOwn: true, map: 2, union: [1, 2], symbol: 0, reflect: true, any: 'function', url: 'https://a.example/b', clone: 2 });
});

test('install() patches the current realm from both entry points', async () => {
  const esm = await import('crossjs/core-js');
  await esm.install();
  assert.ok(globalThis['__core-js_shared__']);
  const { createRequire } = await import('node:module');
  assert.equal(createRequire(import.meta.url)('crossjs/core-js').install(), globalThis);
});
