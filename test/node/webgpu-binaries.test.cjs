'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const { resolveDawnBinary, SUPPORTED_TARGETS } = require('../../binaries/webgpu/index.cjs');
const { loadDawn } = require('../../src/util/webgpu.cjs');

test('Dawn loader recognizes every target published by the pinned upstream release', () => {
  assert.deepEqual(Object.keys(SUPPORTED_TARGETS).sort(), [
    'darwin-universal', 'linux-arm64', 'linux-x64', 'win32-arm64', 'win32-x64'
  ]);
});

test('macOS resolves to the universal Dawn artifact', () => {
  assert.throws(
    () => resolveDawnBinary({ platform: 'darwin', arch: 'arm64', directory: '/missing' }),
    error => error.code === 'ERR_CROSSJS_WEBGPU_BINARY_MISSING' &&
      error.binaryPath === path.join('/missing', 'darwin-universal.dawn.node')
  );
});

test('unsupported platform and architecture fail explicitly', () => {
  assert.throws(
    () => resolveDawnBinary({ platform: 'linux', arch: 'ppc64', directory: '/missing' }),
    { code: 'ERR_CROSSJS_WEBGPU_UNSUPPORTED_PLATFORM' }
  );
});


test('upstream-supported ARM64 targets report missing artifacts until packaged', () => {
  for (const [platform, arch, filename] of [
    ['linux', 'arm64', 'linux-arm64.dawn.node'],
    ['win32', 'arm64', 'win32-arm64.dawn.node']
  ]) {
    assert.throws(
      () => resolveDawnBinary({ platform, arch, directory: '/missing' }),
      error => error.code === 'ERR_CROSSJS_WEBGPU_BINARY_MISSING' &&
        error.binaryPath === path.join('/missing', filename)
    );
  }
});

test('supported target with absent artifact reports a packaging error', () => {
  assert.throws(
    () => resolveDawnBinary({ platform: 'linux', arch: 'x64', directory: '/missing' }),
    { code: 'ERR_CROSSJS_WEBGPU_BINARY_MISSING' }
  );
});

test('Node Dawn loader imports only the local vendored wrapper', async () => {
  let requested;
  const loaded = await loadDawn(async specifier => {
    requested = specifier;
    return { create() {}, globals: { GPU: function GPU() {} } };
  });
  assert.equal(requested, '../../vendor/node_modules/webgpu/index.js');
  assert.equal(loaded.source, 'crossjs:vendor/webgpu');
  assert.equal(loaded.kind, 'dawn-node');
  assert.equal(typeof loaded.create, 'function');
});
