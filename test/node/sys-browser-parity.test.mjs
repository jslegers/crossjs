import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../../src/node/sys-browser.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../../src/node/sys-browser.cjs');
const names = ['inspect', 'format', 'debug', 'error', 'puts', 'print', 'log', 'inherits'];

test('browser sys facade exposes the same enumerable unavailable operations in CJS and ESM', () => {
  assert.deepEqual(Object.keys(cjs).sort(), names.slice().sort());
  assert.deepEqual(Object.keys(esm).filter(name => name !== 'default').sort(), names.slice().sort());
  assert.equal(cjs.then, undefined);
  for (const name of names) {
    assert.equal(typeof cjs[name], 'function');
    assert.equal(typeof esm[name], 'function');
    assert.throws(() => cjs[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    assert.throws(() => esm[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
});
