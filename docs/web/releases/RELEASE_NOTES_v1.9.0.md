# v1.9.0 — CI matrix & performance comparison

- GitHub Actions: baseline Node (no Dawn/Wasmtime CLI) **and** optional-natives Node
- Browser jobs: Chromium / Firefox / WebKit native benches via Playwright
- `benchmarks/compare.mjs`, `summarize-ci.mjs`, `browser-tests/run-matrix.mjs`
- See `docs/CI.md`
