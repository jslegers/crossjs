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
 * Invoke immediately, then at most once per wait interval with the latest pending call.
 * @publicApi
 * @module util.timing
 * @function throttle
 */
function throttle(fn, wait = 0) {
  if (typeof fn !== 'function' || !Number.isFinite(wait) || wait < 0) throw new InvalidArgumentError('Expected a function and non-negative wait');
  let timer = null, pending = null;
  const tick = () => {
    if (!pending) { timer = null; return; }
    const [self, args] = pending; pending = null; fn.apply(self, args); timer = setTimeout(tick, wait);
  };
  function wrapped(...args) { if (timer !== null) { pending = [this, args]; return; } fn.apply(this, args); timer = setTimeout(tick, wait); }
  wrapped.cancel = () => { clearTimeout(timer); timer = null; pending = null; };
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
