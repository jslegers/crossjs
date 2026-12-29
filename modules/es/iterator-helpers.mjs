// GENERATED from src/polyfills/es/iterator-helpers.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ECMAScript Iterator Helpers compatibility subset (ES2025).
 *
 * Implements Iterator.from and the synchronous iterator-helper methods. It
 * relies on the host's Symbol.iterator and generator-capable JavaScript parser.
 * @module es.iterator-helpers
 * @publicApi
 */

var iteratorSymbol = typeof Symbol === 'function' && Symbol.iterator;
var tagSymbol = typeof Symbol === 'function' && Symbol.toStringTag;

function isObject(value) { return value !== null && (typeof value === 'object' || typeof value === 'function'); }
function toIntegerOrInfinity(value) {
  var number = +value;
  if (number !== number || number === 0) return 0;
  if (number === Infinity || number === -Infinity) return number;
  return (number < 0 ? -1 : 1) * Math.floor(Math.abs(number));
}
function getIteratorDirect(value) {
  if (!isObject(value) || typeof value.next !== 'function') throw new TypeError('Iterator receiver must be an iterator');
  return value;
}
function iteratorNext(iterator) {
  var result = iterator.next();
  if (!isObject(result)) throw new TypeError('Iterator result must be an object');
  return result;
}
function getIterator(value) {
  if (!isObject(value)) throw new TypeError('Iterator value must be an object');
  var method = iteratorSymbol && value[iteratorSymbol];
  var iterator = method == null ? value : method.call(value);
  if (!isObject(iterator) || typeof iterator.next !== 'function') throw new TypeError('Value is not an iterator');
  return iterator;
}
function close(iterator, error) {
  var method = iterator && iterator.return;
  if (typeof method === 'function') {
    try { var result = method.call(iterator); if (!isObject(result)) throw new TypeError('Iterator return result must be an object'); } catch (closeError) { if (!error) throw closeError; }
  }
  if (error) throw error;
}
function makeHelper(next, upstream, cleanup) {
  var done = false;
  var helper = {
    next: function () {
      if (done) return { value: undefined, done: true };
      try {
        var result = next();
        if (!isObject(result)) throw new TypeError('Iterator result must be an object');
        if (result.done) { done = true; return { value: undefined, done: true }; }
        return result;
      } catch (error) {
        done = true;
        if (cleanup) { try { cleanup(); } catch (_) {} }
        if (upstream) close(upstream, error);
        throw error;
      }
    },
    return: function (value) {
      if (!done) { done = true; if (cleanup) cleanup(); if (upstream) close(upstream); }
      return { value: value, done: true };
    }
  };
  if (iteratorSymbol) helper[iteratorSymbol] = function () { return this; };
  if (tagSymbol) Object.defineProperty(helper, tagSymbol, { value: 'Iterator' });
  return helper;
}
function Iterator() { throw new TypeError('Iterator is an abstract base and cannot be constructed directly'); }
Iterator.prototype = Object.create(Object.prototype);
Object.defineProperty(Iterator.prototype, 'constructor', { value: Iterator, writable: true, configurable: true });
if (iteratorSymbol) Object.defineProperty(Iterator.prototype, iteratorSymbol, { value: function () { return this; }, configurable: true });
if (tagSymbol) Object.defineProperty(Iterator.prototype, tagSymbol, { value: 'Iterator', configurable: true });

Iterator.from = function (value) {
  var iterator = getIterator(value);
  if (iterator instanceof Iterator) return iterator;
  var helper = makeHelper(function () {
    var result = iterator.next();
    if (!isObject(result)) throw new TypeError('Iterator result must be an object');
    return result;
  }, iterator);
  Object.setPrototypeOf(helper, Iterator.prototype);
  return helper;
};
Iterator.prototype.map = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0;
  var helper = makeHelper(function () {
    var step = iteratorNext(source);
    if (step.done) return step;
    return { value: callback(step.value, index++), done: false };
  }, source);
  Object.setPrototypeOf(helper, Iterator.prototype); return helper;
};
Iterator.prototype.filter = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0;
  var helper = makeHelper(function () {
    while (true) {
      var step = iteratorNext(source);
      if (step.done) return step;
      if (callback(step.value, index++)) return { value: step.value, done: false };
    }
  }, source);
  Object.setPrototypeOf(helper, Iterator.prototype); return helper;
};
Iterator.prototype.take = function (limit) {
  limit = toIntegerOrInfinity(limit);
  if (limit < 0) throw new RangeError('limit must be a non-negative integer');
  var source = getIteratorDirect(this), remaining = limit;
  var helper = makeHelper(function () {
    if (remaining <= 0) { close(source); return { done: true, value: undefined }; }
    var step = iteratorNext(source);
    if (!step || step.done) return { done: true, value: undefined };
    remaining--; return { value: step.value, done: false };
  }, source);
  Object.setPrototypeOf(helper, Iterator.prototype); return helper;
};
Iterator.prototype.drop = function (limit) {
  limit = toIntegerOrInfinity(limit);
  if (limit < 0) throw new RangeError('limit must be a non-negative integer');
  var source = getIteratorDirect(this), remaining = limit;
  var helper = makeHelper(function () {
    while (remaining > 0) {
      var skipped = iteratorNext(source);
      if (skipped.done) return skipped;
      remaining--;
    }
    return iteratorNext(source);
  }, source);
  Object.setPrototypeOf(helper, Iterator.prototype); return helper;
};
Iterator.prototype.flatMap = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), inner = null, index = 0;
  var helper = makeHelper(function () {
    while (true) {
      if (inner) {
        var item = iteratorNext(inner);
        if (!item.done) return { value: item.value, done: false };
        inner = null;
      }
      var step = iteratorNext(source);
      if (step.done) return step;
      inner = getIterator(callback(step.value, index++));
    }
  }, source, function () { if (inner) { close(inner); inner = null; } });
  Object.setPrototypeOf(helper, Iterator.prototype); return helper;
};
Iterator.prototype.toArray = function () {
  var source = getIteratorDirect(this), values = [], step;
  try { while (!(step = iteratorNext(source)).done) values.push(step.value); } catch (error) { close(source, error); }
  return values;
};
Iterator.prototype.forEach = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0, step;
  try { while (!(step = iteratorNext(source)).done) callback(step.value, index++); } catch (error) { close(source, error); }
};
Iterator.prototype.reduce = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0, step, accumulator;
  if (arguments.length > 1) accumulator = arguments[1];
  else {
    try { step = iteratorNext(source); } catch (error) { close(source, error); }
    if (step.done) throw new TypeError('Reduce of empty iterator with no initial value');
    accumulator = step.value;
  }
  try { while (!(step = iteratorNext(source)).done) accumulator = callback(accumulator, step.value, index++); } catch (error) { close(source, error); }
  return accumulator;
};
Iterator.prototype.some = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0, step;
  try { while (!(step = iteratorNext(source)).done) if (callback(step.value, index++)) { close(source); return true; } } catch (error) { close(source, error); }
  return false;
};
Iterator.prototype.every = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0, step;
  try { while (!(step = iteratorNext(source)).done) if (!callback(step.value, index++)) { close(source); return false; } } catch (error) { close(source, error); }
  return true;
};
Iterator.prototype.find = function (callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  var source = getIteratorDirect(this), index = 0, step;
  try { while (!(step = iteratorNext(source)).done) if (callback(step.value, index++)) { close(source); return step.value; } } catch (error) { close(source, error); }
  return undefined;
};
function detect(g) {
  g = g || (typeof globalThis === 'object' ? globalThis : {});
  var Native = g.Iterator;
  if (typeof Native !== 'function' || typeof Native.from !== 'function') return false;
  return ['map', 'filter', 'take', 'drop', 'flatMap', 'toArray', 'forEach', 'reduce', 'some', 'every', 'find'].every(function (name) {
    return typeof Native.prototype[name] === 'function';
  });
}
function install(g) {
  g = g || (typeof globalThis === 'object' ? globalThis : null);
  if (!g) throw new TypeError('A global object is required');
  if (!g.Iterator) g.Iterator = Iterator;
  var Native = g.Iterator;
  if (typeof Native.from !== 'function') Native.from = Iterator.from;
  ['map', 'filter', 'take', 'drop', 'flatMap', 'toArray', 'forEach', 'reduce', 'some', 'every', 'find'].forEach(function (name) {
    if (typeof Native.prototype[name] !== 'function') Object.defineProperty(Native.prototype, name, {
      configurable: true, writable: true, value: Iterator.prototype[name]
    });
  });
  return Native;
}
module.exports = { Iterator: Iterator, detect: detect, install: install };
})(module, module.exports);

export default module.exports;
export const { Iterator, detect, install } = module.exports;
