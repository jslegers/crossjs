/** Cache Storage adapter. Does not emulate HTTP cache semantics when unavailable. */
export function createCacheAdapter(cache) {
  if (!cache || typeof cache.match !== "function") throw new TypeError("Cache object required");
  return Object.freeze({
    match: request => cache.match(request),
    put: (request, response) => cache.put(request, response),
    delete: request => cache.delete(request),
    keys: () => cache.keys()
  });
}

export async function openCache(cacheStorage, name) {
  if (!cacheStorage || typeof cacheStorage.open !== "function") {
    throw new Error("Cache Storage is unavailable");
  }
  return createCacheAdapter(await cacheStorage.open(name));
}
