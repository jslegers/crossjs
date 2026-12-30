import test from 'node:test';
import assert from 'node:assert/strict';
import cryptoUtil from '../../src/util/crypto.mjs';
import cryptoCjs from '../../src/util/crypto.cjs';
import runtimeCrypto from '../../src/util/runtime/crypto.mjs';
import { createWebCryptoAdapter, ensureWebCrypto, getCrypto, webCryptoSupport } from '../../src/web/webcrypto.js';

test('shared crypto provider resolution and capability reporting', () => {
  const provider = {
    getRandomValues(bytes) { bytes.fill(0x2a); return bytes; },
    subtle: { digest() {}, sign() {}, verify() {} }
  };
  assert.equal(cryptoUtil.getCryptoProvider(provider), provider);
  assert.equal(cryptoUtil.resolveCryptoProvider({ crypto: provider }), provider);
  assert.deepEqual([...cryptoUtil.secureRandomBytes(4, provider)], [42, 42, 42, 42]);
  const capabilities = cryptoUtil.getCryptoCapabilities(provider);
  assert.equal(capabilities.available, true);
  assert.equal(capabilities.random, true);
  assert.equal(capabilities.subtle, true);
  assert.equal(capabilities.digest, true);
  assert.equal(capabilities.encrypt, false);
  assert.throws(() => cryptoUtil.secureRandomBytes(-1, provider), RangeError);
  assert.throws(() => cryptoUtil.getCryptoProvider({}), /provider is unavailable/);
  assert.throws(() => cryptoUtil.createCryptoAdapter(provider).getRandomValues(new DataView(new ArrayBuffer(4))), TypeError);
  assert.equal(cryptoUtil.createCrypto(provider).subtle, provider.subtle);
  assert.equal(typeof cryptoCjs.createCrypto, 'function');
  assert.equal(typeof runtimeCrypto.createCrypto, 'function');
});

test('secureRandomBytes chunks requests above the Web Crypto quota', () => {
  const calls = [];
  const provider = { getRandomValues(bytes) { calls.push(bytes.byteLength); bytes.fill(7); return bytes; } };
  const bytes = cryptoUtil.secureRandomBytes(70000, provider);
  assert.equal(bytes.length, 70000);
  assert.deepEqual(calls, [65536, 4464]);
});

test('WebCrypto facade delegates to native or explicitly injected providers', async () => {
  const provider = {
    getRandomValues(bytes) { bytes.fill(0); return bytes; },
    subtle: { digest() {} }
  };
  const target = { crypto: provider };
  assert.equal(getCrypto(target), provider);
  assert.throws(() => getCrypto({}), /Secure Web Crypto provider is unavailable/);
  assert.equal(webCryptoSupport(target).random, true);
  assert.equal(webCryptoSupport(target).subtle, true);
  assert.equal(webCryptoSupport({}).crypto, false);
  const adapter = createWebCryptoAdapter(target);
  assert.equal(adapter.isSupported, true);
  assert.equal(adapter.getRandomValues(new Uint8Array(2)).length, 2);
  assert.match(adapter.randomUUID(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal((await ensureWebCrypto(target)).source, 'native');
  assert.equal((await ensureWebCrypto({}, provider)).source, 'injected');
  const nodeFallback = await ensureWebCrypto({});
  assert.equal(nodeFallback.source, 'node:crypto.webcrypto');
  assert.equal(typeof nodeFallback.crypto.subtle.digest, 'function');
});
