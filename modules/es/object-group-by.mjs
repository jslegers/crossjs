// GENERATED from src/polyfills/es/object-group-by.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Object.groupBy.
 * @module es.object-group-by
 * @publicApi
 */
// Built per realm, so results use that realm's intrinsics. `this` is ignored, as specified.
function create(ObjectCtor) {
  return {
    groupBy(items, callback) {
      if (items === null || items === undefined || typeof callback !== 'function') throw new TypeError('Object.groupBy requires an iterable and a callback');
      var out = ObjectCtor.create(null);
      var index = 0;
      for (var value of items) {
        // A computed key applies ToPropertyKey exactly once.
        var key = Reflect.ownKeys({ [callback(value, index++)]: 0 })[0];
        if (key in out) out[key].push(value);
        else out[key] = ObjectCtor.values({ v: value });
      }
      return out;
    }
  }.groupBy;
}
var groupBy = create(Object);
function detect(g) { return typeof g.Object.groupBy === 'function'; }
function install(g) {
  g = g || globalThis;
  if (!detect(g)) Object.defineProperty(g.Object, 'groupBy', { value: create(g.Object), configurable: true, writable: true });
  return g.Object.groupBy;
}
module.exports = { groupBy: groupBy, detect: detect, install: install };
})(module, module.exports);

export default module.exports;
export const { groupBy, detect, install } = module.exports;
