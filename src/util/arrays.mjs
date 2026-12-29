// GENERATED from src/util/arrays.cjs by scripts/generate-esm.cjs. Do not edit.
import ____collections from './collections.mjs';
const module = { exports: {} };
(function (module, exports) {
const { ArrayList } = ____collections;

/**
 * Array helpers adapted from the Arrays portion of javascript.util.
 * @publicApi
 * @class Arrays
 */
class Arrays {
  /**
   * Sort an array in place, optionally restricting the sort to [fromIndex, toIndex).
   * A comparator may be either a function or an object with compare(a, b).
   * @publicApi
   * @function Arrays.sort
   */
  static sort(array, fromIndex = 0, toIndex = array.length, comparator) {
    if (!Array.isArray(array)) throw new TypeError('Expected an array');
    if (typeof fromIndex === 'function' || (fromIndex && typeof fromIndex.compare === 'function')) {
      comparator = fromIndex; fromIndex = 0; toIndex = array.length;
    } else if (typeof toIndex === 'function' || (toIndex && typeof toIndex.compare === 'function')) {
      comparator = toIndex; toIndex = array.length;
    }
    if (!Number.isInteger(fromIndex) || !Number.isInteger(toIndex) || fromIndex < 0 || toIndex < fromIndex || toIndex > array.length) {
      throw new RangeError('Invalid array sort range');
    }
    const compare = typeof comparator === 'function' ? comparator
      : comparator && typeof comparator.compare === 'function' ? comparator.compare.bind(comparator)
      : undefined;
    const sorted = array.slice(fromIndex, toIndex).sort(compare);
    for (let i = 0; i < sorted.length; i++) array[fromIndex + i] = sorted[i];
    return array;
  }

  /**
   * Create an independent ArrayList from an array or iterable.
   * @publicApi
   * @function Arrays.asList
   */
  static asList(values) { return new ArrayList(values); }
}

module.exports = { Arrays };
})(module, module.exports);

export default module.exports;
export const { Arrays } = module.exports;
