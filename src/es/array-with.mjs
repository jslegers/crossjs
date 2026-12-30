// GENERATED from src/es/array-with.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.with.
 * @module es.array-with
 * @publicApi
 */
function toObject(value) {
  if (value === null || value === undefined) throw new TypeError('Array.prototype.with called on null or undefined');
  return Object(value);
}
function toNumber(value) {
  if (typeof value === 'bigint') throw new TypeError('Cannot convert a BigInt value to a number');
  return Number(value);
}
function toIntegerOrInfinity(value) {
  const number = toNumber(value);
  if (number !== number || number === 0) return 0;
  if (number === Infinity || number === -Infinity) return number;
  return number < 0 ? Math.ceil(number) : Math.floor(number);
}
function toLength(value) {
  const length = toIntegerOrInfinity(value);
  if (length <= 0) return 0;
  return Math.min(length, 9007199254740991);
}
function withIndex(receiver, index, value) {
  const object = toObject(receiver), length = toLength(object.length);
  let actualIndex = toIntegerOrInfinity(index);
  if (actualIndex < 0) actualIndex += length;
  if (actualIndex < 0 || actualIndex >= length) throw new RangeError('Invalid index');
  const result = new Array(length);
  for (let offset = 0; offset < length; offset++) result[offset] = offset === actualIndex ? value : object[offset];
  return result;
}
const method = { with(index, value) { return withIndex(this, index, value); } }.with;
function detect(g) { return !!(g && g.Array && g.Array.prototype && typeof g.Array.prototype.with === 'function'); }
function install(g) {
  g = g || globalThis;
  if (!g.Array || !g.Array.prototype) return;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'with', { configurable: true, writable: true, value: method });
  return g.Array.prototype.with;
}
module.exports = { withIndex, detect, install };
})(module, module.exports);

export default module.exports;
export const { withIndex, detect, install } = module.exports;
