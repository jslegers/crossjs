'use strict';
/**
 * Array.prototype.with.
 * @module es.array-with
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
  with(index, value) {
    var o = toObject(this, 'Array.prototype.with');
    var len = toLength(o.length);
    var relative = Math.trunc(+index) || 0;
    var actual = relative < 0 ? len + relative : relative;
    if (actual < 0 || actual >= len) throw new RangeError('Invalid index');
    var out = new Array(len);
    for (var k = 0; k < len; k++) out[k] = k === actual ? value : o[k];
    return out;
  }
}.with;
function withIndex(receiver, index, value) { return method.call(receiver, index, value); }
function detect(g) { return typeof g.Array.prototype.with === 'function'; }
function install(g) {
  g = g || globalThis;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'with', { value: method, configurable: true, writable: true });
  return g.Array.prototype.with;
}
module.exports = { withIndex: withIndex, detect: detect, install: install };
