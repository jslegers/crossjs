/**
 * @module resolver-cache
 * Shared WeakMap + bounded LRU key caches for expensive resolution.
 */
import { LRUCache } from '../util/cache.mjs';

const RESOLVER_CACHE_LIMIT = 256;
/** @type {WeakMap<object, LRUCache<string, unknown>>} */
const byTarget = new WeakMap();

/**
 * Return a cached value or create it once. Concurrent promise lookups share
 * the same in-flight promise; rejected promises are removed for retry.
 * Entries are bounded per target so long-lived realms cannot accumulate keys forever.
 * @param {object} target
 * @param {string} key
 * @param {() => unknown | Promise<unknown>} factory
 */
export function cached(target, key, factory) {
  let cache = byTarget.get(target);
  if (!cache) {
    cache = new LRUCache(RESOLVER_CACHE_LIMIT);
    byTarget.set(target, cache);
  }
  if (cache.has(key)) return cache.get(key);
  const value = factory();
  cache.set(key, value);
  if (value && typeof value.then === 'function') {
    value.then(
      (resolved) => { if (cache.get(key) === value) cache.set(key, resolved); },
      () => { if (cache.get(key) === value) cache.delete(key); }
    );
  }
  return value;
}

/** Clear one target's resolver cache. WeakMap keys are intentionally not enumerable. */
export function clearResolverCache(target) {
  if (target) byTarget.delete(target);
}
