/**
 * Automated compatibility report generator (Node environment).
 * Emits a JSON-friendly summary that can be consumed by CI or docs.
 * Real Chromium / Firefox / WebKit runs remain external (see browser-tests/).
 */
import { writeFile } from "node:fs/promises";
import {
  runtimeReport,
  wasmSupport,
  webCryptoSupport,
  streamsSupport,
  urlSupport,
  resolveFetch
} from "../../modules/web/src/browser-apis.js";

const report = {
  generatedAt: new Date().toISOString(),
  packageVersion: "1.0.0-rc.17",
  environment: runtimeReport(),
  features: {
    fetch: resolveFetch().isSupported,
    streams: streamsSupport(),
    webcrypto: webCryptoSupport(),
    url: urlSupport(),
    wasm: wasmSupport()
  },
  notes: [
    "This report is produced under Node.js. Browser matrix results must be collected separately via browser-tests/ runners.",
    "Adapters prefer native implementations and surface explicit errors when APIs are absent.",
    "Legacy-browser builds require an external bundler/transpiler (not certified in this package)."
  ]
};

const outPath = new URL("../../reports/web-compat-report.json", import.meta.url);
await writeFile(outPath, JSON.stringify(report, null, 2) + "\n");
console.log("Wrote", outPath.pathname);
console.log(JSON.stringify(report, null, 2));
