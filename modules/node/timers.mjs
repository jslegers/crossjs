// GENERATED from src/polyfills/node/timers.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Immediate and promise timer helpers.
 *
 * Exports setImmediate, clearImmediate and delay helpers where supported.
 * @module node.timers
 * @publicApi
 */

function setImmediateCompat(fn) {
  if (typeof fn !== 'function') throw new TypeError('callback must be a function');
  var args = Array.prototype.slice.call(arguments, 1);
  return setTimeout(function () { fn.apply(null, args); }, 0);
}
function clearImmediateCompat(handle) { clearTimeout(handle); }
function delay(ms, value) {
  return new Promise(function (resolve) { setTimeout(function () { resolve(value); }, Math.max(0, Number(ms) || 0)); });
}
module.exports = { setImmediate: setImmediateCompat, clearImmediate: clearImmediateCompat, delay: delay };
})(module, module.exports);

export default module.exports;
