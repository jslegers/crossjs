// GENERATED from src/polyfills/es/array-at.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.at fallback.
 *
 * Installs a negative-index-aware at(index) fallback for array-like receivers.
 * @module es.array.at
 * @publicApi
 */

var original;
var at = {
  at(index) {
    if (this === null || this === undefined) throw new TypeError('Array.prototype.at called on null or undefined');
    var O = Object(this);
    var len = Math.min(Math.max(Math.trunc(+O.length) || 0, 0), Number.MAX_SAFE_INTEGER);
    var k = Math.trunc(+index) || 0;
    if (k < 0) k += len;
    return k < 0 || k >= len ? undefined : O[k];
  }
}.at;
exports.detect = function (g) { return !!(g.Array && g.Array.prototype && g.Array.prototype.at); };
exports.install = function (g) {
  if (!g.Array || g.Array.prototype.at) return;
  original = g.Array.prototype.at;
  Object.defineProperty(g.Array.prototype, 'at', { configurable: true, writable: true, value: at });
};
exports.uninstall = function (g) {
  if (g.Array && g.Array.prototype.at === at) {
    if (original) g.Array.prototype.at = original;
    else delete g.Array.prototype.at;
  }
};
exports.at = at;
})(module, module.exports);

export default module.exports;
export const { detect, install, uninstall, at } = module.exports;
