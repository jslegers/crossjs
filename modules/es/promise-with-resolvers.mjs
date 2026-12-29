// GENERATED from src/polyfills/es/promise-with-resolvers.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Promise.withResolvers fallback.
 *
 * Installs the promise capability factory returning promise, resolve and reject.
 * @module es.promise.withResolvers
 * @publicApi
 */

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
})(module, module.exports);

export default module.exports;
export const { detect, install, withResolvers } = module.exports;
