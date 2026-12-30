// GENERATED from src/es/array-classic.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ES2015 Array static and search methods.
 * @module es.array.classic
 * @publicApi
 */
function toObject(value, name) {
  if (value === null || value === undefined) throw new TypeError(name + ' called on null or undefined');
  return Object(value);
}
function toNumber(value) {
  if (typeof value === 'bigint') throw new TypeError('Cannot convert a BigInt value to a number');
  return Number(value);
}
function toLength(value) {
  const number = toNumber(value);
  if (number !== number || number <= 0) return 0;
  if (number === Infinity) return 9007199254740991;
  return Math.min(Math.floor(number), 9007199254740991);
}
function requireCallback(callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
}
function forEach(callback, thisArg) {
  const object = toObject(this, 'Array.prototype.forEach'), length = toLength(object.length);
  requireCallback(callback);
  for (let index = 0; index < length; index++) if (index in object) callback.call(thisArg, object[index], index, object);
}
function map(callback, thisArg) {
  const object = toObject(this, 'Array.prototype.map'), length = toLength(object.length), result = new Array(length);
  requireCallback(callback);
  for (let index = 0; index < length; index++) if (index in object) result[index] = callback.call(thisArg, object[index], index, object);
  return result;
}
function some(callback, thisArg) {
  const object = toObject(this, 'Array.prototype.some'), length = toLength(object.length);
  requireCallback(callback);
  for (let index = 0; index < length; index++) if (index in object && callback.call(thisArg, object[index], index, object)) return true;
  return false;
}
function every(callback, thisArg) {
  const object = toObject(this, 'Array.prototype.every'), length = toLength(object.length);
  requireCallback(callback);
  for (let index = 0; index < length; index++) if (index in object && !callback.call(thisArg, object[index], index, object)) return false;
  return true;
}
function indexOf(search, fromIndex) {
  const object = toObject(this, 'Array.prototype.indexOf'), length = toLength(object.length);
  if (!length) return -1;
  let index = fromIndex === undefined ? 0 : toNumber(fromIndex);
  if (index !== index) index = 0;
  else if (index === Infinity) return -1;
  else if (index === -Infinity) index = 0;
  else index = index < 0 ? Math.ceil(index) : Math.floor(index);
  if (index < 0) index = Math.max(length + index, 0);
  for (; index < length; index++) if (index in object && object[index] === search) return index;
  return -1;
}
function lastIndexOf(search, fromIndex) {
  const object = toObject(this, 'Array.prototype.lastIndexOf'), length = toLength(object.length);
  if (!length) return -1;
  let index = fromIndex === undefined ? length - 1 : toNumber(fromIndex);
  if (index !== index) index = 0;
  else if (index === Infinity) index = length - 1;
  else if (index === -Infinity) return -1;
  else index = index < 0 ? Math.ceil(index) : Math.floor(index);
  if (index < 0) index += length;
  for (index = Math.min(index, length - 1); index >= 0; index--) if (index in object && object[index] === search) return index;
  return -1;
}
function reduce(callback) {
  const object = toObject(this, 'Array.prototype.reduce'), length = toLength(object.length);
  requireCallback(callback);
  let index = 0, accumulator;
  if (arguments.length > 1) accumulator = arguments[1];
  else {
    while (index < length && !(index in object)) index++;
    if (index >= length) throw new TypeError('Reduce of empty array with no initial value');
    accumulator = object[index++];
  }
  for (; index < length; index++) if (index in object) accumulator = callback(accumulator, object[index], index, object);
  return accumulator;
}
function reduceRight(callback) {
  const object = toObject(this, 'Array.prototype.reduceRight'), length = toLength(object.length);
  requireCallback(callback);
  let index = length - 1, accumulator;
  if (arguments.length > 1) accumulator = arguments[1];
  else {
    while (index >= 0 && !(index in object)) index--;
    if (index < 0) throw new TypeError('Reduce of empty array with no initial value');
    accumulator = object[index--];
  }
  for (; index >= 0; index--) if (index in object) accumulator = callback(accumulator, object[index], index, object);
  return accumulator;
}
function find(callback, thisArg) {
  const object = toObject(this, 'Array.prototype.find'), length = toLength(object.length);
  requireCallback(callback);
  for (let index = 0; index < length; index++) { const value = object[index]; if (callback.call(thisArg, value, index, object)) return value; }
}
function findIndex(callback, thisArg) {
  const object = toObject(this, 'Array.prototype.findIndex'), length = toLength(object.length);
  requireCallback(callback);
  for (let index = 0; index < length; index++) if (callback.call(thisArg, object[index], index, object)) return index;
  return -1;
}
const methods = { forEach, map, some, every, indexOf, lastIndexOf, reduce, reduceRight, find, findIndex };
function from(source, mapFn, thisArg) {
  if (source === null || source === undefined) throw new TypeError('Array.from requires an array-like or iterable object');
  const Constructor = typeof this === 'function' ? this : Array;
  if (mapFn !== undefined) requireCallback(mapFn);
  const iteratorSymbol = typeof Symbol === 'function' && Symbol.iterator;
  const iteratorMethod = iteratorSymbol && source[iteratorSymbol];
  if (iteratorMethod != null) {
    const iterator = iteratorMethod.call(source);
    if (iterator === null || typeof iterator !== 'object') throw new TypeError('Iterator must be an object');
    const result = new Constructor();
    let index = 0;
    while (true) {
      let step;
      try {
        step = iterator.next();
        if (step === null || typeof step !== 'object') throw new TypeError('Iterator result must be an object');
        if (step.done) break;
        result[index] = mapFn ? mapFn.call(thisArg, step.value, index) : step.value;
        index++;
      } catch (error) {
        try { if (typeof iterator.return === 'function') iterator.return(); } catch (_) {}
        throw error;
      }
    }
    result.length = index;
    return result;
  }
  const object = toObject(source, 'Array.from'), length = toLength(object.length), result = new Constructor(length);
  for (let index = 0; index < length; index++) result[index] = mapFn ? mapFn.call(thisArg, object[index], index) : object[index];
  result.length = length;
  return result;
}
function of() {
  const Constructor = typeof this === 'function' ? this : Array, result = new Constructor(arguments.length);
  for (let index = 0; index < arguments.length; index++) result[index] = arguments[index];
  result.length = arguments.length;
  return result;
}
function isArray(value) {
  return typeof Array.isArray === 'function' ? Array.isArray(value) : Object.prototype.toString.call(value) === '[object Array]';
}
const staticMethods = { from, of, isArray };
function detect(g) {
  if (!g || !g.Array || !g.Array.prototype) return false;
  for (const key of Object.keys(methods)) if (typeof g.Array.prototype[key] !== 'function') return false;
  for (const key of Object.keys(staticMethods)) if (typeof g.Array[key] !== 'function') return false;
  return true;
}
function install(g) {
  g = g || globalThis;
  const A = g.Array;
  if (!A || !A.prototype) return;
  for (const key of Object.keys(methods)) if (typeof A.prototype[key] !== 'function') Object.defineProperty(A.prototype, key, { configurable: true, writable: true, value: methods[key] });
  for (const key of Object.keys(staticMethods)) if (typeof A[key] !== 'function') Object.defineProperty(A, key, { configurable: true, writable: true, value: staticMethods[key] });
}
module.exports = { detect, install, methods, staticMethods, find, findIndex, from, of };
})(module, module.exports);

export default module.exports;
export const { detect, install, methods, staticMethods, find, findIndex, from, of } = module.exports;
