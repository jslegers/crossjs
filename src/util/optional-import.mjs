// GENERATED from src/util/optional-import.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Lazy, cached loading of optional peer dependencies.
 * @module util.optional-import
 */
/**
 * Create a loader that imports once per importer and remembers success.
 * Failures are not cached, so they can be retried.
 * @publicApi
 * @function createOptionalLoader
 * @param {(module: object) => object} [onLoad] builds the cached success result
 * @returns {{load: (importer: () => Promise<object>) => Promise<object>, forget: (importer: () => Promise<object>) => void}}
 */
function createOptionalLoader(onLoad) {
  const cache = new WeakMap();
  const describe = onLoad || (module => ({ module }));
  return {
    load(importer) {
      if (!cache.has(importer)) {
        cache.set(importer, Promise.resolve().then(importer).then(describe, error => {
          cache.delete(importer);
          return { module: null, source: null, error: (error && error.message) || String(error) };
        }));
      }
      return cache.get(importer);
    },
    forget(importer) { cache.delete(importer); }
  };
}
exports.createOptionalLoader = createOptionalLoader;
})(module, module.exports);

export default module.exports;
export const { createOptionalLoader } = module.exports;
