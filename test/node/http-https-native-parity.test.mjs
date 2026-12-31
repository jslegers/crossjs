import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeHttp from 'node:http';
import nativeHttps from 'node:https';
import httpEsm, * as httpNamespace from '../../src/node/http.mjs';
import httpsEsm, * as httpsNamespace from '../../src/node/https.mjs';

const require = createRequire(import.meta.url);
const httpCjs = require('../../src/node/http.cjs');
const httpsCjs = require('../../src/node/https.cjs');
const httpBrowser = require('../../src/node/http-browser.cjs');
const httpsBrowser = require('../../src/node/https-browser.cjs');

test('Node http entry points preserve the complete native module', () => {
  assert.strictEqual(httpCjs, nativeHttp);
  assert.strictEqual(httpEsm, nativeHttp);
  for (const name of Object.keys(nativeHttp)) {
    assert.strictEqual(httpCjs[name], nativeHttp[name], name);
    assert.strictEqual(httpNamespace[name], nativeHttp[name], name);
  }
  assert.strictEqual(httpNamespace.default, nativeHttp);
});

test('Node https entry points preserve the complete native module', () => {
  assert.strictEqual(httpsCjs, nativeHttps);
  assert.strictEqual(httpsEsm, nativeHttps);
  for (const name of Object.keys(nativeHttps)) {
    assert.strictEqual(httpsCjs[name], nativeHttps[name], name);
    assert.strictEqual(httpsNamespace[name], nativeHttps[name], name);
  }
  assert.strictEqual(httpsNamespace.default, nativeHttps);
});

test('browser http and https facades fail explicitly without opening connections', async () => {
  const httpFallback = await import('../../src/node/http-browser.mjs');
  const httpsFallback = await import('../../src/node/https-browser.mjs');
  for (const key of Object.keys(nativeHttp).filter(key => !key.startsWith('_'))) {
    assert.ok(key in httpBrowser, `CommonJS http browser facade is missing ${key}`);
    assert.ok(key in httpFallback.default, `ESM http browser facade is missing ${key}`);
  }
  for (const key of Object.keys(nativeHttps).filter(key => !key.startsWith('_'))) {
    assert.ok(key in httpsBrowser, `CommonJS https browser facade is missing ${key}`);
    assert.ok(key in httpsFallback.default, `ESM https browser facade is missing ${key}`);
  }
  for (const api of [httpBrowser, httpFallback.default]) {
    for (const name of ['createServer', 'get', 'request', 'validateHeaderName', 'validateHeaderValue']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    for (const name of ['Agent', 'ClientRequest', 'IncomingMessage', 'OutgoingMessage', 'Server', 'ServerResponse', 'WebSocket', 'CloseEvent', 'MessageEvent']) {
      assert.throws(() => new api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    if (typeof nativeHttp.setGlobalProxyFromEnv === 'function') {
      assert.throws(() => api.setGlobalProxyFromEnv(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
  for (const api of [httpsBrowser, httpsFallback.default]) {
    for (const name of ['createServer', 'get', 'request']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    for (const name of ['Agent', 'Server']) {
      assert.throws(() => new api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
});

test('browser package conditions select explicit http and https facades for CJS and ESM', () => {
  for (const subpath of ['http', 'https']) {
    const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.request({host:'localhost',port:1});throw new Error('request unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

    const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; try{api.request({host:'localhost',port:1});throw new Error('request unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
  }
});
