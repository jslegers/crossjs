import test from 'node:test';
import assert from 'node:assert/strict';
import cryptoCompat from '../src/node/crypto.cjs';
import * as esm from '../src/node/crypto.mjs';

test('crypto adapter exposes secure random bytes and UUIDs', () => {
  const bytes = cryptoCompat.randomBytes(32);
  assert.equal(bytes.length, 32);
  assert.ok(bytes.some(value => value !== 0));
  assert.match(cryptoCompat.randomUUID(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
});
test('random fill mutates and returns the original view', () => {
  const bytes = new Uint8Array(24);
  assert.equal(cryptoCompat.randomFillSync(bytes), bytes);
  assert.ok(bytes.some(value => value !== 0));
});
test('timingSafeEqual compares equal-length byte views', () => {
  assert.equal(cryptoCompat.timingSafeEqual(new Uint8Array([1,2]), new Uint8Array([1,2])), true);
  assert.equal(cryptoCompat.timingSafeEqual(new Uint8Array([1,2]), new Uint8Array([1,3])), false);
  assert.throws(() => cryptoCompat.timingSafeEqual(new Uint8Array(1), new Uint8Array(2)), RangeError);
});
test('CommonJS and ESM expose equivalent core functions', () => {
  for (const name of ['randomBytes','randomFillSync','randomUUID','timingSafeEqual']) assert.equal(typeof esm[name], typeof cryptoCompat[name]);
});
test('getRandomValues preserves the caller typed-array view', () => {
  const view = new Uint16Array(8);
  assert.equal(cryptoCompat.getRandomValues(view), view);
});
test('invalid random byte sizes are rejected', () => {
  for (const size of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => cryptoCompat.randomBytes(size), RangeError);
});
