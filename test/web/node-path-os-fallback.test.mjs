import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import pathFallback, * as pathExports from '../../src/node/path-browser.mjs';
import osFallback, * as osExports from '../../src/node/os-browser.mjs';

const require = createRequire(import.meta.url);

test('portable path fallback exposes a clearly scoped POSIX API in ESM and CJS', () => {
  const cjs = require('../../src/node/path-browser.cjs');
  assert.strictEqual(pathFallback.posix, pathFallback);
  assert.strictEqual(pathExports.posix, pathFallback);
  assert.equal(pathFallback.win32, undefined);
  assert.strictEqual(cjs.posix, cjs);
  assert.equal(cjs.normalize('/a/./b/../c'), '/a/c');
  assert.equal(cjs.join('/a', 'b', '..', 'c'), '/a/c');
  assert.equal(cjs.resolve('a', '../b'), '/b');
  assert.equal(cjs.relative('/a/b', '/a/c/d'), '../c/d');
  assert.deepEqual(cjs.parse('/tmp/file.txt'), {
    root: '/', dir: '/tmp', base: 'file.txt', ext: '.txt', name: 'file'
  });
  assert.throws(() => cjs.join('a', null), TypeError);
});

test('portable OS fallback reports only constrained sentinel values', () => {
  const cjs = require('../../src/node/os-browser.cjs');
  assert.strictEqual(osExports.default, osFallback);
  assert.equal(osFallback.platform(), 'browser');
  assert.equal(osFallback.arch(), 'unknown');
  assert.equal(osFallback.hostname(), '');
  assert.deepEqual(osFallback.cpus(), []);
  assert.deepEqual(osFallback.networkInterfaces(), {});
  assert.equal(typeof osFallback.endianness(), 'string');
  assert.equal(cjs.platform(), 'browser');
  assert.equal(cjs.EOL, '\n');
});
