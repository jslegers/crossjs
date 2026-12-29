/** MutationObserver / ResizeObserver / IntersectionObserver / PerformanceObserver subsets */

export function createMutationObserver(callback) {
  const records = [];
  let observed = [];
  const obs = {
    observe(target, options = {}) {
      observed.push({ target, options });
    },
    disconnect() {
      observed = [];
    },
    takeRecords() {
      const r = records.splice(0);
      return r;
    },
    /** CrossJS helper: manually notify after DOM mutations on dom-min trees */
    _notify(type, target) {
      const rec = { type, target, addedNodes: [], removedNodes: [] };
      records.push(rec);
      queueMicrotask(() => callback([rec], obs));
    }
  };
  return obs;
}

export function createResizeObserver(callback) {
  const targets = new Set();
  return {
    observe(t) {
      targets.add(t);
      queueMicrotask(() =>
        callback([{ target: t, contentRect: { width: 0, height: 0, top: 0, left: 0 } }], this)
      );
    },
    unobserve(t) {
      targets.delete(t);
    },
    disconnect() {
      targets.clear();
    }
  };
}

export function createIntersectionObserver(callback, options = {}) {
  const targets = new Set();
  return {
    root: options.root || null,
    thresholds: options.threshold || [0],
    observe(t) {
      targets.add(t);
      queueMicrotask(() =>
        callback([{ target: t, isIntersecting: true, intersectionRatio: 1 }], this)
      );
    },
    unobserve(t) {
      targets.delete(t);
    },
    disconnect() {
      targets.clear();
    }
  };
}

export function createPerformanceObserver(callback) {
  return {
    observe() {},
    disconnect() {},
    takeRecords() {
      return [];
    }
  };
}

export function installObservers(target = globalThis) {
  const installed = [];
  if (typeof target.MutationObserver !== "function") {
    target.MutationObserver = function (cb) {
      return createMutationObserver(cb);
    };
    installed.push("MutationObserver");
  }
  if (typeof target.ResizeObserver !== "function") {
    target.ResizeObserver = function (cb) {
      return createResizeObserver(cb);
    };
    installed.push("ResizeObserver");
  }
  if (typeof target.IntersectionObserver !== "function") {
    target.IntersectionObserver = function (cb, opts) {
      return createIntersectionObserver(cb, opts);
    };
    installed.push("IntersectionObserver");
  }
  if (typeof target.PerformanceObserver !== "function") {
    target.PerformanceObserver = function (cb) {
      return createPerformanceObserver(cb);
    };
    installed.push("PerformanceObserver");
  }
  return { installed };
}
