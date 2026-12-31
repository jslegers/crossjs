import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import nativeFsPromises from 'node:fs/promises';
import nativeDnsPromises from 'node:dns/promises';
import nativeUtilTypes from 'node:util/types';
import fsPromisesEsm, * as fsPromisesNamespace from '../../src/node/fs-promises.mjs';
import dnsPromisesEsm, * as dnsPromisesNamespace from '../../src/node/dns-promises.mjs';
import utilTypesEsm, * as utilTypesNamespace from '../../src/node/util-types.mjs';

const require = createRequire(import.meta.url);
const modules = [
  {
    name: 'fs/promises',
    native: nativeFsPromises,
    cjs: require('../../src/node/fs-promises.cjs'),
    esm: fsPromisesEsm,
    namespace: fsPromisesNamespace,
    browserCjs: require('../../src/node/fs-promises-browser.cjs'),
    browserEsm: '../../src/node/fs-promises-browser.mjs',
    probe: 'readFile'
  },
  {
    name: 'dns/promises',
    native: nativeDnsPromises,
    cjs: require('../../src/node/dns-promises.cjs'),
    esm: dnsPromisesEsm,
    namespace: dnsPromisesNamespace,
    browserCjs: require('../../src/node/dns-promises-browser.cjs'),
    browserEsm: '../../src/node/dns-promises-browser.mjs',
    probe: 'lookup',
    classes: ['Resolver']
  },
  {
    name: 'util/types',
    native: nativeUtilTypes,
    cjs: require('../../src/node/util-types.cjs'),
    esm: utilTypesEsm,
    namespace: utilTypesNamespace,
    browserCjs: require('../../src/node/util-types-browser.cjs'),
    browserEsm: '../../src/node/util-types-browser.mjs',
    probe: 'isDate'
  }
];

function isUnavailable(error) {
  return error && error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM';
}

for (const item of modules) {
  test(`Node ${item.name} CommonJS and ESM entry points preserve native identity`, () => {
    assert.strictEqual(item.cjs, item.native);
    assert.strictEqual(item.esm, item.native);
    for (const key of Object.keys(item.native)) {
      assert.strictEqual(item.cjs[key], item.native[key], key);
      if (key in item.namespace) assert.strictEqual(item.namespace[key], item.native[key], key);
    }
    assert.strictEqual(item.namespace.default, item.native);
  });

  test(`browser ${item.name} facade covers native exports and rejects Node-only operations`, async () => {
    const browserEsm = await import(item.browserEsm);
    const browserEsmApi = browserEsm.default;
    for (const key of Object.keys(item.native)) {
      assert.ok(key in item.browserCjs, `CommonJS facade is missing ${item.name}.${key}`);
      assert.ok(key in browserEsmApi, `ESM facade is missing ${item.name}.${key}`);
    }

    for (const key of Object.keys(item.native)) {
      if (typeof item.native[key] !== 'function' || (item.classes || []).includes(key)) continue;
      assert.throws(() => item.browserCjs[key](), isUnavailable, `${item.name}.${key} (CJS)`);
      assert.throws(() => browserEsmApi[key](), isUnavailable, `${item.name}.${key} (ESM)`);
    }
    for (const name of item.classes || []) {
      assert.throws(() => new item.browserCjs[name](), isUnavailable, `${item.name}.${name} (CJS)`);
      assert.throws(() => new browserEsmApi[name](), isUnavailable, `${item.name}.${name} (ESM)`);
    }
    if (item.name === 'dns/promises') {
      for (const key of ['NODATA', 'FORMERR', 'SERVFAIL', 'NOTFOUND', 'NOTIMP', 'REFUSED']) {
        assert.equal(item.browserCjs[key], item.native[key], key);
        assert.equal(browserEsmApi[key], item.native[key], key);
      }
    }
  });
}

test('browser package conditions route fs/promises, dns/promises and util/types to safe facades', () => {
  for (const [subpath, method] of [
    ['fs/promises', 'readFile'],
    ['dns/promises', 'lookup'],
    ['util/types', 'isDate']
  ]) {
    const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${subpath}'); try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);

    const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${subpath}'; try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  }
});
