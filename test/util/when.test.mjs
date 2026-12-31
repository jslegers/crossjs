import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { when, resolve, reject, all, join, map, reduce, any, some, settle, isPromiseLike, defer } from '../../src/util/when.mjs';
import * as Utility from '../../src/util/index.mjs';
import * as PackageWhen from 'crossjs/util/when';

const require = createRequire(import.meta.url);
const cjs = require('../../src/util/when.cjs');

test('when assimilates values and thenables and applies handlers', async () => {
  const thenable = { then(resolve) { resolve(4); } };
  assert.equal(await when(thenable), 4);
  assert.equal(await when(Promise.resolve(2), value => value * 3), 6);
  assert.equal(await when(Promise.reject(Error('expected')), undefined, error => error.message), 'expected');
  assert.equal(await resolve(5), 5);
  await assert.rejects(reject('failure'), reason => reason === 'failure');
  assert.equal(isPromiseLike(Promise.resolve()), true);
  assert.equal(isPromiseLike({ then: 1 }), false);
  assert.equal(isPromiseLike(null), false);
  assert.equal(isPromiseLike(Object.defineProperty({}, 'then', { get() { throw Error('getter'); } })), false);
});

test('when aggregation preserves order and supports async mapping and reduction', async () => {
  assert.deepEqual(await all([Promise.resolve(1), 2]), [1, 2]);
  assert.deepEqual(await join(Promise.resolve('a'), 'b'), ['a', 'b']);
  assert.deepEqual(await map([Promise.resolve(1), 2], async (value, index) => value + index), [1, 3]);
  assert.equal(await reduce([1, Promise.resolve(2), 3], async (sum, value) => sum + value, 0), 6);
  assert.equal(await any([Promise.reject('no'), Promise.resolve('yes')]), 'yes');
  assert.equal(await some([Promise.resolve(1), Promise.reject('no'), Promise.resolve(3)], 2).then(values => values.length), 2);
  assert.deepEqual(await some([1, 2], 0), []);
  await assert.rejects(some([Promise.reject('x')], 1), AggregateError);
  await assert.rejects(some([], 1), RangeError);
});

test('when settle and defer expose stable promise state', async () => {
  const results = await settle([Promise.resolve(1), Promise.reject('no')]);
  assert.deepEqual(results, [
    { status: 'fulfilled', value: 1 },
    { status: 'rejected', reason: 'no' }
  ]);
  const capability = defer();
  assert.equal(capability.settled, false);
  capability.resolve('ready');
  assert.equal(await capability.promise, 'ready');
  assert.equal(capability.settled, true);
});

test('when helpers are attached to the function and exported from the utility root', async () => {
  assert.equal(when.resolve, resolve);
  assert.equal(when.some, some);
  assert.equal(typeof Utility.when, 'function');
  assert.equal(await PackageWhen.when.resolve(8), 8);
  assert.equal(await Utility.when.join(1, 2).then(values => values[1]), 2);
  assert.equal(await cjs.when.resolve(7), 7);
  assert.equal(await cjs.some([Promise.resolve(3)], 1).then(values => values[0]), 3);
});
