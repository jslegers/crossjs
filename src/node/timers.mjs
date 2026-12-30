// GENERATED from src/node/timers.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Node-compatible timers with browser fallbacks.
 *
 * Exposes timeout, interval and immediate scheduling plus abortable Promise
 * helpers and async interval iteration. Uses the host's native scheduling
 * primitives. Browser handles cannot keep a process alive or expose ref/unref.
 * @module node.timers
 * @publicApi
 */
var root = typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : {};
var hostSetTimeout = root.setTimeout.bind(root);
var hostClearTimeout = root.clearTimeout.bind(root);
var hostSetInterval = root.setInterval.bind(root);
var hostClearInterval = root.clearInterval.bind(root);
var hostSetImmediate = typeof root.setImmediate === 'function' ? root.setImmediate.bind(root) : function (fn) { return hostSetTimeout(fn, 0); };
var hostClearImmediate = typeof root.clearImmediate === 'function' ? root.clearImmediate.bind(root) : hostClearTimeout;
function abortError(signal) {
  var reason = signal && signal.reason;
  if (reason instanceof Error) return reason;
  var error = typeof DOMException === 'function' ? new DOMException(reason == null ? 'The operation was aborted' : String(reason), 'AbortError') : new Error(reason == null ? 'The operation was aborted' : String(reason));
  error.name = 'AbortError'; error.code = 'ABORT_ERR'; return error;
}
function setTimeoutCompat(fn, ms) {
  if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function.');
  var args = Array.prototype.slice.call(arguments, 2);
  return hostSetTimeout(function () { fn.apply(undefined, args); }, Math.max(0, Number(ms) || 0));
}
function setIntervalCompat(fn, ms) {
  if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function.');
  var args = Array.prototype.slice.call(arguments, 2);
  return hostSetInterval(function () { fn.apply(undefined, args); }, Math.max(0, Number(ms) || 0));
}
function setImmediateCompat(fn) {
  if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function.');
  var args = Array.prototype.slice.call(arguments, 1);
  return hostSetImmediate(function () { fn.apply(undefined, args); });
}
function delay(ms, value, options) {
  options = options || {};
  return new Promise(function (resolve, reject) {
    var signal = options.signal;
    if (signal && signal.aborted) { reject(abortError(signal)); return; }
    var settled = false;
    var handle = hostSetTimeout(function () { settled = true; cleanup(); resolve(value); }, Math.max(0, Number(ms) || 0));
    if (options.ref === false && handle && typeof handle.unref === 'function') handle.unref();
    function cleanup() { if (signal && signal.removeEventListener) signal.removeEventListener('abort', onAbort); }
    function onAbort() { if (settled) return; settled = true; hostClearTimeout(handle); cleanup(); reject(abortError(signal)); }
    if (signal && signal.addEventListener) signal.addEventListener('abort', onAbort, { once: true });
  });
}
function immediate(value, options) {
  options = options || {};
  return new Promise(function (resolve, reject) {
    var signal = options.signal;
    if (signal && signal.aborted) { reject(abortError(signal)); return; }
    var settled = false;
    var handle = hostSetImmediate(function () { settled = true; cleanup(); resolve(value); });
    if (options.ref === false && handle && typeof handle.unref === 'function') handle.unref();
    function cleanup() { if (signal && signal.removeEventListener) signal.removeEventListener('abort', onAbort); }
    function onAbort() { if (settled) return; settled = true; hostClearImmediate(handle); cleanup(); reject(abortError(signal)); }
    if (signal && signal.addEventListener) signal.addEventListener('abort', onAbort, { once: true });
  });
}
function intervalIterator(ms, value, options) {
  options = options || {}; var signal = options.signal, stopped = false;
  return {
    next: function () {
      if (stopped) return Promise.resolve({ done: true, value: undefined });
      if (signal && signal.aborted) { stopped = true; return Promise.reject(abortError(signal)); }
      return delay(ms, value, options).then(function (v) { return { done: false, value: v }; }, function (error) { stopped = true; throw error; });
    },
    return: function () { stopped = true; return Promise.resolve({ done: true, value: undefined }); },
    throw: function (error) { stopped = true; return Promise.reject(error); },
    [Symbol.asyncIterator]: function () { return this; }
  };
}
var promises = {
  setTimeout: delay,
  setImmediate: immediate,
  setInterval: intervalIterator,
  scheduler: {
    wait: function (ms, options) { return delay(ms, undefined, options); },
    yield: function () { return immediate(undefined); }
  }
};
module.exports = {
  setTimeout: setTimeoutCompat, clearTimeout: hostClearTimeout,
  setInterval: setIntervalCompat, clearInterval: hostClearInterval,
  setImmediate: setImmediateCompat, clearImmediate: hostClearImmediate,
  promises: promises, delay: delay
};
})(module, module.exports);

export default module.exports;
export const { setTimeout, clearTimeout, setInterval, clearInterval, setImmediate, clearImmediate, promises, delay } = module.exports;
