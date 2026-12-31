import test from 'node:test';
import assert from 'node:assert/strict';
import { throttle } from '../../src/util/timing.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const cjsThrottle = require('../../src/util/timing.cjs').throttle;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

test('throttle invokes leading immediately and coalesces trailing calls', async () => {
  const calls = [];
  const fn = throttle(value => { calls.push(value); return value * 2; }, 10);
  assert.equal(fn(1), 2);
  fn(2);
  fn(3);
  assert.deepEqual(calls, [1]);
  assert.equal(fn.pending(), true);
  await wait(25);
  assert.deepEqual(calls, [1, 3]);
  assert.equal(fn.pending(), false);
});

test('throttle supports disabling the leading edge', async () => {
  const calls = [];
  const fn = throttle(value => calls.push(value), 5, { leading: false });
  fn('first');
  fn('latest');
  assert.deepEqual(calls, []);
  await wait(15);
  assert.deepEqual(calls, ['latest']);
});

test('throttle supports disabling the trailing edge', async () => {
  const calls = [];
  const fn = throttle(value => calls.push(value), 5, { trailing: false });
  fn('first');
  fn('ignored');
  await wait(15);
  assert.deepEqual(calls, ['first']);
  assert.equal(fn.pending(), false);
});

test('throttle flush executes pending work and returns its result', () => {
  const calls = [];
  const fn = throttle(value => { calls.push(value); return value + 1; }, 100);
  assert.equal(fn(1), 2);
  fn(4);
  assert.equal(fn.pending(), true);
  assert.equal(fn.flush(), 5);
  assert.deepEqual(calls, [1, 4]);
  assert.equal(fn.pending(), false);
});

test('throttle cancel drops pending work and validates options', async () => {
  const calls = [];
  const fn = throttle(value => calls.push(value), 5);
  fn(1);
  fn(2);
  fn.cancel();
  await wait(15);
  assert.deepEqual(calls, [1]);
  assert.equal(fn.pending(), false);
  assert.throws(() => throttle(() => {}, 1, null), /options must be an object/);
});

test('CommonJS throttle exposes the same flush and cancellation contract', () => {
  const calls = [];
  const fn = cjsThrottle(value => { calls.push(value); return value * 3; }, 100);
  assert.equal(fn(2), 6);
  fn(5);
  assert.equal(fn.flush(), 15);
  assert.deepEqual(calls, [2, 5]);
  fn.cancel();
});

test('throttle can disable both edges without invoking the callback', async () => {
  const calls = [];
  const fn = throttle(value => calls.push(value), 5, { leading: false, trailing: false });
  fn('ignored');
  await wait(15);
  assert.deepEqual(calls, []);
  assert.equal(fn.pending(), false);
  assert.equal(fn.flush(), undefined);
});
