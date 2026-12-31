// GENERATED from src/es/array-to-reversed.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.toReversed.
 * @module es.array-to-reversed
 * @publicApi
 */
function toObject(value) {
  if (value === null || value === undefined) throw new TypeError('Array.prototype.toReversed called on null or undefined');
  return Object(value);
}
function toLength(value) {
  if (typeof value === 'bigint') throw new TypeError('Cannot convert a BigInt value to a number');
  const number = Number(value);
  if (number !== number || number <= 0) return 0;
  if (number === Infinity) return 9007199254740991;
  return Math.min(Math.floor(number), 9007199254740991);
}
function toReversed(receiver) {
  const object = toObject(receiver), length = toLength(object.length), result = new Array(length);
  for (let index = 0; index < length; index++) result[index] = object[length - index - 1];
  return result;
}
const method = { toReversed() { return toReversed(this); } }.toReversed;
function detect(g) { return !!(g && g.Array && g.Array.prototype && typeof g.Array.prototype.toReversed === 'function'); }
function install(g) {
  g = g || globalThis;
  if (!g.Array || !g.Array.prototype) return;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'toReversed', { configurable: true, writable: true, value: method });
  return g.Array.prototype.toReversed;
}
module.exports = { toReversed, detect, install };
})(module, module.exports);

export default module.exports;
export const { toReversed, detect, install } = module.exports;
