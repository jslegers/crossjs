/**
 * Optional Node HTTP adapters.
 * CrossJS owns its Web API behavior. Network transports are host-native first;
 * Undici is loaded as an optional peer provider.
 */
import { isNode } from "./node-adapters.js";
import { createOptionalLoader } from "../util/optional-import.mjs";
const undiciSpecifier = "undici";
const importUndici = () => import(undiciSpecifier);
const undici = createOptionalLoader(module => ({ module, source: "optional-undici-peer" }));

export async function loadExternalUndici(importer = importUndici) {
  if (!isNode()) return { module: null, source: null, error: "Undici peer provider is Node-only" };
  return undici.load(importer);
}
export async function getExternalUndiciFetch(importer = importUndici) {
  const { module, source, error } = await loadExternalUndici(importer);
  if (!module || typeof module.fetch !== "function") throw new Error(error || "Optional undici.fetch peer is unavailable");
  return {
    fetch: module.fetch.bind(module), Request: module.Request, Response: module.Response,
    Headers: module.Headers, FormData: module.FormData, WebSocket: module.WebSocket,
    EventSource: module.EventSource, source
  };
}
export async function getExternalUndiciWebSocket(importer = importUndici) {
  const { module, source, error } = await loadExternalUndici(importer);
  if (!module || typeof module.WebSocket !== "function") throw new Error(error || "Optional undici.WebSocket peer is unavailable");
  return { WebSocket: module.WebSocket, source };
}
export function resetExternalUndiciCache(importer = importUndici) {
  undici.forget(importer);
}
