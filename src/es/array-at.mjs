// GENERATED from src/es/array-at.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.at fallback.
 * @module es.array.at
 * @publicApi
 */
function toObject(value) {
  if (value === null || value === undefined) throw new TypeError('Array.prototype.at called on null or undefined');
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
const at = { at(index) {
  const object = toObject(this);
  const length = toLength(object.length);
  let relativeIndex = toIntegerOrInfinity(index);
  if (relativeIndex < 0) relativeIndex += length;
  if (relativeIndex < 0 || relativeIndex >= length) return undefined;
  return object[relativeIndex];
} }.at;
function detect(g) { return !!(g && g.Array && g.Array.prototype && typeof g.Array.prototype.at === 'function'); }
function install(g) {
  g = g || globalThis;
  if (!g.Array || !g.Array.prototype || detect(g)) return g.Array && g.Array.prototype && g.Array.prototype.at;
  Object.defineProperty(g.Array.prototype, 'at', { configurable: true, writable: true, value: at });
  return at;
}
function uninstall(g) {
  g = g || globalThis;
  if (g.Array && g.Array.prototype && g.Array.prototype.at === at) delete g.Array.prototype.at;
}
module.exports = { detect, install, uninstall, at };
})(module, module.exports);

export default module.exports;
export const { detect, install, uninstall, at } = module.exports;
