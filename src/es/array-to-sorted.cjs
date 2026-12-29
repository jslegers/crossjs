'use strict';
/**
 * Array.prototype.toSorted.
 * @module es.array-to-sorted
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
  toSorted(compareFn) {
    if (compareFn !== undefined && typeof compareFn !== 'function') throw new TypeError('compareFn must be a function or undefined');
    var o = toObject(this, 'Array.prototype.toSorted');
    var len = toLength(o.length);
    var out = new Array(len);
    for (var i = 0; i < len; i++) out[i] = o[i];
    return out.sort(compareFn);
  }
}.toSorted;
function toSorted(receiver, compareFn) { return method.call(receiver, compareFn); }
function detect(g) { return typeof g.Array.prototype.toSorted === 'function'; }
function install(g) {
  g = g || globalThis;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'toSorted', { value: method, configurable: true, writable: true });
  return g.Array.prototype.toSorted;
}
module.exports = { toSorted: toSorted, detect: detect, install: install };
