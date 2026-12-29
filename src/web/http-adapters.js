/**
 * Optional Node HTTP adapters.
 * CrossJS owns its Web API behavior. Network transports are host-native first;
 * Undici is an optional external adapter and is never bundled.
 */
import { isNode } from "./node-adapters.js";
const importUndici = () => import("undici");
const cache = new WeakMap();
const pending = new WeakMap();

export async function loadExternalUndici(importer = importUndici) {
  if (!isNode()) return { module: null, source: null, error: "External Undici is Node-only" };
  if (cache.has(importer)) return cache.get(importer);
  if (pending.has(importer)) return pending.get(importer);
  const request = Promise.resolve().then(importer).then(module => {
    const result = { module, source: "external-undici" };
    cache.set(importer, result);
    pending.delete(importer);
    return result;
  }).catch(error => {
    pending.delete(importer);
    return { module: null, source: null, error: error?.message || String(error) };
  });
  pending.set(importer, request);
  return request;
}
export async function getExternalUndiciFetch(importer = importUndici) {
  const { module, source, error } = await loadExternalUndici(importer);
  if (!module || typeof module.fetch !== "function") throw new Error(error || "Optional external undici.fetch is unavailable");
  return {
    fetch: module.fetch.bind(module), Request: module.Request, Response: module.Response,
    Headers: module.Headers, FormData: module.FormData, WebSocket: module.WebSocket,
    EventSource: module.EventSource, source
  };
}
export async function getExternalUndiciWebSocket(importer = importUndici) {
  const { module, source, error } = await loadExternalUndici(importer);
  if (!module || typeof module.WebSocket !== "function") throw new Error(error || "Optional external undici.WebSocket is unavailable");
  return { WebSocket: module.WebSocket, source };
}
export function resetExternalUndiciCache(importer = importUndici) {
  cache.delete(importer);
  pending.delete(importer);
}
