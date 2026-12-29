/**
 * @module fetch-http
 * HTTP resolution: host-native Fetch first, optional external Undici second.
 */
import { resolveFetch, createFetchAdapter, getFetch } from "./fetch.js";
import { installHeaders, createHeaders } from "./headers.js";
import { getExternalUndiciFetch } from "./http-adapters.js";
import { cached } from "./resolver-cache.js";
import { isNode } from "./node-adapters.js";

export function httpSupport(target = globalThis) {
  return {
    fetch: typeof target.fetch === "function",
    Request: typeof target.Request === "function",
    Response: typeof target.Response === "function",
    Headers: typeof target.Headers === "function",
    WebSocket: typeof target.WebSocket === "function",
    externalUndiciFallback: isNode()
  };
}
export async function resolveHttpFetch(target = globalThis) {
  return cached(target, "http-fetch", async () => {
    if (typeof target.fetch === "function") {
      return {
        fetch: target.fetch.bind(target), source: "native",
        Request: target.Request, Response: target.Response,
        Headers: target.Headers, FormData: target.FormData, WebSocket: target.WebSocket
      };
    }
    if (isNode()) {
      try { return await getExternalUndiciFetch(); }
      catch { /* Optional peer dependency is deliberately not bundled. */ }
    }
    throw new Error(
      "No Fetch implementation available. Use a runtime with native Fetch " +
      "or install 'undici' as an optional dependency in Node."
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
export { resolveFetch, createFetchAdapter, getFetch, createHeaders };
