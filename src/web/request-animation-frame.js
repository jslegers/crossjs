/**
 * @module request-animation-frame
 * rAF / cAF polyfill using setTimeout(~16ms).
 */

/**
 * @param {typeof globalThis} [target]
 */
export function installAnimationFrame(target = globalThis) {
  const installed = [];
  if (typeof target.requestAnimationFrame !== "function") {
    let id = 0;
    const map = new Map();
    target.requestAnimationFrame = (cb) => {
      const i = ++id;
      map.set(
        i,
        setTimeout(() => {
          map.delete(i);
          cb(Date.now());
        }, 16)
      );
      return i;
    };
    target.cancelAnimationFrame = (i) => {
      const t = map.get(i);
      if (t) clearTimeout(t);
      map.delete(i);
    };
    installed.push("requestAnimationFrame", "cancelAnimationFrame");
  }
  return { installed };
}
