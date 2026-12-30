# Performance strategy

## RC10 changes

- **UTF-8 encoding:** `TextEncoder.encode()` now measures output size, allocates one exact `Uint8Array`, then writes bytes directly. It no longer grows a JavaScript number array and copies it into a typed array.
- **UTF-8 `encodeInto()`:** encodes directly into the caller's destination and does not allocate a temporary encoded array for every Unicode scalar. It still refuses to split a multi-byte scalar.
- **Streaming decode:** `TextDecoder` reads directly from the supplied `ArrayBufferView` when there is no pending partial sequence. It allocates a combined buffer only when it must join bytes retained from a previous streaming call.
- **Buffer string paths:** hex, ASCII/Latin-1 and UTF-16LE conversions use pre-sized typed arrays; hex parsing uses direct nibble conversion. String-created Buffers adopt their newly allocated byte array rather than copying it again. UTF-8 decoding reuses a decoder instance.
- **Blob construction:** parts are represented as views until the final Blob backing store is allocated. This avoids copying every part into an intermediate chunk and then copying the chunks a second time. The final copy still guarantees Blob immutability relative to caller-owned buffers.

## Benchmarking

Run `npm run bench:performance`. The benchmark warms up each operation and reports the median per-operation time across seven samples. It is a local microbenchmark, not a cross-browser performance guarantee. Run it on each target runtime and hardware class before drawing release-level conclusions.

The current benchmark includes native versus fallback UTF-8 encoding, 1 MiB hex conversion and 1 MiB Blob construction. Results are environment-dependent; the checked-in benchmark is intended to make regressions repeatable rather than assert fixed timing thresholds.

## WebAssembly and WebGPU decision

RC10 intentionally does **not** add a WebAssembly or WebGPU dependency:

- The current hot paths are API glue, string scanning, typed-array allocation and byte copying. WebAssembly would still need to cross the JS/Wasm boundary and share/copy memory; that cost is unlikely to pay off for small and medium calls without a measured hot kernel.
- WebGPU is asynchronous and device-backed. Initializing a device, staging data and copying results back is a poor fit for URL parsing, UTF-8 encoding, Buffer operations and Blob assembly. It is appropriate only for large, highly parallel numeric workloads with enough data to amortize those costs; CrossJS currently has no such workload.
- Prefer native platform implementations when available, and keep the pure-JavaScript implementation as the portable fallback. If profiling later identifies a stable CPU-heavy kernel (for example, compression, hashing or bulk transcoding), evaluate a separately loaded WASM module with feature detection and a tested JS fallback.

No speedup is claimed for WebAssembly or WebGPU because neither is used in this release.

### Example local sample (Node v22.16.0)

One run of the checked-in benchmark measured the previous array-growth UTF-8 strategy at **12.35 ms** per 0.6 MB text input and the optimized fallback at **4.95 ms** (about **2.5× faster** in this microbenchmark). Native `TextEncoder` measured **1.09 ms**. The same run measured 1 MiB hex conversion at **4.01 ms** and 1 MiB Blob construction at **0.26 ms**. These are illustrative single-machine figures, not CI thresholds or browser guarantees; `reports/rc10-performance.json` records the run.


## Native-first loading audit (RC21)

The current root registries are not fully lazy. `src/index.cjs` requires the registered ES, Node and Web implementations at module evaluation time; `index.mjs` statically imports its compatibility implementations and integrated Web surface. Consequently, selecting one feature after importing the root entry cannot avoid the initial module graph evaluation.

The aggregate `src/util/index.cjs` similarly spreads exports from every utility module, including I/O and GPU helpers. Focused subpath imports (for example `crossjs/util/array`) avoid that aggregate cost and should be preferred when only a small surface is needed.

CrossJS already has a cached feature loader in `src/util/runtime/feature-loader.cjs`. The next architectural step should converge the root installer and feature loader on one metadata registry and make feature selection drive module resolution. Preserve synchronous CommonJS behavior, and do not promise synchronous lazy ESM named exports: static ESM exports must be linked before module evaluation. An additive asynchronous resolver or generated lazy namespace is safer than silently changing the existing contract.

### Cold import benchmark

The performance benchmark now measures cold import time in fresh Node.js child processes for the CommonJS root, ESM root, aggregate utility entry and focused array utility entry. These are diagnostic measurements, not hard CI thresholds. Compare on the same runtime and hardware before and after each loading change.
