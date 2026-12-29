/**
 * Playwright browser matrix: measure native Web APIs in-page and write bench JSON.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const project = (process.argv.find((a) => a.startsWith("--project=")) || "--project=chromium").split("=")[1];
const outDir = new URL("../../bench/web/out/", import.meta.url);
mkdirSync(outDir, { recursive: true });

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  console.warn("playwright not installed — writing stub results");
  const stub = {
    profile: "browser-native",
    browserChannel: project === 'edge' ? 'msedge' : project,
    runtime: "browser",
    project,
    at: new Date().toISOString(),
    error: "playwright not installed",
    benches: [],
    capability: {}
  };
  writeFileSync(new URL(`./${project}.json`, outDir), JSON.stringify(stub, null, 2));
  process.exit(0);
}

const browserType = project === 'edge' ? playwright.chromium : playwright[project];
if (!browserType) {
  console.error("Unknown project", project);
  process.exit(1);
}

const browser = await browserType.launch(project === 'edge' ? { channel: 'msedge' } : {});
const page = await browser.newPage();

const result = await page.evaluate(async () => {
  const benches = [];
  function bench(name, fn, iterations = 200) {
    for (let i = 0; i < 5; i++) fn();
    const t0 = performance.now();
    for (let i = 0; i < iterations; i++) fn();
    const ms = performance.now() - t0;
    return { name, iterations, totalMs: +ms.toFixed(3), perOpUs: +((ms / iterations) * 1000).toFixed(3) };
  }

  benches.push(
    bench("json-roundtrip", () => {
      JSON.parse(JSON.stringify({ a: 1, b: [1, 2, 3], c: { d: "x".repeat(64) } }));
    })
  );

  const wasmBytes = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x04, 0x01, 0x60, 0x00, 0x00, 0x03, 0x02,
    0x01, 0x00, 0x07, 0x05, 0x01, 0x01, 0x65, 0x00, 0x00, 0x0a, 0x04, 0x01, 0x02, 0x00, 0x0b
  ]);
  if (typeof WebAssembly !== "undefined") {
    benches.push(
      bench(
        "wasm-instantiate-empty",
        () => {
          new WebAssembly.Module(wasmBytes);
        },
        100
      )
    );
  }

  const capability = {
    fetch: typeof fetch === "function",
    webAssembly: typeof WebAssembly !== "undefined",
    webGpu: !!(navigator.gpu && typeof navigator.gpu.requestAdapter === "function"),
    userAgent: navigator.userAgent
  };

  return {
    profile: "browser-native",
    runtime: "browser",
    browserChannel: project === 'edge' ? 'msedge' : project,
    benches,
    capability
  };
});

result.project = project;
result.at = new Date().toISOString();
const path = new URL(`./${project}.json`, outDir);
writeFileSync(path, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
