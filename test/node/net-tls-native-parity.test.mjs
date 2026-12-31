import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeNet from 'node:net';
import nativeTls from 'node:tls';
import netEsm, * as netNamespace from '../../src/node/net.mjs';
import tlsEsm, * as tlsNamespace from '../../src/node/tls.mjs';

const require = createRequire(import.meta.url);
const netCjs = require('../../src/node/net.cjs');
const tlsCjs = require('../../src/node/tls.cjs');
const netBrowser = require('../../src/node/net-browser.cjs');
const tlsBrowser = require('../../src/node/tls-browser.cjs');

test('Node net entry points preserve the complete native module', () => {
  assert.strictEqual(netCjs, nativeNet);
  assert.strictEqual(netEsm, nativeNet);
  for (const name of Object.keys(nativeNet)) {
    assert.strictEqual(netCjs[name], nativeNet[name], name);
    assert.strictEqual(netNamespace[name], nativeNet[name], name);
  }
  assert.strictEqual(netNamespace.default, nativeNet);
});

test('Node tls entry points preserve the complete native module', () => {
  assert.strictEqual(tlsCjs, nativeTls);
  assert.strictEqual(tlsEsm, nativeTls);
  for (const name of Object.keys(nativeTls)) {
    assert.strictEqual(tlsCjs[name], nativeTls[name], name);
    assert.strictEqual(tlsNamespace[name], nativeTls[name], name);
  }
  assert.strictEqual(tlsNamespace.default, nativeTls);
});

test('browser net and tls facades fail explicitly without opening sockets', async () => {
  const netFallback = await import('../../src/node/net-browser.mjs');
  const tlsFallback = await import('../../src/node/tls-browser.mjs');
  for (const key of Object.keys(nativeNet).filter(key => !key.startsWith('_'))) {
    assert.ok(key in netBrowser, `CommonJS net browser facade is missing ${key}`);
    assert.ok(key in netFallback.default, `ESM net browser facade is missing ${key}`);
  }
  for (const key of Object.keys(nativeTls).filter(key => !key.startsWith('_'))) {
    assert.ok(key in tlsBrowser, `CommonJS tls browser facade is missing ${key}`);
    assert.ok(key in tlsFallback.default, `ESM tls browser facade is missing ${key}`);
  }
  for (const api of [netBrowser, netFallback.default]) {
    for (const name of ['connect', 'createConnection', 'createServer', 'isIP', 'isIPv4', 'isIPv6']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    for (const name of ['Socket', 'Stream', 'Server', 'BlockList', 'SocketAddress', 'BoundSocket']) {
      assert.throws(() => new api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
  for (const api of [tlsBrowser, tlsFallback.default]) {
    for (const name of ['connect', 'createServer', 'createSecureContext', 'createSecurePair', 'checkServerIdentity', 'convertALPNProtocols', 'getCiphers', 'getCACertificates', 'setDefaultCACertificates']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    if (typeof nativeTls.getCertificateCompressionAlgorithms === 'function') {
      assert.throws(() => api.getCertificateCompressionAlgorithms(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    for (const name of ['TLSSocket', 'Server', 'SecureContext']) {
      assert.throws(() => new api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    assert.deepEqual([...api.rootCertificates], []);
  }
});

test('browser package conditions select explicit net and tls facades for CJS and ESM', () => {
  for (const subpath of ['net', 'tls']) {
    const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.connect({port:1});throw new Error('socket unexpectedly opened')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

    const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; try{api.connect({port:1});throw new Error('socket unexpectedly opened')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
  }
});
