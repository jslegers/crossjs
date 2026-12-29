/**
 * @module websocket
 * WebSocket resolution — native first, then vendored undici (cached).
 */
import { getUndiciWebSocket } from "./undici-vendor.js";
import { cached } from "./resolver-cache.js";

export function webSocketSupport(target = globalThis) {
  return {
    WebSocket: typeof target.WebSocket === "function",
    platform: typeof target.WebSocket === "function" ? "native" : "none",
    undiciVendored: true
  };
}

export async function resolveWebSocket(target = globalThis) {
  return cached(target, "websocket", async () => {
    if (typeof target.WebSocket === "function") {
      return { WebSocket: target.WebSocket, source: "native" };
    }
    try {
      return await getUndiciWebSocket();
    } catch {
      /* */
    }
    try {
      const undici = await import("undici");
      if (typeof undici.WebSocket === "function") {
        return { WebSocket: undici.WebSocket, source: "undici-external" };
      }
    } catch {
      /* */
    }
    throw new Error(
      "WebSocket unavailable. Supported: browsers, Deno, Node 22+ native, " +
        "or vendored undici on Node (bundled in this package)."
    );
  });
}

export function getWebSocket(target = globalThis) {
  if (typeof target.WebSocket === "function") return target.WebSocket;
  throw new Error("WebSocket global missing; use await resolveWebSocket()");
}

export function installWebSocket(target = globalThis) {
  if (typeof target.WebSocket === "function") return { installed: [] };
  return {
    installed: [],
    note: "Use ensurePlatform() or resolveWebSocket() to bind vendored undici on Node"
  };
}
