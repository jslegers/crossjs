/**
 * URL and URLPattern compatibility helpers.
 * Prefers platform URL / URLSearchParams / URLPattern. Provides construction
 * helpers and a minimal pattern matcher fallback only when URLPattern is absent
 * (very limited; not a full WHATWG URLPattern polyfill).
 */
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
 * Resolve a URLPattern constructor when available.
 */
export function getURLPattern(target = globalThis) {
  if (typeof target.URLPattern === "function") return target.URLPattern;
  throw new Error("URLPattern is unavailable");
}

/**
 * Create a URLPattern or fall back to a minimal pathname-only matcher.
 * The fallback only supports simple path strings (no groups, no wildcards beyond *).
 * Prefer the native implementation.
 */
export function createURLPattern(init, target = globalThis) {
  try {
    const URLPattern = getURLPattern(target);
    return new URLPattern(init);
  } catch {
    // Minimal fallback for basic path matching (not production-grade)
    const pathname = typeof init === "string" ? init : (init && init.pathname) || "/*";
    return {
      test(input) {
        const path = typeof input === "string" ? input : (input && input.pathname) || "";
        if (pathname === "/*" || pathname === "*") return true;
        if (pathname.endsWith("/*")) {
          const prefix = pathname.slice(0, -1);
          return path.startsWith(prefix) || path === prefix.slice(0, -1);
        }
        return path === pathname;
      },
      exec(input) {
        return this.test(input) ? { pathname: { input: typeof input === "string" ? input : input?.pathname } } : null;
      },
      isFallback: true
    };
  }
}

export function urlSupport(target = globalThis) {
  return {
    URL: typeof target.URL === "function",
    URLSearchParams: typeof target.URLSearchParams === "function",
    URLPattern: typeof target.URLPattern === "function"
  };
}
