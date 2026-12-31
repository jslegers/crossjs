/**
 * Promise-oriented storage adapters. Local/session storage remain synchronous
 * at the platform boundary; errors (including quota/security errors) propagate.
 */
export function createStorageAdapter(storage) {
  if (!storage || typeof storage.getItem !== "function") throw new TypeError("Storage object required");
  return Object.freeze({
    async get(key) {
      const value = storage.getItem(String(key));
      return value === null ? null : value;
    },
    async set(key, value) { storage.setItem(String(key), String(value)); },
    async remove(key) { storage.removeItem(String(key)); },
    async clear() { storage.clear(); },
    async keys() {
      const result = [];
      for (let i = 0; i < storage.length; i++) result.push(storage.key(i));
      return result;
    }
  });
}

export function createMemoryStorage() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key(index) { return Array.from(values.keys())[index] ?? null; },
    getItem(key) { return values.has(String(key)) ? values.get(String(key)) : null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    clear() { values.clear(); }
  };
}
