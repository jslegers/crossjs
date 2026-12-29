// GENERATED from src/polyfills/es/promise-try.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Promise.try.
 * @module es.promise-try
 * @publicApi
 */
var method = {
  try(callback) {
    if (typeof this !== 'function') throw new TypeError('Promise.try requires a constructor');
    var args = Array.prototype.slice.call(arguments, 1);
    var value;
    try { value = Reflect.apply(callback, undefined, args); }
    catch (error) { return new this(function (resolve, reject) { reject(error); }); }
    // A promise already made by this constructor is returned as is, not wrapped.
    if (value instanceof Promise && value.constructor === this) return value;
    return new this(function (resolve) { resolve(value); });
  }
}.try;
// The helper also honours an explicit constructor passed as `this`.
function promiseTry() { return method.apply(typeof this === 'function' ? this : Promise, arguments); }
function detect(g) { return typeof g.Promise.try === 'function'; }
function install(g) {
  g = g || globalThis;
  if (!detect(g)) Object.defineProperty(g.Promise, 'try', { value: method, configurable: true, writable: true });
  return g.Promise.try;
}
module.exports = { promiseTry: promiseTry, detect: detect, install: install };
})(module, module.exports);

export default module.exports;
export const { promiseTry, detect, install } = module.exports;
