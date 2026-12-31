import test from 'node:test';
import assert from 'node:assert/strict';
import nativePath from 'node:path';
import nativeOs from 'node:os';
import path, * as pathNamespace from '../../src/node/path.mjs';
import os, * as osNamespace from '../../src/node/os.mjs';

test('ESM path adapter preserves native default and named exports', () => {
  assert.strictEqual(path, nativePath);
  assert.strictEqual(pathNamespace.default, nativePath);
  assert.strictEqual(pathNamespace.win32, nativePath.win32);
  assert.strictEqual(pathNamespace.posix, nativePath.posix);
  assert.strictEqual(pathNamespace.join, nativePath.join);
});

test('ESM os adapter preserves native default and named exports', () => {
  assert.strictEqual(os, nativeOs);
  assert.strictEqual(osNamespace.default, nativeOs);
  assert.strictEqual(osNamespace.platform, nativeOs.platform);
  assert.strictEqual(osNamespace.cpus, nativeOs.cpus);
});
