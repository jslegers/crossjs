import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeCluster from 'node:cluster';
import nativeRepl from 'node:repl';
import nativeTty from 'node:tty';
import nativeZlib from 'node:zlib';
import clusterEsm, * as clusterNamespace from '../../src/node/cluster.mjs';
import replEsm, * as replNamespace from '../../src/node/repl.mjs';
import ttyEsm, * as ttyNamespace from '../../src/node/tty.mjs';
import zlibEsm, * as zlibNamespace from '../../src/node/zlib.mjs';

const require = createRequire(import.meta.url);
const modules = [
  ['cluster', nativeCluster, require('../../src/node/cluster.cjs'), clusterEsm, clusterNamespace],
  ['repl', nativeRepl, require('../../src/node/repl.cjs'), replEsm, replNamespace],
  ['tty', nativeTty, require('../../src/node/tty.cjs'), ttyEsm, ttyNamespace],
  ['zlib', nativeZlib, require('../../src/node/zlib.cjs'), zlibEsm, zlibNamespace]
];

for (const [name, native, cjs, esm, namespace] of modules) {
  test(`Node ${name} entry points preserve the complete native module`, () => {
    assert.strictEqual(cjs, native);
    assert.strictEqual(esm, native);
    for (const key of Object.keys(native)) {
      assert.strictEqual(cjs[key], native[key], key);
      assert.strictEqual(namespace[key], native[key], key);
    }
    assert.strictEqual(namespace.default, native);
  });
}

test('browser runtime facades fail explicitly without process or terminal side effects', async () => {
  const fallbacks = [
    [require('../../src/node/cluster-browser.cjs'), await import('../../src/node/cluster-browser.mjs'), 'fork', 'Worker'],
    [require('../../src/node/repl-browser.cjs'), await import('../../src/node/repl-browser.mjs'), 'start', 'REPLServer'],
    [require('../../src/node/tty-browser.cjs'), await import('../../src/node/tty-browser.mjs'), 'isatty', 'ReadStream']
  ];
  for (const [cjs, esm, method, ctor] of fallbacks) {
    for (const api of [cjs, esm]) {
      assert.throws(() => api[method](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
      assert.throws(() => new api[ctor](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
  }
  const zlibCjs = require('../../src/node/zlib-browser.cjs');
  const zlibEsm = await import('../../src/node/zlib-browser.mjs');
  for (const api of [zlibCjs, zlibEsm]) {
    for (const method of ['gzip', 'gunzip', 'createGzip', 'createBrotliCompress']) {
      assert.throws(() => api[method](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    }
    assert.throws(() => new api.Gzip(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
});

test('browser package conditions select explicit cluster, repl, tty and zlib facades', () => {
  for (const [subpath, method] of [['cluster', 'fork'], ['repl', 'start'], ['tty', 'isatty'], ['zlib', 'gzip']]) {
    const cjsResult = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjsResult.status, 0, cjsResult.stderr || cjsResult.stdout);

    const esmResult = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esmResult.status, 0, esmResult.stderr || esmResult.stdout);
  }
});
