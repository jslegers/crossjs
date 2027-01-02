/**
 * @deprecated Compatibility aliases for the former bundled Undici adapter.
 * CrossJS no longer loads external Undici JavaScript at runtime.
 */
export {
  loadExternalUndici as loadVendoredUndici,
  getExternalUndiciFetch as getUndiciFetch,
  getExternalUndiciWebSocket as getUndiciWebSocket,
  resetExternalUndiciCache as _resetUndiciCache
} from "./http-adapters.js";
