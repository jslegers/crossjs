// GENERATED from src/shared/collections.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
// Layerless shared implementation: generic collections only; no host or layer dependencies.

/**
 * Array-backed list with explicit indexed access and iterable collection semantics.
 * @publicApi
 * @class ArrayList
 */
class ArrayList {
  constructor(values = []) {
    this._items = Array.from(values);
  }
  add(value) { this._items.push(value); return true; }
  addAll(values) { for (const value of Array.from(values)) this.add(value); return true; }
  get(index) { this._assertIndex(index); return this._items[index]; }
  set(index, value) { this._assertIndex(index); const previous = this._items[index]; this._items[index] = value; return previous; }
  remove(value) { const index = this._items.indexOf(value); if (index < 0) return false; this._items.splice(index, 1); return true; }
  removeAt(index) { this._assertIndex(index); return this._items.splice(index, 1)[0]; }
  contains(value) { return this._items.includes(value); }
  clear() { this._items.length = 0; }
  size() { return this._items.length; }
  isEmpty() { return this._items.length === 0; }
  toArray() { return this._items.slice(); }
  iterator() { return this[Symbol.iterator](); }
  forEach(callback, thisArg) { this._items.forEach(callback, thisArg); }
  [Symbol.iterator]() { return this._items[Symbol.iterator](); }
  _assertIndex(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this._items.length) {
      throw new RangeError('ArrayList index out of range');
    }
  }
}

/**
 * Map with native JavaScript Map key semantics and familiar collection naming.
 * @publicApi
 * @class HashMap
 */
class HashMap extends Map {
  constructor(entries) { super(entries); }
}

/**
 * Set with native JavaScript Set value semantics and familiar collection naming.
 * @publicApi
 * @class HashSet
 */
class HashSet extends Set {
  constructor(values) { super(values); }
}

/**
 * LIFO stack with peek and 1-based search-from-top operations.
 * @publicApi
 * @class Stack
 */
class Stack {
  constructor(values = []) { this._items = Array.from(values); }
  push(value) { this._items.push(value); return value; }
  pop() { if (this.isEmpty()) throw new RangeError('Stack is empty'); return this._items.pop(); }
  peek() { if (this.isEmpty()) throw new RangeError('Stack is empty'); return this._items[this._items.length - 1]; }
  empty() { return this.isEmpty(); }
  isEmpty() { return this._items.length === 0; }
  size() { return this._items.length; }
  search(value) { const index = this._items.lastIndexOf(value); return index < 0 ? -1 : this._items.length - index; }
  clear() { this._items.length = 0; }
  toArray() { return this._items.slice(); }
  [Symbol.iterator]() { return this._items[Symbol.iterator](); }
}

function defaultCompare(a, b) {
  if (Object.is(a, b)) return 0;
  if (a == null || b == null) return a == null && b == null ? 0 : a == null ? -1 : 1;
  if (a instanceof Date && b instanceof Date) return defaultCompare(a.getTime(), b.getTime());
  if (typeof a !== typeof b) throw new TypeError('Tree collection keys must have compatible types');
  if (typeof a === 'number') {
    if (Number.isNaN(a)) return 1;
    if (Number.isNaN(b)) return -1;
    return a < b ? -1 : 1;
  }
  if (typeof a === 'bigint' || typeof a === 'string' || typeof a === 'boolean') return a < b ? -1 : 1;
  throw new TypeError('Tree collections require comparable keys or a comparator');
}
function lowerBound(items, value, compare, keyOf = item => item) {
  let low = 0, high = items.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (compare(keyOf(items[mid]), value) < 0) low = mid + 1;
    else high = mid;
  }
  return low;
}

/**
 * Sorted map. Supply a comparator for custom key types; insertion is O(n), lookup O(log n).
 * @publicApi
 * @class TreeMap
 */
class TreeMap {
  constructor(comparator = defaultCompare) {
    if (typeof comparator !== 'function') throw new TypeError('Comparator must be a function');
    this._compare = comparator;
    this._entries = [];
  }
  get size() { return this._entries.length; }
  get(key) { const i = this._index(key); return i < this.size && this._compare(this._entries[i][0], key) === 0 ? this._entries[i][1] : undefined; }
  has(key) { const i = this._index(key); return i < this.size && this._compare(this._entries[i][0], key) === 0; }
  set(key, value) {
    const i = this._index(key);
    if (i < this.size && this._compare(this._entries[i][0], key) === 0) this._entries[i][1] = value;
    else this._entries.splice(i, 0, [key, value]);
    return this;
  }
  put(key, value) { const previous = this.get(key); this.set(key, value); return previous; }
  delete(key) { const i = this._index(key); if (i >= this.size || this._compare(this._entries[i][0], key) !== 0) return false; this._entries.splice(i, 1); return true; }
  clear() { this._entries.length = 0; }
  firstKey() { return this.size ? this._entries[0][0] : undefined; }
  lastKey() { return this.size ? this._entries[this.size - 1][0] : undefined; }
  lowerKey(key) { const i = this._index(key); return i > 0 ? this._entries[i - 1][0] : undefined; }
  floorKey(key) { const i = this._index(key); return i < this.size && this._compare(this._entries[i][0], key) === 0 ? this._entries[i][0] : i > 0 ? this._entries[i - 1][0] : undefined; }
  ceilingKey(key) { const i = this._index(key); return i < this.size ? this._entries[i][0] : undefined; }
  higherKey(key) { let i = this._index(key); if (i < this.size && this._compare(this._entries[i][0], key) === 0) i++; return i < this.size ? this._entries[i][0] : undefined; }
  entries() { return this._entries.map(entry => entry.slice())[Symbol.iterator](); }
  keys() { return this._entries.map(entry => entry[0])[Symbol.iterator](); }
  values() { return this._entries.map(entry => entry[1])[Symbol.iterator](); }
  [Symbol.iterator]() { return this.entries(); }
  _index(key) { return lowerBound(this._entries, key, this._compare, entry => entry[0]); }
}

/**
 * Sorted set. Supply a comparator for custom value types; insertion is O(n), lookup O(log n).
 * @publicApi
 * @class TreeSet
 */
class TreeSet {
  constructor(values = [], comparator = defaultCompare) {
    if (typeof comparator !== 'function') throw new TypeError('Comparator must be a function');
    this._compare = comparator;
    this._items = [];
    for (const value of values) this.add(value);
  }
  get size() { return this._items.length; }
  add(value) { const i = lowerBound(this._items, value, this._compare); if (i === this.size || this._compare(this._items[i], value) !== 0) this._items.splice(i, 0, value); return this; }
  has(value) { const i = lowerBound(this._items, value, this._compare); return i < this.size && this._compare(this._items[i], value) === 0; }
  delete(value) { const i = lowerBound(this._items, value, this._compare); if (i === this.size || this._compare(this._items[i], value) !== 0) return false; this._items.splice(i, 1); return true; }
  clear() { this._items.length = 0; }
  first() { return this.size ? this._items[0] : undefined; }
  last() { return this.size ? this._items[this.size - 1] : undefined; }
  toArray() { return this._items.slice(); }
  values() { return this._items[Symbol.iterator](); }
  keys() { return this.values(); }
  entries() { return this._items.map(value => [value, value])[Symbol.iterator](); }
  [Symbol.iterator]() { return this.values(); }
}

module.exports = { ArrayList, HashMap, HashSet, Stack, TreeMap, TreeSet };
})(module, module.exports);

export default module.exports;
export const { ArrayList, HashMap, HashSet, Stack, TreeMap, TreeSet } = module.exports;
