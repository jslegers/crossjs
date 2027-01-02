// GENERATED from src/foundation/primitives/index.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
const UNIT = Object.freeze({ kind: 'unit' });
const NONE = Object.freeze({ kind: 'option', isSome: false });
function optionSome(value) { return Object.freeze({ kind: 'option', isSome: true, value }); }
function optionNone() { return NONE; }
function isOption(x) { return !!x && x.kind === 'option' && typeof x.isSome === 'boolean'; }
function optionMap(x, fn) { assertOption(x); if (typeof fn !== 'function') throw new TypeError('fn must be a function'); return x.isSome ? optionSome(fn(x.value)) : NONE; }
function optionFlatMap(x, fn) { assertOption(x); if (typeof fn !== 'function') throw new TypeError('fn must be a function'); if (!x.isSome) return NONE; const y = fn(x.value); assertOption(y); return y; }
function optionOrElse(x, fallback) { assertOption(x); return x.isSome ? x.value : (typeof fallback === 'function' ? fallback() : fallback); }
function assertOption(x) { if (!isOption(x)) throw new TypeError('expected an Option'); }
function resultOk(value) { return Object.freeze({ kind: 'result', isOk: true, value }); }
function resultErr(error) { return Object.freeze({ kind: 'result', isOk: false, error }); }
function isResult(x) { return !!x && x.kind === 'result' && typeof x.isOk === 'boolean'; }
function assertResult(x) { if (!isResult(x)) throw new TypeError('expected a Result'); }
function resultMap(x, fn) { assertResult(x); if (typeof fn !== 'function') throw new TypeError('fn must be a function'); return x.isOk ? resultOk(fn(x.value)) : x; }
function resultMapError(x, fn) { assertResult(x); if (typeof fn !== 'function') throw new TypeError('fn must be a function'); return x.isOk ? x : resultErr(fn(x.error)); }
function resultAndThen(x, fn) { assertResult(x); if (typeof fn !== 'function') throw new TypeError('fn must be a function'); if (!x.isOk) return x; const y = fn(x.value); assertResult(y); return y; }
function resultUnwrapOr(x, fallback) { assertResult(x); return x.isOk ? x.value : (typeof fallback === 'function' ? fallback(x.error) : fallback); }
function variant(tag, value) { if (typeof tag !== 'string' || !tag) throw new TypeError('variant tag must be a non-empty string'); return Object.freeze({ kind: 'variant', tag, value }); }
function isVariant(x, tag) { return !!x && x.kind === 'variant' && typeof x.tag === 'string' && (tag === undefined || tag === x.tag); }
const Option = Object.freeze({ some: optionSome, none: optionNone, isOption, map: optionMap, flatMap: optionFlatMap, orElse: optionOrElse });
const Result = Object.freeze({ ok: resultOk, err: resultErr, isResult, map: resultMap, mapError: resultMapError, andThen: resultAndThen, unwrapOr: resultUnwrapOr });
const Variant = Object.freeze({ of: variant, isVariant });

function bytesOf(source) {
  if (source instanceof ArrayBuffer) return new Uint8Array(source);
  if (typeof SharedArrayBuffer !== 'undefined' && source instanceof SharedArrayBuffer) return new Uint8Array(source);
  if (ArrayBuffer.isView(source)) return new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
  throw new TypeError('source must be an ArrayBuffer, SharedArrayBuffer, or ArrayBuffer view');
}
class ByteSpan {
  constructor(bytes, ownership = 'borrowed') {
    if (!(bytes instanceof Uint8Array)) throw new TypeError('bytes must be a Uint8Array');
    if (ownership !== 'borrowed' && ownership !== 'owned') throw new TypeError('invalid ownership');
    this._bytes = bytes; this.ownership = ownership; Object.freeze(this);
  }
  static from(source, options = {}) { const bytes = bytesOf(source); return options.copy === true ? new ByteSpan(bytes.slice(), 'owned') : new ByteSpan(bytes); }
  static copy(source) { return ByteSpan.from(source, { copy: true }); }
  get byteLength() { return this._bytes.byteLength; }
  get byteOffset() { return this._bytes.byteOffset; }
  get buffer() { return this._bytes.buffer; }
  slice(start = 0, end = this.byteLength) {
    if (!Number.isInteger(start) || !Number.isInteger(end)) throw new TypeError('slice bounds must be integers');
    const a = start < 0 ? Math.max(this.byteLength + start, 0) : Math.min(start, this.byteLength);
    const b = end < 0 ? Math.max(this.byteLength + end, 0) : Math.min(end, this.byteLength);
    return new ByteSpan(this._bytes.subarray(a, Math.max(a, b)));
  }
  toUint8Array(options = {}) { return options.copy === true ? this._bytes.slice() : new Uint8Array(this._bytes.buffer, this._bytes.byteOffset, this._bytes.byteLength); }
  copy() { return new ByteSpan(this._bytes.slice(), 'owned'); }
}
class BitSet {
  constructor(size, words) {
    if (!Number.isSafeInteger(size) || size < 0) throw new RangeError('size must be a non-negative safe integer');
    const n = Math.ceil(size / 32);
    if (words !== undefined && (!(words instanceof Uint32Array) || words.length !== n)) throw new TypeError('invalid words');
    this.size = size; this._words = words ? words.slice() : new Uint32Array(n); this._clearUnused();
  }
  static allocate(size, fill = false) { const x = new BitSet(size); if (fill) x.fill(); return x; }
  _index(i) { if (!Number.isSafeInteger(i) || i < 0 || i >= this.size) throw new RangeError('bit index out of bounds'); return [Math.floor(i / 32), i % 32]; }
  _clearUnused() { const n = this.size & 31; if (n && this._words.length) this._words[this._words.length - 1] &= (2 ** n - 1) >>> 0; }
  get(i) { const [w, b] = this._index(i); return ((this._words[w] >>> b) & 1) !== 0; }
  set(i, value = true) { const [w, b] = this._index(i), mask = (1 << b) >>> 0; if (value) this._words[w] |= mask; else this._words[w] &= ~mask; return this; }
  fill(value = true) { this._words.fill(value ? 0xffffffff : 0); this._clearUnused(); return this; }
  count() { let n = 0; for (let x of this._words) { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); n += (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; } return n; }
  clone() { return new BitSet(this.size, this._words); }
  _combine(other, fn) { if (!(other instanceof BitSet) || other.size !== this.size) throw new RangeError('BitSets must have equal size'); const out = new BitSet(this.size); for (let i = 0; i < out._words.length; i++) out._words[i] = fn(this._words[i], other._words[i]) >>> 0; return out; }
  and(x) { return this._combine(x, (a, b) => a & b); }
  or(x) { return this._combine(x, (a, b) => a | b); }
  xor(x) { return this._combine(x, (a, b) => a ^ b); }
  not() { const x = this.clone(); for (let i = 0; i < x._words.length; i++) x._words[i] = ~x._words[i]; x._clearUnused(); return x; }
  toUint32Array() { return this._words.slice(); }
  toUint8Array() { const out = new Uint8Array(Math.ceil(this.size / 8)); for (let i = 0; i < this.size; i++) if (this.get(i)) out[Math.floor(i / 8)] |= 1 << (i % 8); return out; }
}
class Range {
  constructor(start, stop, step = 1) { if (![start, stop, step].every(Number.isSafeInteger) || step === 0) throw new TypeError('Range requires safe integer bounds and non-zero step'); this.start = start; this.stop = stop; this.step = step; Object.freeze(this); }
  static from(start, stop, options = {}) { return new Range(start, stop, options.step === undefined ? 1 : options.step); }
  get length() { return this.step > 0 ? Math.max(0, Math.ceil((this.stop - this.start) / this.step)) : Math.max(0, Math.ceil((this.start - this.stop) / -this.step)); }
  *[Symbol.iterator]() { for (let i = this.start, n = this.length; n > 0; n--, i += this.step) yield i; }
  toArray() { return Array.from(this); }
}
class Slice {
  constructor(start = null, stop = null, step = 1) { if ((start !== null && !Number.isSafeInteger(start)) || (stop !== null && !Number.isSafeInteger(stop)) || !Number.isSafeInteger(step) || step === 0) throw new TypeError('invalid Slice'); this.start = start; this.stop = stop; this.step = step; Object.freeze(this); }
  static from(start = null, stop = null, step = 1) { return new Slice(start, stop, step); }
  normalize(length) {
    if (!Number.isSafeInteger(length) || length < 0) throw new RangeError('invalid length');
    const s = this.step; let a = this.start === null ? (s > 0 ? 0 : length - 1) : this.start; let b = this.stop === null ? (s > 0 ? length : -1) : this.stop;
    if (this.start !== null && a < 0) a += length; if (this.stop !== null && b < 0) b += length;
    if (s > 0) { a = Math.min(Math.max(a, 0), length); b = Math.min(Math.max(b, 0), length); }
    else { a = Math.min(Math.max(a, -1), length - 1); b = Math.min(Math.max(b, -1), length - 1); }
    return Object.freeze({ start: a, stop: b, step: s, length: s > 0 ? Math.max(0, Math.ceil((b - a) / s)) : Math.max(0, Math.ceil((a - b) / -s)) });
  }
}
class Interval {
  constructor(start, end, options = {}) { if (typeof start !== 'number' || typeof end !== 'number' || Number.isNaN(start) || Number.isNaN(end) || start > end) throw new TypeError('invalid Interval endpoints'); const closed = options.closed === undefined ? 'both' : options.closed; if (!['both', 'left', 'right', 'neither'].includes(closed)) throw new TypeError('invalid closure'); this.start = start; this.end = end; this.closed = closed; Object.freeze(this); }
  contains(x) { return (x > this.start || (x === this.start && (this.closed === 'both' || this.closed === 'left'))) && (x < this.end || (x === this.end && (this.closed === 'both' || this.closed === 'right'))); }
}
const LIMITS = Object.freeze({ int8: [-128,127], uint8: [0,255], int16: [-32768,32767], uint16: [0,65535], int32: [-2147483648,2147483647], uint32: [0,4294967295], uint8clamped: [0,255], float32: [-3.4028234663852886e38,3.4028234663852886e38], float64: [-Number.MAX_VALUE,Number.MAX_VALUE] });
function numericLimits(dtype) { const x = LIMITS[dtype]; if (!x) throw new TypeError('unsupported numeric dtype: ' + dtype); return Object.freeze({ min: x[0], max: x[1] }); }
function checked(value, dtype) { const x = numericLimits(dtype); if (typeof value !== 'number' || !Number.isFinite(value) || ((dtype.startsWith('int') || dtype.startsWith('uint')) && !Number.isInteger(value)) || value < x.min || value > x.max) return resultErr(new RangeError('value is outside ' + dtype + ' domain')); return resultOk(dtype === 'float32' ? Math.fround(value) : value); }
function checkedBinary(a, b, dtype, fn) { const x = checked(a, dtype), y = checked(b, dtype); if (!x.isOk) return x; if (!y.isOk) return y; return checked(fn(x.value, y.value), dtype); }
function checkedAdd(a,b,dtype='int32') { return checkedBinary(a,b,dtype,(x,y)=>x+y); }
function checkedSubtract(a,b,dtype='int32') { return checkedBinary(a,b,dtype,(x,y)=>x-y); }
function checkedMultiply(a,b,dtype='int32') { return checkedBinary(a,b,dtype,(x,y)=>x*y); }
function checkedCast(value,dtype) { return checked(value,dtype); }
function closeIterator(iterator) { if (iterator && typeof iterator.return === 'function') return iterator.return(); }
function *enumerate(iterable, start = 0) { if (!Number.isSafeInteger(start)) throw new TypeError('start must be a safe integer'); let i = start; for (const value of iterable) yield [i++, value]; }
function *zipIterables(...iterables) {
  const its = [];
  let done = false;
  try {
    for (const value of iterables) {
      if (value == null || typeof value[Symbol.iterator] !== 'function') throw new TypeError('zip inputs must be iterable');
      const iterator = value[Symbol.iterator]();
      if (!iterator || typeof iterator.next !== 'function') throw new TypeError('iterator must provide next()');
      its.push(iterator);
    }
    while (its.length) {
      const row = [];
      for (const iterator of its) {
        const next = iterator.next();
        if (next.done) { done = true; return; }
        row.push(next.value);
      }
      yield row;
    }
  } finally {
    let closeError;
    for (const iterator of its) {
      try { closeIterator(iterator); } catch (error) { if (!closeError) closeError = error; }
    }
    if (closeError && !done) throw closeError;
  }
}
module.exports = { UNIT, Option, Result, Variant, optionSome, optionNone, isOption, optionMap, optionFlatMap, optionOrElse, resultOk, resultErr, isResult, resultMap, resultMapError, resultAndThen, resultUnwrapOr, variant, isVariant, ByteSpan, BitSet, Range, Slice, Interval, numericLimits, checkedCast, checkedAdd, checkedSubtract, checkedMultiply, enumerate, zipIterables, closeIterator };
})(module, module.exports);

export default module.exports;
export const { UNIT, Option, Result, Variant, optionSome, optionNone, isOption, optionMap, optionFlatMap, optionOrElse, resultOk, resultErr, isResult, resultMap, resultMapError, resultAndThen, resultUnwrapOr, variant, isVariant, ByteSpan, BitSet, Range, Slice, Interval, numericLimits, checkedCast, checkedAdd, checkedSubtract, checkedMultiply, enumerate, zipIterables, closeIterator } = module.exports;
