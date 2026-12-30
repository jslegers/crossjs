/** Native-first IndexedDB helpers with transaction completion promises and an opt-in persistent Node backend. */
export function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB request failed"));
  });
}

export function transactionToPromise(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () =>
      reject(transaction.error || new Error("IndexedDB transaction failed"));
  });
}

export function openDatabase(indexedDB, name, version, upgrade) {
  if (!indexedDB || typeof indexedDB.open !== "function") {
    return Promise.reject(new Error("IndexedDB is unavailable"));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, version);
    request.onupgradeneeded = event => {
      if (typeof upgrade === "function") upgrade(request.result, event.oldVersion, event.newVersion);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Unable to open database"));
    request.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
}

export async function getRecord(db, storeName, key) {
  const tx = db.transaction(storeName, "readonly");
  return requestToPromise(tx.objectStore(storeName).get(key));
}

export async function putRecord(db, storeName, value, key) {
  const tx = db.transaction(storeName, "readwrite");
  const result = await requestToPromise(tx.objectStore(storeName).put(value, key));
  await transactionToPromise(tx);
  return result;
}

export async function deleteRecord(db, storeName, key) {
  const tx = db.transaction(storeName, "readwrite");
  await requestToPromise(tx.objectStore(storeName).delete(key));
  await transactionToPromise(tx);
}

/**
 * Resolve native IndexedDB or optionally create the persistent Node implementation.
 * The Node backend is opt-in, can be selected with backend set to node, and requires a storage directory.
 * @param {{target?:object,directory?:string,backend?:'auto'|'native'|'node',destructible?:object,importer?:Function}} [options]
 * @returns {Promise<{indexedDB:object,close:Function}>}
 * @publicApi
 * @module web.indexeddb
 */
export async function createIndexedDB({ target = globalThis, directory, backend = "auto", destructible, importer = specifier => import(specifier) } = {}) {
  if (!["auto", "native", "node"].includes(backend)) throw new TypeError("backend must be auto, native, or node");
  if (backend !== "node" && target && target.indexedDB && typeof target.indexedDB.open === "function") {
    return { indexedDB: target.indexedDB, close: async () => {} };
  }
  if (backend === "native") throw new Error("Native IndexedDB is unavailable");
  if (!directory) throw new TypeError("A directory is required for the persistent Node IndexedDB backend");
  let indexedDBModule, lifecycle = destructible;
  const ownsLifecycle = !lifecycle;
  try {
    const indexedDBPackage = "./indexeddb/indexeddb.js";
    indexedDBModule = await importer(indexedDBPackage);
    if (!lifecycle) {
      const destructiblePackage = "../util/destructible.mjs";
      const destructibleModule = await importer(destructiblePackage);
      const Destructible = destructibleModule.default || destructibleModule.Destructible || destructibleModule;
      lifecycle = new Destructible("crossjs-indexeddb");
    }
  } catch (error) {
    if (error && error.code === "ERR_MODULE_NOT_FOUND") {
      throw new Error("The bundled Node IndexedDB backend could not load one of its local modules; its lifecycle manager is bundled with CrossJS.", { cause: error });
    }
    throw error;
  }
  const IndexedDB = indexedDBModule.default || indexedDBModule;
  if (!IndexedDB || typeof IndexedDB.create !== "function") throw new TypeError("The indexeddb package does not expose create()");
  const instance = IndexedDB.create({ directory, destructible: lifecycle });
  return {
    indexedDB: instance,
    close: async () => {
      if (ownsLifecycle && lifecycle && typeof lifecycle.destroy === "function") {
        lifecycle.destroy();
        if (lifecycle.promise) await lifecycle.promise;
      }
    }
  };
}
