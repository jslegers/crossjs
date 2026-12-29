// GENERATED from src/util/when.cjs by scripts/generate-esm.cjs. Do not edit.
import ____timing from './timing.mjs';
const module = { exports: {} };
(function (module, exports) {
const { deferred } = ____timing;

/**
 * Interoperate with values and promises using native Promise assimilation.
 * @publicApi
 * @module util.when
 * @function when
 * @param {unknown|PromiseLike<unknown>} value Value or thenable to observe.
 * @param {Function} [fulfilled] Fulfillment handler.
 * @param {Function} [rejected] Rejection handler.
 * @returns {Promise<unknown>} A native promise for the assimilated value or handler result.
 */
function when(value, fulfilled, rejected) {
  const promise = Promise.resolve(value);
  return typeof fulfilled === 'function' || typeof rejected === 'function'
    ? promise.then(fulfilled, rejected)
    : promise;
}

/**
 * Test whether a value has a callable then method.
 * @publicApi
 * @module util.when
 * @function isPromiseLike
 * @param {unknown} value Candidate value.
 * @returns {boolean} Whether the value is thenable.
 */
function isPromiseLike(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  try { return typeof value.then === 'function'; } catch { return false; }
}

/**
 * Resolve a value or thenable with the native Promise constructor.
 * @publicApi
 * @module util.when
 * @function resolve
 * @param {unknown|PromiseLike<unknown>} value Value to assimilate.
 * @returns {Promise<unknown>} A native promise.
 */
function resolve(value) { return Promise.resolve(value); }
/**
 * Create a rejected native promise.
 * @publicApi
 * @module util.when
 * @function reject
 * @param {unknown} reason Rejection reason.
 * @returns {Promise<never>} A rejected native promise.
 */
function reject(reason) { return Promise.reject(reason); }
/**
 * Resolve when every item in an iterable fulfills.
 * @publicApi
 * @module util.when
 * @function all
 * @param {Iterable<unknown>} values Input values or promises.
 * @returns {Promise<unknown[]>} Fulfilled values in input order.
 */
function all(values) { return Promise.all(Array.from(values)); }
/**
 * Resolve all supplied values as an ordered tuple-like array.
 * @publicApi
 * @module util.when
 * @function join
 * @param {...unknown} values Values or promises to join.
 * @returns {Promise<unknown[]>} Fulfilled values in argument order.
 */
function join(...values) { return Promise.all(values); }
/**
 * Map an iterable with an asynchronous mapper while preserving input order.
 * @publicApi
 * @module util.when
 * @function map
 * @param {Iterable<unknown>} values Input values or promises.
 * @param {Function} mapper Asynchronous or synchronous mapper.
 * @returns {Promise<unknown[]>} Mapped values in input order.
 */
function map(values, mapper) {
  if (typeof mapper !== 'function') return Promise.reject(new TypeError('mapper must be a function'));
  return Promise.all(Array.from(values, (value, index) => Promise.resolve(value).then(result => mapper(result, index))));
}
/**
 * Reduce an iterable sequentially; reducer results may be promises.
 * @publicApi
 * @module util.when
 * @function reduce
 * @param {Iterable<unknown>} values Input values or promises.
 * @param {Function} reducer Sequential reducer.
 * @param {unknown} initial Initial accumulator.
 * @returns {Promise<unknown>} Final accumulator.
 */
function reduce(values, reducer, initial) {
  if (typeof reducer !== 'function') return Promise.reject(new TypeError('reducer must be a function'));
  let index = 0;
  return Array.from(values).reduce((chain, value) => chain.then(acc => Promise.resolve(value).then(result => reducer(acc, result, index++))), Promise.resolve(initial));
}
/**
 * Resolve with the first fulfilled input, rejecting only if all inputs reject.
 * @publicApi
 * @module util.when
 * @function any
 * @param {Iterable<unknown>} values Input values or promises.
 * @returns {Promise<unknown>} First fulfilled value.
 */
function any(values) { return Promise.any(Array.from(values)); }
/**
 * Resolve with the first count fulfilled values, or reject when that count is impossible.
 * @publicApi
 * @module util.when
 * @function some
 * @param {Iterable<unknown>} values Input values or promises.
 * @param {number} [count=1] Number of fulfilled values required.
 * @returns {Promise<unknown[]>} First requested number of fulfilled values, in input order.
 */
function some(values, count = 1) {
  const items = Array.from(values);
  if (!Number.isInteger(count) || count < 0 || count > items.length) return Promise.reject(new RangeError('count must be an integer between zero and the input length'));
  if (count === 0) return Promise.resolve([]);
  return Promise.allSettled(items).then(results => {
    const fulfilled = results.filter(result => result.status === 'fulfilled').map(result => result.value);
    if (fulfilled.length >= count) return fulfilled.slice(0, count);
    throw new AggregateError(results.filter(result => result.status === 'rejected').map(result => result.reason), 'Not enough promises fulfilled');
  });
}
/**
 * Wait for every input to settle, returning native allSettled result records.
 * @publicApi
 * @module util.when
 * @function settle
 * @param {Iterable<unknown>} values Input values or promises.
 * @returns {Promise<PromiseSettledResult<unknown>[]>} Native allSettled result records.
 */
function settle(values) { return Promise.allSettled(Array.from(values)); }
/**
 * Create an externally controlled promise capability.
 * @publicApi
 * @module util.when
 * @function defer
 * @returns {object} Promise capability with promise, resolve, reject and settled.
 */
function defer() { return deferred(); }

Object.assign(when, { resolve, reject, all, join, map, reduce, any, some, settle, isPromiseLike, defer });
module.exports = { when, resolve, reject, all, join, map, reduce, any, some, settle, isPromiseLike, defer };
})(module, module.exports);

export default module.exports;
export const { when, resolve, reject, all, join, map, reduce, any, some, settle, isPromiseLike, defer } = module.exports;
