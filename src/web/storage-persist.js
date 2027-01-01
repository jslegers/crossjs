/** File-backed localStorage for Node (zero deps, node:fs) */
import { isNode } from "./node-adapters.js";
import { createSerialWriteQueue } from "./internal/storage-write-queue.js";

/**
 * Create an in-memory Storage-compatible fallback.
 * Its flush() method resolves immediately because no disk writes are pending.
 * @returns {Storage & { flush(): Promise<void> }}
 */
export function createMemoryStoragePersist() {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key(i) {
      return [...map.keys()][i] ?? null;
    },
    getItem(k) {
      return map.has(String(k)) ? map.get(String(k)) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(String(k));
    },
    clear() {
      map.clear();
    },
    async flush() {}
  };
}

/**
 * Create a file-backed Storage-compatible adapter for Node.
 * Mutations snapshot the current map and serialize writes in mutation order.
 * flush() awaits the writes queued before it is called and rejects with the
 * first failure in that captured batch.
 * @param {string} filePath
 * @returns {Promise<Storage & { flush(): Promise<void> }>}
 */
export async function createFileStorage(filePath) {
  if (!isNode()) return createMemoryStoragePersist();
  const fs = await import("node:fs/promises");
  let map = new Map();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const obj = JSON.parse(raw);
    map = new Map(Object.entries(obj));
  } catch {
    /* new file */
  }
  const writes = createSerialWriteQueue(snapshot => fs.writeFile(filePath, snapshot, "utf8"));
  const persist = () => writes.enqueue(JSON.stringify(Object.fromEntries(map)));
  const flush = writes.flush;
  return {
    get length() {
      return map.size;
    },
    key(i) {
      return [...map.keys()][i] ?? null;
    },
    getItem(k) {
      return map.has(String(k)) ? map.get(String(k)) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
      persist();
    },
    removeItem(k) {
      map.delete(String(k));
      persist();
    },
    clear() {
      map.clear();
      persist();
    },
    flush
  };
}

export function installStorage(target = globalThis, options = {}) {
  const installed = [];
  if (typeof target.localStorage === "undefined") {
    target.localStorage = createMemoryStoragePersist();
    installed.push("localStorage");
  }
  if (typeof target.sessionStorage === "undefined") {
    target.sessionStorage = createMemoryStoragePersist();
    installed.push("sessionStorage");
  }
  return { installed, createFileStorage };
}
