import test from 'node:test';
import assert from 'node:assert/strict';
import cryptoUtil from '../../src/util/crypto.mjs';
import cryptoCjs from '../../src/util/crypto.cjs';
import runtimeCrypto from '../../src/util/runtime/crypto.mjs';
import { createWebCryptoAdapter, getCrypto, webCryptoSupport } from '../../src/web/webcrypto.js';

test('util crypto shares native provider validation and secure byte generation', () => {
  const provider = { getRandomValues(bytes) { bytes.fill(0x2a); return bytes; }, subtle: {} };
  assert.equal(cryptoUtil.getCryptoProvider(provider), provider);
  assert.deepEqual([...cryptoUtil.secureRandomBytes(4, provider)], [42, 42, 42, 42]);
  assert.throws(() => cryptoUtil.secureRandomBytes(-1, provider), RangeError);
  assert.throws(() => cryptoUtil.getCryptoProvider({}), /provider is unavailable/);
  assert.throws(() => cryptoUtil.createCryptoAdapter(provider).getRandomValues(new DataView(new ArrayBuffer(4))), TypeError);
  assert.equal(cryptoUtil.createCrypto(provider).subtle, provider.subtle);
  assert.equal(cryptoCjs.createCrypto, cryptoUtil.createCrypto);
  assert.equal(runtimeCrypto.createCrypto, cryptoUtil.createCrypto);
});

test('WebCrypto facade delegates random operations to the shared util adapter', () => {
  const provider = { getRandomValues(bytes) { bytes.fill(0); return bytes; } };
  const target = { crypto: provider };
  assert.equal(getCrypto(target), provider);
  assert.throws(() => getCrypto({}), /WebCrypto unavailable/);
  assert.equal(webCryptoSupport(target).random, true);
  const adapter = createWebCryptoAdapter(target);
  assert.equal(adapter.isSupported, true);
  assert.equal(adapter.getRandomValues(new Uint8Array(2)).length, 2);
  assert.match(adapter.randomUUID(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
