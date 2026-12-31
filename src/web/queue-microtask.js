/**
 * queueMicrotask polyfill.
 */
export function queueMicrotaskSupport(target = globalThis) {
  return { queueMicrotask: typeof target.queueMicrotask === "function" };
}

export function getQueueMicrotask(target = globalThis) {
  if (typeof target.queueMicrotask === "function") {
    return target.queueMicrotask.bind(target);
  }
  if (typeof Promise === "function") {
    return (fn) => {
      Promise.resolve().then(fn).catch((err) => {
        setTimeout(() => {
          throw err;
        }, 0);
      });
    };
  }
  return (fn) => setTimeout(fn, 0);
}

export function installQueueMicrotask(target = globalThis) {
  if (typeof target.queueMicrotask === "function") return { installed: [] };
  target.queueMicrotask = getQueueMicrotask(target);
  return { installed: ["queueMicrotask"] };
}
