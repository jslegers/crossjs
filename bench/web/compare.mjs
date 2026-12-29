/**
 * Performance smoke: baseline (no optional Dawn/Wasmtime) vs with-natives.
 * Writes JSON under benchmarks/out/ for CI aggregation.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { createHash } from "node:crypto";

const profile = (process.argv.find((a) => a.startsWith("--profile=")) || "--profile=baseline").split("=")[1];
const outDir = new URL("./out/", import.meta.url);
mkdirSync(outDir, { recursive: true });

function bench(name, fn, iterations = 200) {
  // warmup
  for (let i = 0; i < 10; i++) fn();
  const t0 = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const ms = performance.now() - t0;
  return { name, iterations, totalMs: +ms.toFixed(3), perOpUs: +((ms / iterations) * 1000).toFixed(3) };
}

const results = {
  profile,
  runtime: "node",
  node: process.version,
  platform: process.platform,
  at: new Date().toISOString(),
  benches: [],
  capability: {}
};

// Capability probes
const { webGpuSupport, tryLoadDawn, wasmtimeSupport, resolveWasmEngine, createAbortController, createHeaders, createTextEncoder } = await import(
  "../../modules/web/src/browser-apis.js"
);
results.capability.webGpu = webGpuSupport();
results.capability.dawn = await tryLoadDawn();
results.capability.wasm = wasmtimeSupport();
results.capability.wasmEngine = await resolveWasmEngine();

// CPU benches (always available)
results.benches.push(
  bench("sha256-1kb", () => {
    createHash("sha256").update(Buffer.alloc(1024, 7)).digest();
  })
);

results.benches.push(
  bench("json-roundtrip", () => {
    JSON.parse(JSON.stringify({ a: 1, b: [1, 2, 3], c: { d: "x".repeat(64) } }));
  })
);

// Host WebAssembly instantiate (minimal module)
const wasmBytes = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x04, 0x01, 0x60, 0x00, 0x00, 0x03, 0x02,
  0x01, 0x00, 0x07, 0x05, 0x01, 0x01, 0x65, 0x00, 0x00, 0x0a, 0x04, 0x01, 0x02, 0x00, 0x0b
]);
if (typeof WebAssembly !== "undefined") {
  results.benches.push(
    bench(
      "wasm-instantiate-empty",
      () => {
        new WebAssembly.Module(wasmBytes);
      },
      100
    )
  );
}

// Fetch resolve path
const { resolveHttpFetch } = await import("../../modules/web/src/browser-apis.js");
const http = await resolveHttpFetch();
results.capability.fetchSource = http.source;
results.benches.push(
  bench(
    "resolveHttpFetch-cached",
    () => {
      /* already resolved; measure bind cost */
      void http.fetch;
    },
    1000
  )
);

// Paired native/polyfill microbenchmarks; fallback functions are called directly.
const NativeTextEncoder = globalThis.TextEncoder;
if (typeof NativeTextEncoder === 'function') {
  const sample = 'CrossJS UTF-8 benchmark — Καλημέρα 🌍';
  results.benches.push(bench('native.text-encode', () => new NativeTextEncoder().encode(sample), 1000));
  try { globalThis.TextEncoder = undefined; const fallback = createTextEncoder(); results.benches.push(bench('polyfill.text-encode', () => fallback.encode(sample), 1000)); }
  finally { globalThis.TextEncoder = NativeTextEncoder; }
}
if (typeof globalThis.Headers === 'function') {
  results.benches.push(bench('native.headers-create-set-get', () => { const h = new Headers({ accept: 'application/json' }); h.set('x-crossjs', '1'); h.get('accept'); }, 1000));
  results.benches.push(bench('polyfill.headers-create-set-get', () => { const h = createHeaders({ accept: 'application/json' }); h.set('x-crossjs', '1'); h.get('accept'); }, 1000));
}
if (typeof globalThis.AbortController === 'function') {
  results.benches.push(bench('native.abort-controller', () => { const c = new AbortController(); c.abort(); }, 1000));
  results.benches.push(bench('polyfill.abort-controller', () => { const c = createAbortController(); c.abort(); }, 1000));
}

const file = new URL(`./out/node-${profile}-${process.version.replace(/\W/g, "_")}.json`, import.meta.url);
writeFileSync(file, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
console.log("wrote", file.pathname);
