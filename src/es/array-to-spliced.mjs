// GENERATED from src/es/array-to-spliced.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.toSpliced.
 * @module es.array-to-spliced
 * @publicApi
 */
function toObject(value) {
  if (value === null || value === undefined) throw new TypeError('Array.prototype.toSpliced called on null or undefined');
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
function toSpliced(receiver) {
  const object = toObject(receiver), length = toLength(object.length), args = Array.prototype.slice.call(arguments, 1);
  const relativeStart = toIntegerOrInfinity(args[0]);
  const actualStart = relativeStart === -Infinity ? 0 : relativeStart < 0 ? Math.max(length + relativeStart, 0) : Math.min(relativeStart, length);
  let actualDeleteCount;
  if (args.length === 0) actualDeleteCount = 0;
  else if (args.length === 1) actualDeleteCount = length - actualStart;
  else actualDeleteCount = Math.min(Math.max(toIntegerOrInfinity(args[1]), 0), length - actualStart);
  const insertCount = Math.max(args.length - 2, 0), newLength = length + insertCount - actualDeleteCount;
  if (newLength > 9007199254740991) throw new TypeError('Invalid array length');
  const result = new Array(newLength);
  let target = 0, index = 0;
  for (; index < actualStart; index++) result[target++] = object[index];
  for (index = 2; index < args.length; index++) result[target++] = args[index];
  for (index = actualStart + actualDeleteCount; index < length; index++) result[target++] = object[index];
  return result;
}
const method = { toSpliced(start, deleteCount) {
  const args = [this];
  for (let index = 0; index < arguments.length; index++) args.push(arguments[index]);
  return toSpliced.apply(undefined, args);
} }.toSpliced;
function detect(g) { return !!(g && g.Array && g.Array.prototype && typeof g.Array.prototype.toSpliced === 'function'); }
function install(g) {
  g = g || globalThis;
  if (!g.Array || !g.Array.prototype) return;
  if (!detect(g)) Object.defineProperty(g.Array.prototype, 'toSpliced', { configurable: true, writable: true, value: method });
  return g.Array.prototype.toSpliced;
}
module.exports = { toSpliced, detect, install };
})(module, module.exports);

export default module.exports;
export const { toSpliced, detect, install } = module.exports;
