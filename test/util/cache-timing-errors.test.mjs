import test from 'node:test';
import assert from 'node:assert/strict';
import { LRUCache } from '../../src/util/cache.mjs';
import * as E from '../../src/util/errors.mjs';
import * as T from '../../src/util/timing.mjs';
import * as A from '../../src/util/array.mjs';
import * as F from '../../src/util/function.mjs';
import * as O from '../../src/util/object.mjs';
import * as U from 'crossjs/util';

test('LRUCache bounds entries and exposes deterministic recency', () => {
  const evicted = [];
  const cache = new LRUCache(2, { onEvict: (key, value) => evicted.push([key, value]) });
  cache.set('a', 1).set('b', 2);
  assert.equal(cache.peek('a'), 1);
  assert.deepEqual([...cache.keys()], ['a', 'b']);
  assert.equal(cache.get('a'), 1);
  cache.set('c', 3);
  assert.deepEqual([...cache.keys()], ['a', 'c']);
  assert.deepEqual(evicted, [['b', 2]]);
  assert.equal(cache.delete('missing'), false);
  assert.equal(cache.size, 2);
  assert.throws(() => { cache.maxSize = 10; }, TypeError);
  cache.clear();
  assert.equal(cache.size, 0);
  assert.throws(() => new LRUCache(0), E.InvalidArgumentError);
});

test('typed errors preserve causes, codes and JSON diagnostics', () => {
  const cause = new Error('root');
  const error = new E.RequestError('request failed', { status: 503, url: '/items', cause });
  assert.equal(error.name, 'RequestError');
  assert.equal(error.code, 'ERR_REQUEST');
  assert.equal(error.cause, cause);
  assert.equal(error.status, 503);
  assert.equal(E.isCrossJSError(error), true);
  assert.deepEqual(error.toJSON(), { name: 'RequestError', code: 'ERR_REQUEST', message: 'request failed' });
  assert.throws(() => E.ensure(false, 'bad input'), E.InvalidArgumentError);
  assert.throws(() => E.ensure(false, 'missing', E.NotFoundError), E.NotFoundError);
  assert.equal(E.ensure(true, 'ok'), undefined);
});

test('deferred settles once and reports state', async () => {
  const d = T.deferred();
  assert.equal(d.settled, false);
  d.resolve(42);
  d.reject(new Error('ignored'));
  assert.equal(await d.promise, 42);
  assert.equal(d.settled, true);
});

test('debounce and throttle support cancellation and latest-call semantics', async () => {
  const calls = [];
  const debounced = T.debounce(value => calls.push(value), 5);
  debounced(1); debounced(2);
  assert.equal(debounced.pending(), true);
  await new Promise(resolve => setTimeout(resolve, 12));
  assert.deepEqual(calls, [2]);
  debounced(3); debounced.cancel();
  assert.equal(debounced.pending(), false);
  await new Promise(resolve => setTimeout(resolve, 8));
  assert.deepEqual(calls, [2]);

  const throttled = T.throttle(value => calls.push(value), 5);
  throttled(4); throttled(5); throttled(6);
  assert.deepEqual(calls, [2, 4]);
  await new Promise(resolve => setTimeout(resolve, 12));
  assert.deepEqual(calls, [2, 4, 6]);
  throttled(7); throttled.cancel();
});

test('withTimeout resolves, times out and responds to AbortSignal', async () => {
  assert.equal(await T.withTimeout(Promise.resolve('ok'), 20), 'ok');
  await assert.rejects(T.withTimeout(new Promise(() => {}), 1), E.TimeoutError);
  const controller = new AbortController();
  const pending = T.withTimeout(new Promise(() => {}), 100, { signal: controller.signal });
  controller.abort('stop');
  await assert.rejects(pending, E.CancelError);
  await assert.rejects(T.withTimeout(1, -1), E.InvalidArgumentError);
});

test('Pareto-inspired array, object and function helpers compose', () => {
  assert.deepEqual(A.flatten([1, [2, [3]]]), [1, 2, 3]);
  assert.deepEqual(A.flatten([1, [2, [3]]], 1), [1, 2, [3]]);
  assert.deepEqual(A.flatMap([1, 2], x => [x, x]), [1, 1, 2, 2]);
  assert.deepEqual(A.tail([1, 2, 3]), [2, 3]);
  assert.deepEqual(A.sortBy([{ n: 2 }, { n: 1 }], 'n'), [{ n: 1 }, { n: 2 }]);
  assert.equal(O.prop('a.b')({ a: { b: 3 } }), 3);
  assert.equal(O.matches({ a: 1, b: 2 }, { a: 1 }), true);
  assert.equal(O.matches({ a: 1 }, { a: 2 }), false);
  const add = F.curry((a, b, c) => a + b + c);
  assert.equal(add(1)(2, 3), 6);
  assert.equal(add(1, 2)(3), 6);
  let count = 0;
  const memo = F.memoizeLRU(x => { count++; return x * 2; }, 1);
  assert.equal(memo(2), 4); assert.equal(memo(2), 4);
  assert.equal(count, 1);
  memo(3); memo(2);
  assert.equal(count, 3);
  assert.equal(typeof U.LRUCache, 'function');
  assert.equal(typeof U.flatten, 'function');
  assert.equal(typeof U.withTimeout, 'function');
});
