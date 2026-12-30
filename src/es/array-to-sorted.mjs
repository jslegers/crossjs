// GENERATED from src/es/array-to-sorted.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.toSorted.
 * @module es.array-to-sorted
 * @publicApi
 */
function toObject(value) {
  if (value === null || value === undefined) throw new TypeError('Array.prototype.toSorted called on null or undefined');
  return Object(value);
}
function toLength(value) {
  if (typeof value === 'bigint') throw new TypeError('Cannot convert a BigInt value to a number');
  const number = Number(value);
  if (number !== number || number <= 0) return 0;
  if (number === Infinity) return 9007199254740991;
  return Math.min(Math.floor(number), 9007199254740991);
}
function toSorted(receiver, compareFn) {
  if (compareFn !== undefined && typeof compareFn !== 'function') throw new TypeError('The comparison function must be either a function or undefined');
  const object = toObject(receiver), length = toLength(object.length), result = new Array(length);
  // Unlike Array.prototype.sort, toSorted reads holes as undefined and creates a dense result.
  for (let index = 0; index < length; index++) result[index] = object[index];
  return result.sort(compareFn);
}
const method = { toSorted(compareFn) { return toSorted(this, compareFn); } }.toSorted;
function detect(g) { return !!(g && g.Array && g.Array.prototype && typeof g.Array.prototype.toSorted === 'function'); }
function install(g) {
  g = g || globalThis;
  if (!g.Array || !g.Array.prototype) return;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'toSorted', { configurable: true, writable: true, value: method });
  return g.Array.prototype.toSorted;
}
module.exports = { toSorted, detect, install };
})(module, module.exports);

export default module.exports;
export const { toSorted, detect, install } = module.exports;
