/**
 * Full WHATWG URLPattern implementation backed by the vendored
 * urlpattern-polyfill package (MIT).
 *
 * @module urlpattern-full
 */
import { URLPattern as VendoredURLPattern } from "../../vendor/node_modules/urlpattern-polyfill/dist/urlpattern.js";

export { VendoredURLPattern as URLPattern };

/**
 * Construct a standards-oriented URLPattern instance.
 * Kept under the historical CrossJS helper name for API compatibility.
 *
 * @param {string|object} input
 * @param {string} [baseURL]
 * @returns {InstanceType<typeof VendoredURLPattern>}
 */
export function createURLPatternFull(input = {}, baseURL) {
  return new VendoredURLPattern(input, baseURL);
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
  target.URLPattern = VendoredURLPattern;
  return { installed: ["URLPattern"] };
}
