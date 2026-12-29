/**
 * Playwright browser matrix: measure native Web APIs in-page and write bench JSON.
 */
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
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

const root = resolve(fileURLToPath(new URL("../../dist/browser/", import.meta.url)));
const mime = { ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json" };
const server = createServer((req, res) => {
  const file = resolve(root, "." + decodeURIComponent((req.url || "/").split("?")[0]));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
  if (!file.startsWith(root + sep) || ![".mjs", ".js", ".json"].includes(extname(file))) { res.writeHead(404); return res.end(); }
  try { res.writeHead(200, { "content-type": mime[extname(file)] }); res.end(readFileSync(file)); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const browser = await browserType.launch(project === "edge" ? { channel: "msedge" } : {});
const page = await browser.newPage();
await page.goto("http://127.0.0.1:" + server.address().port + "/browser.mjs");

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

  // Compare native browser APIs with CrossJS fallback implementations.
  const paired = [];
  async function pairedBench(name, nativeFn, fallbackModule, globalName, fallbackFn) {
    if (typeof globalThis[globalName] !== "function") return;
    const Native = globalThis[globalName];
    paired.push(bench("native." + name, nativeFn, 1000));
    try {
      globalThis[globalName] = undefined;
      const mod = await import(fallbackModule);
      if (mod.default && typeof mod.default.install === "function") mod.default.install(globalThis);
      if (typeof globalThis[globalName] !== "function") throw new Error("fallback did not install");
      const Fallback = globalThis[globalName];
      paired.push(bench("polyfill." + name, () => fallbackFn(Fallback), 1000));
    } catch (error) {
      paired.push({ name: "polyfill." + name, unavailable: error.message });
    } finally {
      globalThis[globalName] = Native;
    }
  }
  await pairedBench("text-encode", () => new TextEncoder().encode("CrossJS browser benchmark — Καλημέρα 🌍"),
    "/src/web/polyfills/text-encoding.mjs", "TextEncoder", F => new F().encode("CrossJS browser benchmark — Καλημέρα 🌍"));
  await pairedBench("abort-controller", () => { const c = new AbortController(); c.abort(); },
    "/src/web/polyfills/abort-controller.mjs", "AbortController", F => { const c = new F(); c.abort(); });
  benches.push(...paired);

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
await new Promise(ok => server.close(ok));
