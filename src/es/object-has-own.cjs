/**
 * Object.hasOwn fallback.
 *
 * Installs Object.hasOwn when absent, using an own-property check.
 * @module es.object.hasOwn
 * @publicApi
 */

'use strict';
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
