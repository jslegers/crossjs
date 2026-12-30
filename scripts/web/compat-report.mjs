/**
 * Per-Node compatibility and feature-inventory report.
 */
import { writeFile, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import {
  runtimeReport, wasmSupport, webCryptoSupport, streamsSupport, urlSupport, resolveFetch, resolveWebRTC
} from "../../src/web/browser-apis.js";

const require = createRequire(import.meta.url);
const manifest = require("../../compatibility.json");
const requestedNode = (process.argv.find(a => a.startsWith("--node-version=")) || "").split("=")[1] || process.versions.node.split(".")[0];
let webRTC = typeof globalThis.RTCPeerConnection === "function";
if (!webRTC && Number.parseInt(process.versions.node.split(".")[0], 10) >= 20) {
  try { webRTC = Boolean(await resolveWebRTC()); } catch { webRTC = false; }
}
const features = {
  webRTC,
  fetch: resolveFetch().isSupported,
  streams: streamsSupport(),
  webcrypto: webCryptoSupport(),
  url: urlSupport(),
  wasm: wasmSupport(),
  textEncoding: typeof TextEncoder === "function" && typeof TextDecoder === "function",
  abortController: typeof AbortController === "function",
  headers: typeof Headers === "function",
  blob: typeof Blob === "function",
  formData: typeof FormData === "function",
  webSocket: typeof WebSocket === "function",
  indexedDB: typeof indexedDB !== "undefined"
};
const runtimeAvailability = {
  "web.fetch": features.fetch, "web.streams": features.streams,
  "web.text-encoding": features.textEncoding, "web.abort-controller": features.abortController,
  "web.url": features.url, "web.webcrypto": features.webcrypto,
  "web.wasm": features.wasm, "web.headers": features.headers,
  "web.blob": features.blob, "web.form-data": features.formData,
  "web.websocket": features.webSocket, "web.indexeddb": features.indexedDB,
  "web.webrtc": features.webRTC
};
const report = {
  generatedAt: new Date().toISOString(),
  packageVersion: JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8")).version,
  runtime: "node", nodeVersion: process.version, nodeMajor: Number(requestedNode),
  environment: runtimeReport(),
  features,
  featureInventory: manifest.features.map(feature => ({
    id: feature.id, domain: feature.domain, implementationStatus: feature.status,
    runtimeAvailable: runtimeAvailability[feature.id] ?? null
  })),
  notes: ["Runtime availability is measured independently from the manifest implementation status."]
};
const outPath = new URL("../../reports/compatibility-node" + requestedNode + ".json", import.meta.url);
await writeFile(outPath, JSON.stringify(report, null, 2) + "\n");
console.log("Wrote", outPath.pathname);
