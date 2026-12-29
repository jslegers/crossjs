/**
 * Automated compatibility report generator (Node environment).
 * Emits a JSON-friendly summary that can be consumed by CI or docs.
 * Real Chromium / Firefox / WebKit runs remain external (see browser-tests/).
 */
import { writeFile, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const manifest = require("../../compatibility.json");
import {
  runtimeReport,
  wasmSupport,
  webCryptoSupport,
  streamsSupport,
  urlSupport,
  resolveFetch
} from "../../modules/web/src/browser-apis.js";

const requestedNode = (process.argv.find(a => a.startsWith("--node-version=")) || "").split("=")[1] || process.versions.node.split(".")[0];
const report = {
  generatedAt: new Date().toISOString(),
  packageVersion: JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8")).version,
  runtime: "node", nodeVersion: process.version, nodeMajor: Number(requestedNode),
  environment: runtimeReport(),
  features: {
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
  },
  featureInventory: manifest.features.map(feature => ({
    id: feature.id, domain: feature.domain, implementationStatus: feature.status,
    runtimeAvailable: ({
      "web.fetch": report.features.fetch, "web.streams": report.features.streams,
      "web.text-encoding": report.features.textEncoding, "web.abort-controller": report.features.abortController,
      "web.url": report.features.url, "web.webcrypto": report.features.webcrypto,
      "web.wasm": report.features.wasm, "web.headers": report.features.headers,
      "web.blob": report.features.blob, "web.form-data": report.features.formData,
      "web.websocket": report.features.webSocket, "web.indexeddb": report.features.indexedDB
    })[feature.id] ?? null
  })),
  notes: [
    "Runtime availability is measured independently from the manifest implementation status.",
    "Adapters prefer native implementations and surface explicit errors when APIs are absent.",
    "Legacy-browser builds require an external bundler/transpiler (not certified in this package)."
  ]
};

const outPath = new URL("../../reports/compatibility-node" + requestedNode + ".json", import.meta.url);
await writeFile(outPath, JSON.stringify(report, null, 2) + "\n");
console.log("Wrote", outPath.pathname);
console.log(JSON.stringify(report, null, 2));
