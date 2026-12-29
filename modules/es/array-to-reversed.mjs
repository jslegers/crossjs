// GENERATED from src/polyfills/es/array-to-reversed.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.toReversed.
 * @module es.array-to-reversed
 * @publicApi
 */
function toLength(value) {
  var n = Math.trunc(+value) || 0;
  return n <= 0 ? 0 : Math.min(n, Number.MAX_SAFE_INTEGER);
}
function toObject(value, name) {
  if (value === null || value === undefined) throw new TypeError(name + ' called on null or undefined');
  return Object(value);
}
// Method shorthand gives the spec name, length and non-constructor behaviour.
var method = {
  toReversed() {
    var o = toObject(this, 'Array.prototype.toReversed');
    var len = toLength(o.length);
    var out = new Array(len);
    for (var i = 0; i < len; i++) out[i] = o[len - i - 1];
    return out;
  }
}.toReversed;
function toReversed(receiver) { return method.call(receiver); }
function detect(g) { return typeof g.Array.prototype.toReversed === 'function'; }
function install(g) {
  g = g || globalThis;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'toReversed', { value: method, configurable: true, writable: true });
  return g.Array.prototype.toReversed;
}
module.exports = { toReversed: toReversed, detect: detect, install: install };
})(module, module.exports);

export default module.exports;
export const { toReversed, detect, install } = module.exports;
