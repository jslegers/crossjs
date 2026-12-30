import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeHttp2 from 'node:http2';
import http2Esm, * as http2Namespace from '../../src/node/http2.mjs';

const require = createRequire(import.meta.url);
const http2Cjs = require('../../src/node/http2.cjs');
const http2Browser = require('../../src/node/http2-browser.cjs');

test('Node http2 entry points preserve the complete native module', () => {
  assert.strictEqual(http2Cjs, nativeHttp2);
  assert.strictEqual(http2Esm, nativeHttp2);
  for (const name of Object.keys(nativeHttp2)) {
    assert.strictEqual(http2Cjs[name], nativeHttp2[name], name);
    assert.strictEqual(http2Namespace[name], nativeHttp2[name], name);
  }
  assert.strictEqual(http2Namespace.default, nativeHttp2);
});

test('browser http2 facade fails explicitly without opening sessions or servers', async () => {
  const fallback = await import('../../src/node/http2-browser.mjs');
  for (const api of [http2Browser, fallback]) {
    for (const name of ['connect', 'createServer', 'createSecureServer', 'getDefaultSettings',
      'getPackedSettings', 'getUnpackedSettings']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    for (const name of ['Http2ServerRequest', 'Http2ServerResponse', 'Http2Session',
      'ClientHttp2Session', 'ServerHttp2Session', 'Http2Stream', 'Http2Server']) {
      assert.throws(() => new api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
});

test('browser package conditions select explicit http2 facades for CJS and ESM', () => {
  const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
    "const api=require('crossjs/node/http2'); try{api.connect('https://localhost');throw new Error('HTTP/2 session unexpectedly opened')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

  const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
    "import api from 'crossjs/node/http2'; try{api.connect('https://localhost');throw new Error('HTTP/2 session unexpectedly opened')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
});
