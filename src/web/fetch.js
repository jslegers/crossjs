/**
 * Fetch compatibility helpers.
 * Prefers platform global `fetch`. Pairs with headers.js polyfill when needed.
 * Does not re-implement the full HTTP stack or CORS rules.
 */
import { createHeaders, installHeaders } from "./headers.js";

export function getFetch(target = globalThis) {
  if (typeof target.fetch === "function") return target.fetch.bind(target);
  throw new Error(
    "Fetch is unavailable in this environment. " +
      "Use Node 18+, a modern browser, Deno, or a dedicated fetch polyfill " +
      "(e.g. the vendored Undici fallback on supported Node versions). Native Fetch remains preferred."
  );
}

export function createFetchAdapter(fetchImpl) {
  if (typeof fetchImpl !== "function") {
    throw new TypeError("fetch implementation required");
  }
  return Object.freeze({
    fetch: (input, init) => fetchImpl(input, init),
    isSupported: true
  });
}

export function resolveFetch(target = globalThis) {
  try {
    return createFetchAdapter(getFetch(target));
  } catch {
    return Object.freeze({
      fetch: () => Promise.reject(new Error("Fetch is unavailable")),
      isSupported: false
    });
  }
}

/**
 * Ensure Headers exists (polyfill) then return fetch adapter.
 * Still requires a real fetch implementation for network I/O.
 */
export function resolveFetchWithHeaders(target = globalThis) {
  installHeaders(target);
  return resolveFetch(target);
}

export { createHeaders };
