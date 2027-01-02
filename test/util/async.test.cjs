'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const cjs = require('../../src/util/async.cjs');
const esmPromise = import('../../src/util/async.mjs');

async function implementations() {
  const esm = await esmPromise;
  return [
    { name: 'CommonJS', api: cjs },
    { name: 'ESM', api: esm.default }
  ];
}

test('util.async exposes the same six functions through CommonJS and ESM', async () => {
  const esm = await esmPromise;
  const names = ['promiseProps', 'sleep', 'retry', 'mapLimit', 'flowAsync', 'debounceAsync'];
  assert.deepEqual(Object.keys(cjs).sort(), names.slice().sort());
  assert.deepEqual(Object.keys(esm.default).sort(), names.slice().sort());
  assert.deepEqual(Object.keys(esm).filter(name => name !== 'default').sort(), names.slice().sort());
});

test('promiseProps resolves values in key order and propagates rejection', async t => {
  for (const { name, api } of await implementations()) {
    await t.test(name, async () => {
      const result = await api.promiseProps({
        first: Promise.resolve(1),
        second: 2,
        third: Promise.resolve(3)
      });
      assert.deepEqual(Object.keys(result), ['first', 'second', 'third']);
      assert.deepEqual(result, { first: 1, second: 2, third: 3 });
      assert.deepEqual(await api.promiseProps(null), {});
      const inherited = { inherited: Promise.resolve(99) };
      const ownOnly = Object.assign(Object.create(inherited), { own: Promise.resolve(4) });
      ownOnly[Symbol('ignored')] = Promise.resolve(5);
      assert.deepEqual(await api.promiseProps(ownOnly), { own: 4 });
      const failure = new Error('promiseProps rejection');
      await assert.rejects(api.promiseProps({ value: Promise.reject(failure) }), error => error === failure);
    });
  }
});

test('sleep validates delays and observes pre-aborted and in-flight AbortSignals', async t => {
  for (const { name, api } of await implementations()) {
    await t.test(name, async () => {
      await api.sleep(0);
      await assert.rejects(api.sleep(-1), RangeError);
      await assert.rejects(api.sleep(Number.POSITIVE_INFINITY), RangeError);
      await assert.rejects(api.sleep(Number.NaN), RangeError);

      const preAborted = new AbortController();
      const preAbortReason = new Error('already aborted');
      preAborted.abort(preAbortReason);
      await assert.rejects(api.sleep(10000, { signal: preAborted.signal }), error => error === preAbortReason);

      const controller = new AbortController();
      const reason = new Error('abort active sleep');
      const pending = api.sleep(10000, { signal: controller.signal });
      controller.abort(reason);
      await assert.rejects(pending, error => error === reason);
    });
  }
});

test('retry counts additional attempts, applies retryIf and propagates cancellation', async t => {
  for (const { name, api } of await implementations()) {
    await t.test(name, async () => {
      const attempts = [];
      const value = await api.retry(async attempt => {
        attempts.push(attempt);
        if (attempt < 2) throw new Error('transient');
        return 'ready';
      }, { retries: 2, delay: 0, factor: 2 });
      assert.equal(value, 'ready');
      assert.deepEqual(attempts, [0, 1, 2]);

      const terminal = new Error('do not retry');
      const rejectedAttempts = [];
      await assert.rejects(api.retry(async attempt => {
        rejectedAttempts.push(attempt);
        throw terminal;
      }, { retries: 5, delay: 0, retryIf: () => false }), error => error === terminal);
      assert.deepEqual(rejectedAttempts, [0]);

      await assert.rejects(api.retry(async () => 'never', { retries: -1 }), RangeError);
      await assert.rejects(api.retry(async () => 'never', { delay: Number.NaN }), RangeError);

      const preAborted = new AbortController();
      const abortReason = new Error('retry aborted');
      preAborted.abort(abortReason);
      let called = false;
      await assert.rejects(api.retry(async () => { called = true; }, { signal: preAborted.signal }), error => error === abortReason);
      assert.equal(called, false);

      const duringWait = new AbortController();
      const waitReason = new Error('retry wait aborted');
      const pending = api.retry(async () => { throw new Error('retry me'); }, {
        retries: 2,
        delay: 10000,
        signal: duringWait.signal
      });
      duringWait.abort(waitReason);
      await assert.rejects(pending, error => error === waitReason);

      const runningSignal = new AbortController();
      let finishRunning;
      const runningOperation = new Promise(resolve => { finishRunning = resolve; });
      const running = api.retry(() => runningOperation, { retries: 1, delay: 0, signal: runningSignal.signal });
      runningSignal.abort(new Error('abort during active operation'));
      finishRunning('operation completed');
      assert.equal(await running, 'operation completed');
    });
  }
});

test('mapLimit preserves input order, bounds concurrency and stops scheduling after failure', async t => {
  for (const { name, api } of await implementations()) {
    await t.test(name, async () => {
      let active = 0;
      let maximumActive = 0;
      const result = await api.mapLimit([1, 2, 3, 4], 2, async value => {
        active += 1;
        maximumActive = Math.max(maximumActive, active);
        await new Promise(resolve => setTimeout(resolve, 2));
        active -= 1;
        return value * 10;
      });
      assert.deepEqual(result, [10, 20, 30, 40]);
      assert.equal(maximumActive, 2);

      await assert.rejects(api.mapLimit([1, 2], 0, async value => value), RangeError);
      await assert.rejects(api.mapLimit([1, 2], 1.5, async value => value), RangeError);

      const failure = new Error('mapper failed');
      const called = [];
      await assert.rejects(api.mapLimit([0, 1, 2], 1, async value => {
        called.push(value);
        if (value === 0) throw failure;
        return value;
      }), error => error === failure);
      assert.deepEqual(called, [0]);

      const inFlightFailure = new Error('one worker failed while another was running');
      const started = [];
      let releaseInFlight;
      let finishInFlight;
      const inFlightGate = new Promise(resolve => { releaseInFlight = resolve; });
      const inFlightFinished = new Promise(resolve => { finishInFlight = resolve; });
      const inFlight = api.mapLimit([0, 1, 2], 2, async value => {
        started.push(value);
        if (value === 0) throw inFlightFailure;
        if (value === 1) {
          await inFlightGate;
          finishInFlight();
        }
        return value;
      });
      await assert.rejects(inFlight, error => error === inFlightFailure);
      assert.deepEqual(started, [0, 1]);
      releaseInFlight();
      await inFlightFinished;
      assert.deepEqual(started, [0, 1]);
    });
  }
});

test('flowAsync preserves this, forwards initial arguments and chains sync/async results', async t => {
  for (const { name, api } of await implementations()) {
    await t.test(name, async () => {
      const context = { factor: 3, offset: 2 };
      const pipeline = api.flowAsync(
        function (left, right) { return left + right + this.offset; },
        function (value) { return Promise.resolve(value * this.factor); },
        function (value) { return value + this.offset; }
      );
      assert.equal(await pipeline.call(context, 2, 4), 26);
      assert.equal(api.flowAsync()(42), 42);
      assert.equal(api.flowAsync(value => value + 1, value => value * 2)(3), 8);
    });
  }
});

test('debounceAsync batches callers with the last call context and arguments', async t => {
  for (const { name, api } of await implementations()) {
    await t.test(name, async () => {
      let calls = 0;
      const debounced = api.debounceAsync(function (value) {
        calls += 1;
        return Promise.resolve(this.prefix + value);
      });
      const first = debounced.call({ prefix: 'first:' }, 1);
      const second = debounced.call({ prefix: 'last:' }, 2);
      assert.deepEqual(await Promise.all([first, second]), ['last:2', 'last:2']);
      assert.equal(calls, 1);

      const failure = new Error('debounced failure');
      const rejecting = api.debounceAsync(() => { throw failure; });
      const rejectedA = rejecting('a');
      const rejectedB = rejecting('b');
      await assert.rejects(Promise.all([rejectedA, rejectedB]), error => error === failure);
    });
  }
});
