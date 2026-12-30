/**
 * Full WHATWG URLPattern implementation backed by CrossJS's Web polyfill source.
 *
 * @module urlpattern-full
 */
import { URLPattern as PolyfillURLPattern } from "./polyfills/urlpattern/dist/urlpattern.js";

export { PolyfillURLPattern as URLPattern };

/**
 * Construct a standards-oriented URLPattern instance.
 * Kept under the historical CrossJS helper name for API compatibility.
 *
 * @param {string|object} input
 * @param {string} [baseURL]
 * @returns {InstanceType<typeof PolyfillURLPattern>}
 */
export function createURLPatternFull(input = {}, baseURL) {
  return new PolyfillURLPattern(input, baseURL);
}

/**
 * Install URLPattern only when the target realm does not provide a native
 * implementation. Importing CrossJS never patches globalThis.
 *
 * @param {typeof globalThis|object} [target]
 * @returns {{installed: string[]}}
 */
export function installURLPattern(target = globalThis) {
  if (typeof target.URLPattern === "function") return { installed: [] };
  target.URLPattern = PolyfillURLPattern;
  return { installed: ["URLPattern"] };
}
