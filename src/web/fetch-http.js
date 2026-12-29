/**
 * @module fetch-http
 * HTTP resolution with shared resolver cache — native first, then vendored undici.
 */
import { resolveFetch, createFetchAdapter, getFetch } from "./fetch.js";
import { installHeaders, createHeaders } from "./headers.js";
import { getUndiciFetch, loadVendoredUndici } from "./undici-vendor.js";
import { cached } from "./resolver-cache.js";

export function httpSupport(target = globalThis) {
  return {
    fetch: typeof target.fetch === "function",
    Request: typeof target.Request === "function",
    Response: typeof target.Response === "function",
    Headers: typeof target.Headers === "function",
    WebSocket: typeof target.WebSocket === "function",
    undiciVendored: true
  };
}

export async function resolveHttpFetch(target = globalThis) {
  return cached(target, "http-fetch", async () => {
    if (typeof target.fetch === "function") {
      return {
        fetch: target.fetch.bind(target),
        source: "native",
        Request: target.Request,
        Response: target.Response,
        Headers: target.Headers
      };
    }
    try {
      return await getUndiciFetch();
    } catch {
      /* */
    }
    try {
      const undici = await import("undici");
      if (typeof undici.fetch === "function") {
        return {
          fetch: undici.fetch.bind(undici),
          source: "undici-external",
          Request: undici.Request,
          Response: undici.Response,
          Headers: undici.Headers,
          WebSocket: undici.WebSocket
        };
      }
    } catch {
      /* */
    }
    throw new Error(
      "No Fetch implementation available. Use Node 18+, a browser, Deno, or vendored undici on Node."
    );
  });
}

export async function ensureHttp(target = globalThis) {
  installHeaders(target);
  const http = await resolveHttpFetch(target);
  if (typeof target.fetch !== "function" && http.fetch) target.fetch = http.fetch;
  if (http.Request && typeof target.Request !== "function") target.Request = http.Request;
  if (http.Response && typeof target.Response !== "function") target.Response = http.Response;
  if (http.WebSocket && typeof target.WebSocket !== "function") target.WebSocket = http.WebSocket;
  if (http.Headers && typeof target.Headers !== "function") target.Headers = http.Headers;
  if (http.FormData && typeof target.FormData !== "function") target.FormData = http.FormData;
  return http;
}

export { resolveFetch, createFetchAdapter, getFetch, createHeaders, loadVendoredUndici };
