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
    }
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
  const persist = async () => {
    const obj = Object.fromEntries(map);
    await fs.writeFile(filePath, JSON.stringify(obj), "utf8");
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
    }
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
