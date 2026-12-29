/**
 * @module resolver-cache
 * Shared WeakMap + key caches for expensive resolution.
 */

/** @type {WeakMap<object, Map<string, unknown>>} */
const byTarget = new WeakMap();

/**
 * @param {object} target
 * @param {string} key
 * @param {() => unknown | Promise<unknown>} factory
 */
export function cached(target, key, factory) {
  let map = byTarget.get(target);
  if (!map) {
    map = new Map();
    byTarget.set(target, map);
  }
  if (map.has(key)) return map.get(key);
  const value = factory();
  map.set(key, value);
  // If promise, replace with settled value so failures can retry
  if (value && typeof value.then === "function") {
    value.then(
      (v) => map.set(key, v),
      () => map.delete(key)
    );
  }
  return value;
}

export function clearResolverCache(target) {
  if (target) byTarget.delete(target);
  else {
    // cannot clear all WeakMap entries; no-op for global clear
  }
}
