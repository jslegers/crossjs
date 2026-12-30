# Third-party acknowledgements

## Vendored and internalized (shipped in this package)

### Undici 6.21.3 — https://github.com/nodejs/undici
- **License:** MIT
- **Location:** `vendor/node_modules/undici/`
- **Used for:** Node.js HTTP adapters and the embedded llhttp WASM implementation.
- The complete package source and license are retained under the vendor directory and loaded directly by CrossJS.

### Dawn Node WebGPU 0.6.2 — https://github.com/dawn-gpu/node-webgpu
- **Wrapper license:** BSD-3-Clause (Dawn & Tint Authors)
- **Wrapper location:** `src/web/webgpu/node.mjs`
- **Native artifacts:** `binaries/webgpu/dist/`
- The Node wrapper and GPUDevice buffer-unmapping patch are internalized. The five pinned platform binaries are fetched and hash/size-verified during package creation, then shipped in the package. Installation and runtime never download or compile binaries; GPU drivers and the host graphics stack remain system requirements.

### GPU.js 2.24.2 — https://github.com/gpujs/gpu.js
- **License:** MIT
- **Location:** `src/util/gpu/vendor.cjs`
- **Used for:** Bundled GPU compute kernels with CPU, WebGL, WebGL2, WebGPU and WebAssembly backends where supported by the host.
- The runtime is loaded from CrossJS source; no consumer-installed `gpu.js` package is required.

### gpu-mock.js 1.4.1 — https://github.com/gpujs/gpu-mock.js
- **License:** MIT
- **Location:** Incorporated into `src/util/gpu.cjs`
- **Used for:** Deterministic CPU-backed mock kernels compatible with the GPU.js kernel API.

### Destructible 7.0.0-alpha.72 — https://github.com/bigeasy/destructible
- **License:** MIT
- **Location:** `src/util/destructible/`
- **Used for:** Structured asynchronous lifecycle, cancellation and cleanup coordination.
- Its runtime helper closure (Interrupt, Perhaps, Extant, Nop, Keyify, sprintf-js and stacktrace-parser) is copied under the private implementation directory with upstream license notices retained. It is exposed through the Node-only `crossjs/util/destructible` subpath and is not loaded by the browser-safe util aggregate.

## Not yet internalized

### IndexedDB — https://github.com/bigeasy/indexeddb
- **Package:** `indexeddb` 0.0.1
- **License:** MIT
- **Used for:** Optional persistent Node.js IndexedDB-compatible backend. Browser environments continue to use native IndexedDB.
- The Node adapter still resolves the `indexeddb` package through its injected importer. Its lifecycle manager is now bundled Destructible; consumers no longer need to install `destructible`.

### B-tree / Strata — https://github.com/bigeasy/strata
- **Package:** `b-tree` 2.0.0-alpha.128
- **License:** MIT
- **Location:** `vendor/node_modules/b-tree/`
- This is a Node.js filesystem-backed storage engine with 14 direct runtime dependencies and a larger transitive closure. It remains in the vendor tree pending a dedicated dependency, licensing and API audit; if exposed, it should use a Node-only package subpath rather than the cross-platform util aggregate.

## Native or development-only requirements

### Dawn / wgpu engines
- Dawn's C++ engine is represented by the precompiled Node addon artifacts listed above; CrossJS does not ship a Dawn source checkout or build toolchain.
- The Rust `wgpu` engine is not bundled.
- Host GPU drivers and the platform graphics stack are required for native GPU execution.

### Wasmtime — https://github.com/bytecodealliance/wasmtime
Native Rust runtime. Use host WebAssembly + WASI, or Wasmtime CLI on PATH.

### Playwright
Browser automation framework, not a DOM implementation.

### jsdom
Not vendored; large browser-engine reimplementation with a substantial dependency tree.

### node-addon-api
Build-time-only dependency for the optional native Canvas addon; not a production runtime dependency.
