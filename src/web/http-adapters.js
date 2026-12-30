/**
 * Optional Node HTTP adapters.
 * CrossJS owns its Web API behavior. Network transports are host-native first;
 * Undici is vendored locally and loaded only when the Node adapter is requested.
 */
import { isNode } from "./node-adapters.js";
import { createOptionalLoader } from "../util/optional-import.mjs";
const importUndici = () => import("../../vendor/node_modules/undici/index.js");
const undici = createOptionalLoader(module => ({ module, source: "vendored-undici" }));

export async function loadExternalUndici(importer = importUndici) {
  if (!isNode()) return { module: null, source: null, error: "Vendored Undici is Node-only" };
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 18 || (major === 18 && minor < 17)) {
    return { module: null, source: null, error: "Vendored Undici 6.21.3 requires Node.js 18.17 or newer" };
  }
  return undici.load(importer);
}
export async function getExternalUndiciFetch(importer = importUndici) {
  const { module, source, error } = await loadExternalUndici(importer);
  if (!module || typeof module.fetch !== "function") throw new Error(error || "Vendored undici.fetch is unavailable");
  return {
    fetch: module.fetch.bind(module), Request: module.Request, Response: module.Response,
    Headers: module.Headers, FormData: module.FormData, WebSocket: module.WebSocket,
    EventSource: module.EventSource, source
  };
}
export async function getExternalUndiciWebSocket(importer = importUndici) {
  const { module, source, error } = await loadExternalUndici(importer);
  if (!module || typeof module.WebSocket !== "function") throw new Error(error || "Vendored undici.WebSocket is unavailable");
  return { WebSocket: module.WebSocket, source };
}
export function resetExternalUndiciCache(importer = importUndici) {
  undici.forget(importer);
}
