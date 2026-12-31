import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import nativeUrl from 'node:url';
import nativeConsole from 'node:console';
import nativePunycode from 'node:punycode';
import nativeSys from 'node:sys';
import urlEsm, * as urlNamespace from '../../src/node/url.mjs';
import consoleEsm, * as consoleNamespace from '../../src/node/console.mjs';
import punycodeEsm, * as punycodeNamespace from '../../src/node/punycode.mjs';
import sysEsm, * as sysNamespace from '../../src/node/sys.mjs';

const require = createRequire(import.meta.url);
const modules = [
  ['url', nativeUrl, require('../../src/node/url.cjs'), urlEsm, urlNamespace],
  ['console', nativeConsole, require('../../src/node/console.cjs'), consoleEsm, consoleNamespace],
  ['punycode', nativePunycode, require('../../src/node/punycode.cjs'), punycodeEsm, punycodeNamespace],
  ['sys', nativeSys, require('../../src/node/sys.cjs'), sysEsm, sysNamespace]
];

for (const [name, native, cjs, esm, namespace] of modules) {
  test(`Node ${name} entry points preserve the native built-in surface`, () => {
    assert.strictEqual(cjs, native);
    assert.strictEqual(esm, native);
    for (const key of Object.keys(native)) {
      assert.strictEqual(cjs[key], native[key], key);
      if (key in namespace) assert.strictEqual(namespace[key], native[key], key);
    }
    assert.strictEqual(namespace.default, native);
  });
}

test('browser URL facade preserves standard URL constructors and rejects Node-only helpers', async () => {
  const cjs = require('../../src/node/url-browser.cjs');
  const esm = await import('../../src/node/url-browser.mjs');
  for (const api of [cjs, esm.default]) {
    assert.strictEqual(api.URL, URL);
    assert.strictEqual(api.URLSearchParams, URLSearchParams);
    assert.equal(new api.URL('https://example.test/a').hostname, 'example.test');
    assert.equal(new api.URLSearchParams('a=1').get('a'), '1');
    for (const name of ['parse','resolve','resolveObject','format','domainToASCII','domainToUnicode',
      'pathToFileURL','fileURLToPath','urlToHttpOptions']) {
      assert.throws(() => api[name](), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', name);
    }
  }
  assert.throws(() => new cjs.Url(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
});

test('browser console facade forwards host methods and rejects Node Console construction', async () => {
  const cjs = require('../../src/node/console-browser.cjs');
  const esm = await import('../../src/node/console-browser.mjs');
  for (const api of [cjs, esm.default]) {
    assert.equal(typeof api.log, 'function');
    assert.equal(typeof api.warn, 'function');
    assert.throws(() => new api.Console(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
    assert.throws(() => api.createTask(), error => error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM');
  }
});

test('browser deprecated built-in facades fail explicitly', async () => {
  const pairs = [
    [require('../../src/node/punycode-browser.cjs'), await import('../../src/node/punycode-browser.mjs'), 'toASCII'],
    [require('../../src/node/sys-browser.cjs'), await import('../../src/node/sys-browser.mjs'), 'inspect']
  ];
  for (const [cjs, esm, method] of pairs) {
    for (const api of [cjs, esm.default]) {
      assert.throws(() => api[method]('example.test'), error =>
        error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM', method);
    }
  }
});

test('browser package conditions select the browser-specific built-in facades', () => {
  for (const [subpath, expression] of [
    ['url', "try{api.fileURLToPath();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"],
    ['console', "try{new api.Console();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"],
    ['punycode', "try{api.toASCII('example.test');throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"],
    ['sys', "try{api.inspect('x');throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}"]
  ]) {
    const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); ${expression}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);
    const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; ${expression}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  }
});
