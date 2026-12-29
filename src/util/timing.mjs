// GENERATED from src/util/timing.cjs by scripts/generate-esm.cjs. Do not edit.
import ____errors from './errors.mjs';
const module = { exports: {} };
(function (module, exports) {
const { CancelError, TimeoutError, InvalidArgumentError } = ____errors;
/**
 * Create a promise together with externally controlled, idempotent settlement functions.
 * @publicApi
 * @module util.timing
 * @function deferred
 */
function deferred() {
  let resolve, reject, settled = false;
  const promise = new Promise((ok, fail) => {
    resolve = value => { if (!settled) { settled = true; ok(value); } };
    reject = reason => { if (!settled) { settled = true; fail(reason); } };
  });
  return { promise, resolve, reject, get settled() { return settled; } };
}
/**
 * Debounce calls until wait milliseconds have elapsed since the last call.
 * The latest call's receiver and arguments are used. cancel() clears pending work.
 * @publicApi
 * @module util.timing
 * @function debounce
 */
function debounce(fn, wait = 0) {
  if (typeof fn !== 'function' || !Number.isFinite(wait) || wait < 0) throw new InvalidArgumentError('Expected a function and non-negative wait');
  let timer;
  function wrapped(...args) { const self = this; clearTimeout(timer); timer = setTimeout(() => { timer = undefined; fn.apply(self, args); }, wait); }
  wrapped.cancel = () => { clearTimeout(timer); timer = undefined; };
  wrapped.pending = () => timer !== undefined;
  return wrapped;
}
/**
 * Throttle calls with configurable leading/trailing execution. The latest pending call is retained.
 * The returned function exposes cancel(), flush() and pending().
 * @publicApi
 * @module util.timing
 * @param {Function} fn Function to invoke.
 * @param {number} [wait=0] Minimum interval between invocations.
 * @param {{leading?:boolean,trailing?:boolean}} [options] Execution-edge options; both default to true.
 * @returns {Function} A throttled function with cancel, flush and pending methods.
 * @function throttle
 */
function throttle(fn, wait = 0, options = {}) {
  if (typeof fn !== 'function' || !Number.isFinite(wait) || wait < 0) throw new InvalidArgumentError('Expected a function and non-negative wait');
  if (options === null || typeof options !== 'object') throw new InvalidArgumentError('options must be an object');
  const leading = options.leading !== false;
  const trailing = options.trailing !== false;
  let timer = null, pending = null, lastResult;
  const invoke = (self, args) => { lastResult = fn.apply(self, args); return lastResult; };
  const tick = () => {
    timer = null;
    if (!trailing || pending === null) { pending = null; return; }
    const [self, args] = pending;
    pending = null;
    invoke(self, args);
    timer = setTimeout(tick, wait);
  };
  function wrapped(...args) {
    if (timer !== null) {
      if (trailing) pending = [this, args];
      return lastResult;
    }
    if (leading) invoke(this, args);
    else if (trailing) pending = [this, args];
    timer = setTimeout(tick, wait);
    return lastResult;
  }
  wrapped.cancel = () => { clearTimeout(timer); timer = null; pending = null; };
  wrapped.flush = () => {
    if (timer === null) return lastResult;
    clearTimeout(timer);
    timer = null;
    if (trailing && pending !== null) { const [self, args] = pending; pending = null; return invoke(self, args); }
    pending = null;
    return lastResult;
  };
  wrapped.pending = () => pending !== null;
  return wrapped;
}
/**
 * Reject after ms or when aborted. The underlying promise is not cancelled.
 * @publicApi
 * @module util.timing
 * @param {PromiseLike<unknown>|unknown} value
 * @param {number} ms
 * @param {{signal?:AbortSignal,message?:string}} [options]
 * @function withTimeout
 */
function withTimeout(value, ms, { signal, message } = {}) {
  if (!Number.isFinite(ms) || ms < 0) return Promise.reject(new InvalidArgumentError('ms must be a non-negative finite number'));
  const timeoutMessage = message === undefined ? 'timed out after ' + ms + ' ms' : message;
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, result) => { if (settled) return; settled = true; clearTimeout(timer); signal?.removeEventListener('abort', onAbort); fn(result); };
    const onAbort = () => finish(reject, new CancelError('operation cancelled', { cause: signal.reason }));
    const timer = setTimeout(() => finish(reject, new TimeoutError(timeoutMessage)), ms);
    if (signal?.aborted) { onAbort(); return; }
    signal?.addEventListener('abort', onAbort, { once: true });
    Promise.resolve(value).then(v => finish(resolve, v), e => finish(reject, e));
  });
}
module.exports = { deferred, debounce, throttle, withTimeout };
})(module, module.exports);

export default module.exports;
export const { deferred, debounce, throttle, withTimeout } = module.exports;
