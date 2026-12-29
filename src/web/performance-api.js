/**
 * @module performance-api
 * performance.now / mark / measure subset.
 */

/**
 * @returns {Performance}
 */
export function createPerformance() {
  const marks = new Map();
  const origin = Date.now();
  return {
    now() {
      return Date.now() - origin + (typeof performance !== "undefined" && performance.now ? 0 : 0);
    },
    mark(name) {
      marks.set(name, this.now());
    },
    measure(name, start, end) {
      const s = marks.get(start) ?? 0;
      const e = end ? marks.get(end) ?? this.now() : this.now();
      return { name, entryType: "measure", startTime: s, duration: e - s };
    },
    getEntriesByType() {
      return [];
    },
    clearMarks() {
      marks.clear();
    }
  };
}

/**
 * @param {typeof globalThis} [target]
 */
export function installPerformance(target = globalThis) {
  if (target.performance?.now) return { installed: [] };
  target.performance = createPerformance();
  return { installed: ["performance"] };
}
