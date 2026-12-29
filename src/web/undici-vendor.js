/**
 * @module undici-vendor
 * Lazy-load vendored undici (Node only). Cached after first successful import.
 */
import { isNode } from "./node-adapters.js";

/** @type {{ module: object, source: string } | null} */
let _cache = null;
/** @type {Promise<{ module: object, source: string } | { module: null, source: null, error: string }> | null} */
let _pending = null;

/**
 * Load vendored undici once; concurrent callers share the same promise.
 */
export async function loadVendoredUndici() {
  if (_cache) return _cache;
  if (_pending) return _pending;
  if (!isNode()) {
    return { module: null, source: null, error: "undici is Node-only" };
  }
  _pending = import("./vendor/undici/index.js")
    .then((mod) => {
      _cache = { module: mod, source: "vendored-undici" };
      _pending = null;
      return _cache;
    })
    .catch((e) => {
      _pending = null;
      return { module: null, source: null, error: e.message };
    });
  return _pending;
}

export async function getUndiciFetch() {
  const { module, source, error } = await loadVendoredUndici();
  if (!module || typeof module.fetch !== "function") {
    throw new Error(error || "vendored undici.fetch unavailable");
  }
  return {
    fetch: module.fetch.bind(module),
    Request: module.Request,
    Response: module.Response,
    Headers: module.Headers,
    FormData: module.FormData,
    WebSocket: module.WebSocket,
    EventSource: module.EventSource,
    source
  };
}

export async function getUndiciWebSocket() {
  const { module, source, error } = await loadVendoredUndici();
  if (!module || typeof module.WebSocket !== "function") {
    throw new Error(error || "vendored undici.WebSocket unavailable");
  }
  return { WebSocket: module.WebSocket, source };
}

/** Test helper: clear cache */
export function _resetUndiciCache() {
  _cache = null;
  _pending = null;
}
