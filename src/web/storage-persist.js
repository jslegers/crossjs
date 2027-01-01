/** File-backed localStorage for Node (zero deps, node:fs) */
import { isNode } from "./node-adapters.js";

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
  let writeQueue = Promise.resolve();
  let writeError;
  const persist = () => {
    const snapshot = JSON.stringify(Object.fromEntries(map));
    writeQueue = writeQueue.then(() => fs.writeFile(filePath, snapshot, "utf8")).catch(error => {
      if (writeError === undefined) writeError = error;
    });
  };
  const flush = async () => {
    const pending = writeQueue;
    await pending;
    if (writeError !== undefined) {
      const error = writeError;
      writeError = undefined;
      throw error;
    }
  };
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
