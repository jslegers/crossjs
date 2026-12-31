import test from 'node:test';
import assert from 'node:assert/strict';
import { cached, clearResolverCache } from '../../src/web/resolver-cache.js';

test('resolver cache reuses values and clears by target', () => {
  const target = {};
  let calls = 0;
  assert.equal(cached(target, 'x', () => ++calls), 1);
  assert.equal(cached(target, 'x', () => ++calls), 1);
  assert.equal(calls, 1);
  clearResolverCache(target);
  assert.equal(cached(target, 'x', () => ++calls), 2);
});

test('resolver cache coalesces promises and retries rejected work', async () => {
  const target = {};
  let calls = 0;
  let resolve;
  const first = cached(target, 'async', () => { calls++; return new Promise(ok => { resolve = ok; }); });
  const second = cached(target, 'async', () => { calls++; return Promise.resolve('wrong'); });
  assert.equal(first, second);
  resolve('ready');
  assert.equal(await first, 'ready');
  assert.equal(cached(target, 'async', () => { calls++; return 'wrong'; }), 'ready');
  assert.equal(calls, 1);

  await assert.rejects(cached(target, 'reject', () => { calls++; return Promise.reject(new Error('failed')); }), /failed/);
  assert.equal(cached(target, 'reject', () => { calls++; return 'recovered'; }), 'recovered');
  assert.equal(calls, 3);
});

test('resolver cache evicts least-recently-used keys at its per-target bound', () => {
  const target = {};
  let calls = 0;
  cached(target, '0', () => ++calls);
  for (let i = 1; i <= 256; i++) cached(target, String(i), () => ++calls);
  assert.equal(cached(target, '0', () => ++calls), 258);
});
