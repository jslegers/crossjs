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

## WebAssembly and WebGPU decision (historical RC10 context)

The original RC10 performance decision intentionally avoided adding WebAssembly or WebGPU dependencies to optimize API glue, string scanning, typed-array allocation and byte-copying paths. That decision remains valid for those small compatibility operations: compilation, dispatch, staging and transfer costs can exceed the compute saved.

The broader CrossJS scope has since expanded. The repository now has numerical storage and NDArray foundations, ML/tensor helpers, GPU.js integration, WebGL and WebGPU host adapters, spatial indexes and numerical workloads. The current strategy is therefore **pluggable acceleration behind shared data and execution contracts**, not a blanket decision against GPU/WASM and not a claim that every kernel is accelerated.

- Keep JavaScript/native typed-array implementations as the portable correctness baseline.
- Use WebAssembly for measured CPU-bound kernels and SIMD where supported.
- Use WebGPU for sufficiently large, parallel compute workloads and device-resident data.
- Keep WebGL primarily for rendering and shader workloads; do not make it the general compute planner.
- Keep GPU.js as an optional compatibility provider rather than the canonical execution contract.
- Avoid mandatory native addons, eager device creation and per-operation upload/readback cycles.

Backend selection must account for supported operations and dtypes, workload size, device availability, memory location and transfer cost. No universal speedup is claimed; benchmark representative workloads on target runtimes and hardware. See the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) for the canonical backend, memory and planning contracts.

### Example local sample (Node v22.16.0)

One run of the checked-in benchmark measured the previous array-growth UTF-8 strategy at **12.35 ms** per 0.6 MB text input and the optimized fallback at **4.95 ms** (about **2.5× faster** in this microbenchmark). Native `TextEncoder` measured **1.09 ms**. The same run measured 1 MiB hex conversion at **4.01 ms** and 1 MiB Blob construction at **0.26 ms**. These are illustrative single-machine figures, not CI thresholds or browser guarantees; `reports/rc10-performance.json` records the run.


## Native-first loading audit (RC21)

The current root registries are not fully lazy. `src/index.cjs` requires the registered ES, Node and Web implementations at module evaluation time; `index.mjs` statically imports its compatibility implementations and integrated Web surface. Consequently, selecting one feature after importing the root entry cannot avoid the initial module graph evaluation.

The aggregate `src/util/index.cjs` similarly spreads exports from every utility module, including I/O and GPU helpers. Focused subpath imports (for example `crossjs/util/array`) avoid that aggregate cost and should be preferred when only a small surface is needed.

CrossJS now uses one registry source at `src/util/runtime/feature-registry.json` for feature metadata and generated CommonJS/ESM resolver artifacts. The root installer and lazy feature loader consume those generated artifacts. Preserve synchronous CommonJS behavior, and do not promise synchronous lazy ESM named exports: static ESM exports must be linked before module evaluation. The additive asynchronous resolver and generated lazy namespaces preserve the established synchronous entry points.

### Cold import benchmark

The performance benchmark now measures cold import time in fresh Node.js child processes for the CommonJS root, ESM root, aggregate utility entry and focused array utility entry. These are diagnostic measurements, not hard CI thresholds. Compare on the same runtime and hardware before and after each loading change.

## Lazy resolution implementation (next phase)

The feature-loading implementation follows a single registry source at `src/util/runtime/feature-registry.json`. The generator emits the CommonJS registry, ESM registry and static dynamic-import loader map. Both runtime resolvers consume those generated artifacts, so feature status, domains, module targets, global names and installer adapters no longer live in separate hand-maintained feature tables. This feature registry is distinct from the numerical `ComputeRegistry` described in the compute architecture: one resolves compatibility modules; the other matches explicitly registered compute handlers.

### CommonJS root

- Importing `crossjs` loads the registry and resolver only; feature implementation modules are not required until a compatibility export or selected installer is accessed.
- `detect()` and `capabilities()` use registry metadata and native property probes. They do not load fallback modules.
- `install()` and `installAsync()` check native capabilities before resolving fallback implementations. Existing native globals are retained.
- Root compatibility exports and `polyfills` remain enumerable, synchronous properties. Their getters resolve the corresponding implementation on first access.

### ESM contract

Synchronous named ESM exports cannot transparently defer their backing module imports until a later property read: the module graph must be linked before evaluation. To avoid breaking the established root exports, the existing `crossjs` ESM entry remains the synchronous compatibility surface.

The additive `crossjs/lazy` entry exposes cached asynchronous `loadFeature`, `loadFeatures` and `installFeature` operations. Its generated loader map contains literal dynamic-import closures, so importing the resolver does not evaluate the feature modules. Consumers needing a synchronous API and minimal startup should use the existing focused component subpaths.

### Utility aggregation

The CommonJS `crossjs/util` aggregate is now a Proxy-backed namespace using a generated export-to-module index. It preserves the flattened export names and spread-order collision behavior while loading only the module that owns the requested property. Enumerating keys does not load implementations.

The existing ESM `crossjs/util` aggregate retains its synchronous named exports. The new `crossjs/util/lazy` entry provides asynchronous module-level loading and selected-module aggregation without evaluating unrelated utility modules.

### Validation added

- Fresh-process tests assert that CommonJS root import and capability detection do not evaluate ES, Node or Web implementations.
- Native-feature installation tests assert that an already-present native feature does not load its fallback.
- Utility tests assert that enumeration remains complete, a selected utility loads its owning module, and unrelated GPU/I/O modules remain unloaded.
- ESM and CommonJS registry parity remains tested; ESM loader tests cover asynchronous module caching and installation.

Run `npm run test:generated`, `npm run test:runtime-features`, `npm run test:util`, `npm run test:esm` and `npm run bench:performance`. Browser CI should continue to run the existing Chromium/Firefox/WebKit compatibility suites. No cross-runtime speedup is claimed until CI and benchmark results are available on the target environments.


## GPU execution paths (WebGL, WebGPU and WebAssembly)

CrossJS keeps GPU execution opt-in. Importing the WebGL adapter does not create a
context, load a native addon, request a GPU device or modify globals.

- **WebGL:** `crossjs/web/webgl` uses the host canvas implementation first. In
  Node.js it can optionally load the BSD-2-Clause `gl` (headless-gl) package
  when the caller explicitly requests a context. The optional package is not
  installed or downloaded by CrossJS. Its current upstream release line
  requires Node.js 22+; CrossJS continues to support Node.js 18 when this
  optional backend is absent.
- **GPU.js:** the existing bundled GPU.js integration can select its GPU mode
  (`createGPU({ mode: 'gpu' })`), which uses supported WebGL paths and falls
  back according to GPU.js runtime capability. On Node, installing optional
  `gl` enables its headless WebGL context path where supported.
- **WebGPU:** use `resolveWebGpu()` / `requestWebGpuDevice()` to explicitly
  acquire a native browser or packaged Dawn device. Device creation is
  asynchronous and should be amortized across many dispatches.
- **WebAssembly:** CrossJS exposes native compile/instantiate helpers. WASM is
  useful for CPU-bound kernels only when a specialized module (ideally SIMD,
  and threads where the host permits them) exists. Merely having
  `WebAssembly` available does not accelerate ordinary JavaScript code.

For all three execution technologies, keep data resident in GPU/WASM memory
across batches where possible. Avoid per-call context/device creation,
synchronous GPU readback, repeated typed-array copies and tiny dispatches.
Small jobs should remain on native JavaScript/typed-array paths; the transfer,
compilation and dispatch costs can exceed the compute saved. No universal
speedup is claimed: benchmark representative input sizes on each target
runtime and hardware before selecting a backend.
