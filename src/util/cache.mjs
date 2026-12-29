// GENERATED from src/util/cache.cjs by scripts/generate-esm.cjs. Do not edit.
import ____errors from './errors.mjs';
const module = { exports: {} };
(function (module, exports) {
const { InvalidArgumentError } = ____errors;
/**
 * Bounded least-recently-used cache. Map insertion order provides O(1) lookup,
 * recency updates and eviction without a linked-list allocation.
 * @publicApi
 * @module util.cache
 * @class LRUCache
 */
class LRUCache {
  #entries = new Map();
  /**
   * @param {number} maxSize Maximum number of entries; must be a positive integer.
   * @param {{onEvict?:(key:unknown,value:unknown)=>void}} [options]
   */
  constructor(maxSize, { onEvict } = {}) {
    if (!Number.isInteger(maxSize) || maxSize < 1) throw new InvalidArgumentError('maxSize must be a positive integer');
    if (onEvict !== undefined && typeof onEvict !== 'function') throw new InvalidArgumentError('onEvict must be a function');
    Object.defineProperty(this, 'maxSize', { value: maxSize, enumerable: true }); this.onEvict = onEvict;
  }
  /** Current number of stored entries. */
  get size() { return this.#entries.size; }
  /** Return whether key exists without changing recency. */
  has(key) { return this.#entries.has(key); }
  /** Read a value without changing its recency. */
  peek(key) { return this.#entries.get(key); }
  /** Read and mark key as most recently used; returns undefined on a miss. */
  get(key) {
    if (!this.#entries.has(key)) return undefined;
    const value = this.#entries.get(key); this.#entries.delete(key); this.#entries.set(key, value); return value;
  }
  /** Insert or replace a value, evicting least-recently-used entries as needed. */
  set(key, value) {
    this.#entries.delete(key); this.#entries.set(key, value);
    while (this.#entries.size > this.maxSize) {
      const first = this.#entries.entries().next().value; this.#entries.delete(first[0]);
      if (this.onEvict) this.onEvict(first[0], first[1]);
    }
    return this;
  }
  /** Delete key and return whether it existed. */
  delete(key) { return this.#entries.delete(key); }
  /** Remove all entries. */
  clear() { this.#entries.clear(); }
  /** Iterate keys from least to most recently used. */
  keys() { return this.#entries.keys(); }
  /** Iterate values from least to most recently used. */
  values() { return this.#entries.values(); }
  /** Iterate [key, value] pairs from least to most recently used. */
  entries() { return this.#entries.entries(); }
  [Symbol.iterator]() { return this.entries(); }
}
module.exports = { LRUCache };
})(module, module.exports);

export default module.exports;
export const { LRUCache } = module.exports;
