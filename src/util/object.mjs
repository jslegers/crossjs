// GENERATED from src/util/object.cjs by scripts/generate-esm.cjs. Do not edit.
import _____shared_object from '../shared/object.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone object utilities.
 * @publicApi
 * @module util.object
 */
const shared = _____shared_object;
const { get, has, set, pick, omit, mapValues, mapKeys, mapEntries, invert, isPlainObject, shallowClone } = shared;
/**
 * Create a unary accessor for a property path.
 * @publicApi
 * @module util.object
 * @function prop
 * @param {string|number|symbol|Array} path
 * @returns {Function}
 */
const prop = shared.prop;
/**
 * Check whether an object has all own properties in a shallow pattern.
 * Values are compared with Object.is.
 * @publicApi
 * @module util.object
 * @function matches
 * @param {unknown} value
 * @param {object} pattern
 * @returns {boolean}
 */
const matches = shared.matches;
module.exports = { get, has, set, pick, omit, mapValues, mapKeys, mapEntries, invert, isPlainObject, shallowClone, prop, matches };
})(module, module.exports);

export default module.exports;
export const { get, has, set, pick, omit, mapValues, mapKeys, mapEntries, invert, isPlainObject, shallowClone, prop, matches } = module.exports;
