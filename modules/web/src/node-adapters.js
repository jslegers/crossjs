/**
 * Node.js environment adapters.
 * Detects the Node runtime and exposes thin shims that align Node globals
 * with the browser-oriented polyfill surface used elsewhere in the package.
 * Requires Node >= 18 for the built-in test/tooling baseline; many APIs
 * (fetch, streams, webcrypto, wasm) are already present in modern Node.
 */
export function isNode() {
  return (
    typeof process !== "undefined" &&
    process.versions != null &&
    process.versions.node != null
  );
}

/**
 * Return a consistent globalThis-like object that prefers Node's global
 * when running under Node.
 */
export function getRuntimeGlobal() {
  if (typeof globalThis !== "undefined") return globalThis;
  if (typeof global !== "undefined") return global;
  if (typeof window !== "undefined") return window;
  if (typeof self !== "undefined") return self;
  return {};
}

/**
 * Ensure common Web constructors are reachable from a single
 * object for adapter code that expects browser-like names.
 */
export function createNodeCompatGlobal(target = getRuntimeGlobal()) {
  const g = Object.create(null);
  const keys = [
    "fetch",
    "Request",
    "Response",
    "Headers",
    "ReadableStream",
    "WritableStream",
    "TransformStream",
    "Blob",
    "File",
    "FormData",
    "URL",
    "URLSearchParams",
    "URLPattern",
    "crypto",
    "WebAssembly",
    "TextEncoder",
    "TextDecoder",
    "AbortController",
    "AbortSignal",
    "structuredClone"
  ];
  for (const k of keys) {
    if (typeof target[k] !== "undefined") {
      g[k] = target[k];
    }
  }
  // Node often exposes crypto via require('node:crypto').webcrypto
  if (!g.crypto && isNode()) {
    try {
      // Dynamic import is async; for sync probe we only check the already-
      // present global. Callers that need the Node webcrypto should import
      // it themselves and pass the object.
    } catch {
      /* ignore */
    }
  }
  return Object.freeze(g);
}

/**
 * Simple environment report used by verification scripts and reports.
 */
export function runtimeReport(target = getRuntimeGlobal()) {
  return {
    isNode: isNode(),
    nodeVersion: isNode() ? process.versions.node : null,
    hasFetch: typeof target.fetch === "function",
    hasStreams: typeof target.ReadableStream === "function",
    hasWebCrypto: !!(target.crypto && target.crypto.subtle),
    hasWasm: !!(target.WebAssembly && target.WebAssembly.instantiate),
    hasURL: typeof target.URL === "function",
    hasURLPattern: typeof target.URLPattern === "function"
  };
}
