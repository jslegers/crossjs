/**
 * @module websocket
 * WebSocket resolution — native first, vendored Undici fallback on supported Node versions.
 */
import { getExternalUndiciWebSocket } from "./http-adapters.js";
import { cached } from "./resolver-cache.js";
import { isNode } from "./node-adapters.js";

export function webSocketSupport(target = globalThis) {
  return {
    WebSocket: typeof target.WebSocket === "function",
    platform: typeof target.WebSocket === "function" ? "native" : "none",
    externalUndiciFallback: isNode()
  };
}
export async function resolveWebSocket(target = globalThis) {
  return cached(target, "websocket", async () => {
    if (typeof target.WebSocket === "function") return { WebSocket: target.WebSocket, source: "native" };
    if (isNode()) {
      try { return await getExternalUndiciWebSocket(); }
      catch { /* Optional peer dependency is deliberately not bundled. */ }
    }
    throw new Error(
      "WebSocket unavailable. Use a runtime with native WebSocket or " +
      "use the vendored Undici fallback (Node.js 18.17 or newer)."
    );
  });
}
export function getWebSocket(target = globalThis) {
  if (typeof target.WebSocket === "function") return target.WebSocket;
  throw new Error("WebSocket global missing; use await resolveWebSocket()");
}
export function installWebSocket(target = globalThis) {
  if (typeof target.WebSocket === "function") return { installed: [] };
  return { installed: [], note: "Use ensurePlatform() or resolveWebSocket(); Node fallback uses vendored Undici 6.21.3 and requires Node.js 18.17 or newer." };
}
