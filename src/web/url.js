/**
 * URL and URLPattern compatibility helpers.
 * Prefer native constructors and fall back to CrossJS's library-owned
 * standards-oriented URLPattern implementation.
 */
import { URLPattern as PolyfillURLPattern } from "./urlpattern-full.js";

export function createURL(input, base, target = globalThis) {
  if (typeof target.URL !== "function") {
    throw new Error("URL constructor is unavailable");
  }
  return base !== undefined ? new target.URL(input, base) : new target.URL(input);
}

export function createURLSearchParams(init, target = globalThis) {
  if (typeof target.URLSearchParams !== "function") {
    throw new Error("URLSearchParams is unavailable");
  }
  return new target.URLSearchParams(init);
}

/**
 * Resolve the native URLPattern constructor when present, otherwise the
 * bundled CrossJS polyfill. This does not mutate the supplied target.
 */
export function getURLPattern(target = globalThis) {
  return typeof target.URLPattern === "function"
    ? target.URLPattern
    : PolyfillURLPattern;
}

/**
 * Create a URLPattern using the native implementation when available and
 * the library-owned polyfill otherwise. Constructor errors are deliberately
 * propagated instead of silently degrading to a weaker matcher.
 */
export function createURLPattern(init, target = globalThis) {
  const URLPattern = getURLPattern(target);
  return new URLPattern(init);
}

export function urlSupport(target = globalThis) {
  return {
    URL: typeof target.URL === "function",
    URLSearchParams: typeof target.URLSearchParams === "function",
    URLPattern:
      typeof target.URLPattern === "function" ||
      typeof PolyfillURLPattern === "function"
  };
}
