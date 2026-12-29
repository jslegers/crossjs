/** Worker bridge for Node via worker_threads (not SharedWorker) */
import { isNode } from "./node-adapters.js";

export function createNodeWorker(specifier, options = {}) {
  if (!isNode()) {
    throw new Error("createNodeWorker is for Node; use global Worker in browsers");
  }
  return import("node:worker_threads").then(({ Worker }) => {
    const w = new Worker(specifier, { ...options, type: options.type || "module" });
    const wrapper = {
      onmessage: null,
      onerror: null,
      postMessage(data, transfer) {
        w.postMessage(data, transfer);
      },
      terminate() {
        return w.terminate();
      },
      addEventListener(type, fn) {
        if (type === "message") w.on("message", (data) => fn({ data }));
        if (type === "error") w.on("error", fn);
      }
    };
    w.on("message", (data) => wrapper.onmessage && wrapper.onmessage({ data }));
    w.on("error", (e) => wrapper.onerror && wrapper.onerror(e));
    return wrapper;
  });
}

export function installWorker(target = globalThis) {
  if (typeof target.Worker === "function") return { installed: [] };
  if (!isNode()) return { installed: [], note: "Worker requires browser or Node worker_threads" };
  target.Worker = function Worker(specifier, options) {
    // Sync constructor can't return promise — expose factory
    throw new Error("In Node use await createNodeWorker(specifier) from crossjs/web/worker-node");
  };
  return { installed: [], note: "Use createNodeWorker()" };
}
