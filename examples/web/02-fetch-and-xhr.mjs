/**
 * Sample: resolve fetch (native or vendored undici) and use XHR polyfill.
 */
import {
  resolveHttpFetch,
  createXMLHttpRequest,
  installXHR
} from "../../modules/web/src/browser-apis.js";

const http = await resolveHttpFetch();
console.log("fetch source:", http.source);

// Lightweight request (may fail offline — demonstrates API shape)
try {
  const res = await http.fetch("https://example.com", { method: "HEAD" });
  console.log("HEAD example.com status:", res.status);
} catch (e) {
  console.log("fetch demo skipped:", e.message);
}

installXHR(globalThis);
const XHR = createXMLHttpRequest(http.fetch);
const xhr = new XHR();
xhr.open("GET", "https://example.com");
xhr.onload = () => console.log("XHR status:", xhr.status, "len:", xhr.responseText?.length);
xhr.onerror = (e) => console.log("XHR error (expected offline):", e?.message || e);
xhr.send();
