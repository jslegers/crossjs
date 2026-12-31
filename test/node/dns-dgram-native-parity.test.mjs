import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeDns from 'node:dns';
import nativeDgram from 'node:dgram';
import dnsEsm, * as dnsNamespace from '../../src/node/dns.mjs';
import dgramEsm, * as dgramNamespace from '../../src/node/dgram.mjs';

const require = createRequire(import.meta.url);
const dnsCjs = require('../../src/node/dns.cjs');
const dgramCjs = require('../../src/node/dgram.cjs');
const dnsBrowser = require('../../src/node/dns-browser.cjs');
const dgramBrowser = require('../../src/node/dgram-browser.cjs');

test('Node dns entry points preserve the complete native module', () => {
  assert.strictEqual(dnsCjs, nativeDns);
  assert.strictEqual(dnsEsm, nativeDns);
  for (const name of Object.keys(nativeDns)) {
    assert.strictEqual(dnsCjs[name], nativeDns[name], name);
    assert.strictEqual(dnsNamespace[name], nativeDns[name], name);
  }
  assert.strictEqual(dnsNamespace.default, nativeDns);
});

test('Node dgram entry points preserve the complete native module', () => {
  assert.strictEqual(dgramCjs, nativeDgram);
  assert.strictEqual(dgramEsm, nativeDgram);
  for (const name of Object.keys(nativeDgram)) {
    assert.strictEqual(dgramCjs[name], nativeDgram[name], name);
    assert.strictEqual(dgramNamespace[name], nativeDgram[name], name);
  }
  assert.strictEqual(dgramNamespace.default, nativeDgram);
});

test('browser DNS and datagram facades fail explicitly without network access', async () => {
  const dnsFallback = await import('../../src/node/dns-browser.mjs');
  const dgramFallback = await import('../../src/node/dgram-browser.mjs');
  for (const api of [dnsBrowser, dnsFallback]) {
    for (const name of ['lookup', 'lookupService', 'resolve', 'resolve4', 'resolve6', 'reverse', 'setServers']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    assert.throws(() => api.promises.lookup(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    assert.throws(() => api.promises.resolve4(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    assert.throws(() => new api.Resolver(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
  for (const api of [dgramBrowser, dgramFallback]) {
    assert.throws(() => api.createSocket(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    assert.throws(() => new api.Socket(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    assert.throws(() => new api.SocketAddress(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
});

test('browser package conditions select explicit dns and dgram facades for CJS and ESM', () => {
  for (const [subpath, method] of [['dns', 'lookup'], ['dgram', 'createSocket']]) {
    const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.${method}();throw new Error('network operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

    const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; try{api.${method}();throw new Error('network operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
  }
});
