// GENERATED from src/polyfills/es/array-to-spliced.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.toSpliced.
 * @module es.array-to-spliced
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
  toSpliced(start, skipCount) {
    var o = toObject(this, 'Array.prototype.toSpliced');
    var len = toLength(o.length);
    var relative = Math.trunc(+start) || 0;
    var from = relative < 0 ? Math.max(len + relative, 0) : Math.min(relative, len);
    var inserted = Math.max(arguments.length - 2, 0);
    var skip = 0;
    if (arguments.length === 1) skip = len - from;
    else if (arguments.length > 1) skip = Math.min(Math.max(Math.trunc(+skipCount) || 0, 0), len - from);
    var newLen = len + inserted - skip;
    if (newLen > Number.MAX_SAFE_INTEGER) throw new TypeError('Resulting array is too long');
    var out = new Array(newLen);
    var k = 0, i;
    for (; k < from; k++) out[k] = o[k];
    for (i = 0; i < inserted; i++) out[k++] = arguments[i + 2];
    for (i = from + skip; k < newLen; i++) out[k++] = o[i];
    return out;
  }
}.toSpliced;
function toSpliced(receiver) { return method.apply(receiver, Array.prototype.slice.call(arguments, 1)); }
function detect(g) { return typeof g.Array.prototype.toSpliced === 'function'; }
function install(g) {
  g = g || globalThis;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'toSpliced', { value: method, configurable: true, writable: true });
  return g.Array.prototype.toSpliced;
}
module.exports = { toSpliced: toSpliced, detect: detect, install: install };
})(module, module.exports);

export default module.exports;
export const { toSpliced, detect, install } = module.exports;
