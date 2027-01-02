/**
 * Deprecated Undici adapter compatibility surface.
 *
 * CrossJS no longer loads external Undici JavaScript at runtime. HTTP and
 * WebSocket resolution use host-native APIs only; missing capabilities are
 * reported explicitly by their resolvers.
 */
const REMOVED_PROVIDER_ERROR =
  "External Undici loading is disabled by CrossJS; use a host-native Fetch or WebSocket provider.";

export async function loadExternalUndici() {
  return { module: null, source: null, error: REMOVED_PROVIDER_ERROR };
}
export async function getExternalUndiciFetch() {
  throw new Error(REMOVED_PROVIDER_ERROR);
}
export async function getExternalUndiciWebSocket() {
  throw new Error(REMOVED_PROVIDER_ERROR);
}
export function resetExternalUndiciCache() {
  // Kept as a no-op for deprecated compatibility aliases.
}
