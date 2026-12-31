import test from 'node:test';
import assert from 'node:assert/strict';
import * as nativeCrypto from 'node:crypto';
import cryptoCompat from '../src/node/crypto.cjs';
import * as esm from '../src/node/crypto.mjs';

test('Node crypto adapter preserves the complete native API', () => {
  assert.equal(cryptoCompat.createHash, nativeCrypto.createHash);
  assert.equal(cryptoCompat.randomBytes, nativeCrypto.randomBytes);
  assert.equal(cryptoCompat.webcrypto, nativeCrypto.webcrypto);
  assert.ok(Buffer.isBuffer(cryptoCompat.randomBytes(32)));
  assert.match(cryptoCompat.randomUUID(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(cryptoCompat.timingSafeEqual(Buffer.from([1, 2]), Buffer.from([1, 2])), true);
});

test('ESM crypto entry exports native Node crypto symbols unchanged', () => {
  assert.equal(esm.createHash, nativeCrypto.createHash);
  assert.equal(esm.randomBytes, nativeCrypto.randomBytes);
  assert.equal(esm.webcrypto, nativeCrypto.webcrypto);
});
