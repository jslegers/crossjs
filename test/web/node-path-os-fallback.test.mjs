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

test('package browser condition selects the portable path and os adapters', () => {
  const esm = require('node:child_process').spawnSync(process.execPath, [
    '--conditions=browser', '--input-type=module', '-e',
    "import path from 'crossjs/node/path'; import os from 'crossjs/node/os'; if (path.win32 || path.normalize('/a/../b') !== '/b' || os.platform() !== 'browser') process.exit(2);"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  const cjs = require('node:child_process').spawnSync(process.execPath, [
    '--conditions=browser', '-e',
    "const path = require('crossjs/node/path'); const os = require('crossjs/node/os'); if (path.win32 || path.normalize('/a/../b') !== '/b' || os.platform() !== 'browser') process.exit(2);"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
});
