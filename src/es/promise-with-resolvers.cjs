/**
 * Promise.withResolvers fallback.
 *
 * Installs the promise capability factory returning promise, resolve and reject.
 * @module es.promise.withResolvers
 * @publicApi
 */

'use strict';
var withResolvers = {
  withResolvers() {
    var resolve;
    var reject;
    var promise = new this(function (res, rej) { resolve = res; reject = rej; });
    return { promise: promise, resolve: resolve, reject: reject };
  }
}.withResolvers;
exports.detect = function (g) { return !!(g.Promise && g.Promise.withResolvers); };
exports.install = function (g) {
  if (!g.Promise || g.Promise.withResolvers) return;
  Object.defineProperty(g.Promise, 'withResolvers', { configurable: true, writable: true, value: withResolvers });
};
exports.withResolvers = withResolvers;
