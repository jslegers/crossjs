/**
 * Optional Node HTTP adapters.
 * CrossJS owns its Web API behavior. Network transports are host-native first;
 * Undici is an optional external adapter and is never bundled.
 */
import { isNode } from "./node-adapters.js";
import { createOptionalLoader } from "../util/optional-import.mjs";
const importUndici = () => import("undici");
const undici = createOptionalLoader(module => ({ module, source: "external-undici" }));

export async function loadExternalUndici(importer = importUndici) {
  if (!isNode()) return { module: null, source: null, error: "External Undici is Node-only" };
  return undici.load(importer);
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
  undici.forget(importer);
}
