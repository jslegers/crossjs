/**
 * @deprecated Compatibility aliases for the former bundled Undici adapter.
 * Uses the locally vendored Undici package for the Node fallback; no consumer install is required.
 */
export {
  loadExternalUndici as loadVendoredUndici,
  getExternalUndiciFetch as getUndiciFetch,
  getExternalUndiciWebSocket as getUndiciWebSocket,
  resetExternalUndiciCache as _resetUndiciCache
} from "./http-adapters.js";
