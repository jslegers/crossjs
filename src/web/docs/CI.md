# Continuous integration

## Matrix

| Job | Purpose |
|-----|---------|
| **node-baseline** | Node 18/20/22/24 **without** optional `webgpu` (Dawn) or Wasmtime CLI. Host Wasm + vendored undici only. |
| **node-native-optional** | Node 20/22/24 **with** best-effort install of `webgpu` and Wasmtime CLI. |
| **browser-native** | Chromium / Firefox / WebKit via Playwright — measure **native** browser APIs. |
| **compare-report** | Aggregate bench JSON → `bench/web/out/summary.md`. |

Note: Node always includes engine `WebAssembly`; “without WebAssembly installed” means **without optional Wasmtime CLI / Dawn**, not without host Wasm.

## Local

```bash
npm test
node bench/web/compare.mjs --profile=baseline
# optional:
npm install webgpu   # Dawn
node bench/web/compare.mjs --profile=with-natives
npx playwright install chromium
node browser-tests/web/run-matrix.mjs --project=chromium
node bench/web/summarize-ci.mjs bench/web/out
```

## Interpreting performance

- Browser rows are the **native** reference (`fetch`, `WebAssembly.Module`, `navigator.gpu` when present).
- Node baseline is CrossJS + host Wasm + vendored undici.
- Node with-natives shows impact of optional Dawn / Wasmtime when the runner can install them.
