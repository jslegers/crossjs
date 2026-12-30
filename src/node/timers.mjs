// GENERATED from src/node/timers.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Native-first Node.js timer adapter with browser fallbacks.
 * Node uses node:timers and node:timers/promises unchanged. Browser fallbacks
 * provide abortable timer promises and async interval iteration, but cannot
 * keep a process alive or emulate ref/unref.
 * @module node.timers
 * @publicApi
 */
'use strict';
var root = typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : {};
var nativeTimers = null, nativePromises = null;
try { if (typeof process !== 'undefined' && process.versions && process.versions.node) { nativeTimers = require('node:timers'); nativePromises = require('node:timers/promises'); } } catch (_) {}
function abortError(signal) {
  var reason = signal && signal.reason;
  if (reason instanceof Error) return reason;
  var error = typeof DOMException === 'function' ? new DOMException(reason == null ? 'The operation was aborted' : String(reason), 'AbortError') : new Error(reason == null ? 'The operation was aborted' : String(reason));
  error.name = 'AbortError'; error.code = 'ABORT_ERR'; return error;
}
function createFallback(host) {
  host = host || root;
  var timeout = host.setTimeout.bind(host), clearTimeoutHost = host.clearTimeout.bind(host);
  var interval = host.setInterval.bind(host), clearIntervalHost = host.clearInterval.bind(host);
  function setImmediateCompat(fn) { if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function.'); var args = Array.prototype.slice.call(arguments, 1); return timeout(function () { fn.apply(undefined, args); }, 0); }
  function clearImmediateCompat(handle) { clearTimeoutHost(handle); }
  function setTimeoutCompat(fn, ms) { if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function.'); var args = Array.prototype.slice.call(arguments, 2); return timeout(function () { fn.apply(undefined, args); }, Math.max(0, Number(ms) || 0)); }
  function setIntervalCompat(fn, ms) { if (typeof fn !== 'function') throw new TypeError('The "callback" argument must be of type function.'); var args = Array.prototype.slice.call(arguments, 2); return interval(function () { fn.apply(undefined, args); }, Math.max(0, Number(ms) || 0)); }
  function delay(ms, value, options) {
    options = options || {};
    return new Promise(function (resolve, reject) {
      var signal = options.signal;
      if (signal && signal.aborted) { reject(abortError(signal)); return; }
      var settled = false;
      var handle = timeout(function () { settled = true; cleanup(); resolve(value); }, Math.max(0, Number(ms) || 0));
      function cleanup() { if (signal && signal.removeEventListener) signal.removeEventListener('abort', onAbort); }
      function onAbort() { if (settled) return; settled = true; clearTimeoutHost(handle); cleanup(); reject(abortError(signal)); }
      if (signal && signal.addEventListener) signal.addEventListener('abort', onAbort, { once: true });
    });
  }
  function immediate(value, options) { return delay(0, value, options); }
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
    scheduler: { wait: function (ms, options) { return delay(ms, undefined, options); }, yield: function () { return immediate(undefined); } }
  };
  return { setTimeout: setTimeoutCompat, clearTimeout: clearTimeoutHost, setInterval: setIntervalCompat, clearInterval: clearIntervalHost, setImmediate: setImmediateCompat, clearImmediate: clearImmediateCompat, promises: promises, delay: delay };
}
var exported = nativeTimers ? Object.assign({}, nativeTimers, { promises: nativePromises, delay: nativePromises.setTimeout }) : createFallback(root);
exported.createFallback = createFallback;
module.exports = exported;
})(module, module.exports);

export default module.exports;
export const { setTimeout, clearTimeout, setInterval, clearInterval, setImmediate, clearImmediate, promises, delay } = module.exports;
