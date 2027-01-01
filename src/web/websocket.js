/**
 * @module websocket
 * WebSocket resolution — native first, optional Undici peer fallback when supplied.
 */
import { cached } from "./resolver-cache.js";

export function webSocketSupport(target = globalThis) {
  return {
    WebSocket: typeof target.WebSocket === "function",
    platform: typeof target.WebSocket === "function" ? "native" : "none",
    externalUndiciFallback: false
  };
}
export async function resolveWebSocket(target = globalThis) {
  return cached(target, "websocket", async () => {
    if (typeof target.WebSocket === "function") return { WebSocket: target.WebSocket, source: "native" };
    throw new Error(
      "WebSocket unavailable. CrossJS requires a host-native WebSocket provider."
    );
  });
}
export function getWebSocket(target = globalThis) {
  if (typeof target.WebSocket === "function") return target.WebSocket;
  throw new Error("WebSocket global missing; use await resolveWebSocket()");
}
export function installWebSocket(target = globalThis) {
  if (typeof target.WebSocket === "function") return { installed: [] };
  return { installed: [], note: "Use ensurePlatform() or resolveWebSocket(); Node fallback requires optional 'undici'." };
}
