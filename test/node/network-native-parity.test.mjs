import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const modules = [
  {
    name: 'net',
    native: 'node:net',
    methods: ['connect', 'createConnection', 'createServer', 'isIP', 'isIPv4', 'isIPv6'],
    classes: ['Socket', 'Stream', 'Server', 'BlockList', 'SocketAddress', 'BoundSocket']
  },
  {
    name: 'tls',
    native: 'node:tls',
    methods: ['connect', 'createServer', 'createSecureContext', 'checkServerIdentity', 'convertALPNProtocols', 'getCiphers'],
    classes: ['TLSSocket', 'Server', 'SecureContext']
  },
  {
    name: 'http',
    native: 'node:http',
    methods: ['createServer', 'get', 'request', 'validateHeaderName', 'validateHeaderValue'],
    classes: ['Agent', 'ClientRequest', 'IncomingMessage', 'OutgoingMessage', 'Server', 'ServerResponse', 'WebSocket', 'CloseEvent', 'MessageEvent']
  },
  {
    name: 'https',
    native: 'node:https',
    methods: ['createServer', 'get', 'request'],
    classes: ['Agent', 'Server']
  }
];

function isUnavailable(error) {
  return error && error.code === 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM';
}

for (const item of modules) {
  test(`Node ${item.name} CommonJS and ESM entry points preserve native identity`, async () => {
    const native = require(item.native);
    const cjs = require(`../../src/node/${item.name}.cjs`);
    const esm = await import(`../../src/node/${item.name}.mjs`);

    assert.strictEqual(cjs, native);
    assert.strictEqual(esm.default, native);
    for (const key of Object.keys(native)) {
      assert.strictEqual(cjs[key], native[key], key);
      if (key in esm) assert.strictEqual(esm[key], native[key], key);
    }
  });

  test(`browser ${item.name} facade covers native exports and rejects Node-only operations`, async () => {
    const cjs = require(`../../src/node/${item.name}-browser.cjs`);
    const esm = await import(`../../src/node/${item.name}-browser.mjs`);
    const esmApi = esm.default;

    // Underscore-prefixed exports are private Node internals, not part of the public API contract.\n    for (const key of Object.keys(require(item.native)).filter(key => !key.startsWith('_'))) {
      assert.ok(key in cjs, `CommonJS browser facade is missing native export ${item.name}.${key}`);
      assert.ok(key in esmApi, `ESM browser facade is missing native export ${item.name}.${key}`);
    }

    for (const name of item.methods) {
      assert.throws(() => cjs[name](), error => isUnavailable(error), `${item.name}.${name} (CJS)`);
      assert.throws(() => esmApi[name](), error => isUnavailable(error), `${item.name}.${name} (ESM default)`);
      if (name in esm) {
        assert.throws(() => esm[name](), error => isUnavailable(error), `${item.name}.${name} (ESM named)`);
      }
    }

    for (const name of item.classes) {
      assert.throws(() => new cjs[name](), error => isUnavailable(error), `${item.name}.${name} (CJS)`);
      assert.throws(() => new esmApi[name](), error => isUnavailable(error), `${item.name}.${name} (ESM default)`);
      if (name in esm) {
        assert.throws(() => new esm[name](), error => isUnavailable(error), `${item.name}.${name} (ESM named)`);
      }
    }
  });
}

test('browser package conditions route networking subpaths to safe facades', () => {
  for (const item of modules) {
    const method = item.methods[0];
    const cjs = spawnSync(process.execPath, ['--conditions=browser', '-e',
      `const api=require('crossjs/node/${item.name}'); try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(cjs.status, 0, cjs.stderr || cjs.stdout);

    const esm = spawnSync(process.execPath, ['--conditions=browser', '--input-type=module', '-e',
      `import api from 'crossjs/node/${item.name}'; try{api.${method}();throw new Error('Node-only operation unexpectedly succeeded')}catch(e){if(e.code!=='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM')throw e}`
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.equal(esm.status, 0, esm.stderr || esm.stdout);
  }
});
