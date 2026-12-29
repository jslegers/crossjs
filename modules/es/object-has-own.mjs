// GENERATED from src/polyfills/es/object-has-own.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Object.hasOwn fallback.
 *
 * Installs Object.hasOwn when absent, using an own-property check.
 * @module es.object.hasOwn
 * @publicApi
 */

var hasOwn = {
  hasOwn(object, property) {
    if (object === null || object === undefined) throw new TypeError('Object.hasOwn called on null or undefined');
    return Object.prototype.hasOwnProperty.call(Object(object), property);
  }
}.hasOwn;
exports.detect = function (g) { return !!(g.Object && g.Object.hasOwn); };
exports.install = function (g) {
  if (!g.Object || g.Object.hasOwn) return;
  Object.defineProperty(g.Object, 'hasOwn', { configurable: true, writable: true, value: hasOwn });
};
exports.hasOwn = hasOwn;
})(module, module.exports);

export default module.exports;
export const { detect, install, hasOwn } = module.exports;
