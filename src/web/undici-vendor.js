/**
 * @deprecated Compatibility aliases for the former bundled Undici adapter.
 * Install "undici" as an optional dependency to use the Node fallback.
 */
export {
  loadExternalUndici as loadVendoredUndici,
  getExternalUndiciFetch as getUndiciFetch,
  getExternalUndiciWebSocket as getUndiciWebSocket,
  resetExternalUndiciCache as _resetUndiciCache
} from "./http-adapters.js";
