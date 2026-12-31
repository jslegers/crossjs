# Third-party acknowledgements

## Vendored and internalized (shipped in this package)

### Undici 6.21.3 — https://github.com/nodejs/undici
- **License:** MIT
- **Location:** `vendor/node_modules/undici/`
- **Used for:** Node.js HTTP adapters and the embedded llhttp WASM implementation.
- The complete package source and license are retained under the vendor directory and loaded lazily by the Node-specific HTTP/WebSocket adapter path when native host transports are unavailable. Browser entry points do not load this Node-only transport.

### Dawn Node WebGPU 0.6.2 — https://github.com/dawn-gpu/node-webgpu
- **Wrapper license:** BSD-3-Clause (Dawn & Tint Authors)
- **Wrapper location:** `src/web/webgpu/node.mjs`
- **Native artifacts:** `binaries/webgpu/dist/`
- The Node wrapper and GPUDevice buffer-unmapping patch are internalized. The five pinned platform binaries are fetched and hash/size-verified during package creation, then shipped in the package. Installation and runtime never download or compile binaries; GPU drivers and the host graphics stack remain system requirements.

### GPU.js 2.24.2 — https://github.com/gpujs/gpu.js
- **License:** MIT
- **Location:** `src/util/gpu/vendor.js`
- **Used for:** Bundled GPU.js kernels with CPU, WebGL and WebGL2 execution paths where supported by the host. This adapter is distinct from CrossJS's WebGPU integration and does not provide a general CrossJS numerical-kernel backend.
- The runtime is loaded from CrossJS source; no consumer-installed `gpu.js` package is required.

### gpu-mock.js 1.4.1 — https://github.com/gpujs/gpu-mock.js
- **License:** MIT
- **Location:** Incorporated into `src/util/gpu.cjs`
- **Used for:** Deterministic CPU-backed mock kernels compatible with the GPU.js kernel API.

### event-target-shim 6.0.2 — https://github.com/mysticatea/event-target-shim
- **License:** MIT
- **Location:** `src/web/events/`
- **Used for:** WHATWG Event and EventTarget semantics, including listener options, abort signals, listener objects and event attributes.
- The upstream implementation is internalized; Web API consumers use the CrossJS event module and no external package installation is required. CrossJS additionally prevents passive-listener cancellation from reaching wrapped native Event objects.

### RealDOM 2.1.40 — https://github.com/webqit/realdom
- **License:** MIT
- **Location:** `vendor/node_modules/@webqit/realdom/`
- **Used for:** Optional live DOM queries, mutation and attribute observation, DOM-ready helpers, and read/write scheduling.
- CrossJS loads it only through the explicit `crossjs/web/dom-realtime` adapter. Its `@webqit/observer` 3.8.22 and `@webqit/util` 0.8.19 runtime dependencies are also internalized under `vendor/node_modules/@webqit/`; all three packages retain their MIT license files.
- CrossJS disables RealDOM's prototype polyfills and query-selector interception by default. Its scheduler was adjusted to request animation frames only while callbacks are pending and exposes deterministic cleanup. See `src/web/docs/DOM.md` for the supported API and lifecycle.

### B-tree / Strata 2.0.0-alpha.128 — https://github.com/bigeasy/strata
- **License:** MIT (consolidated in `src/util/bigeasy/LICENSE`)
- **Location:** `src/util/bigeasy/packages/b-tree/`
- **Used for:** The Bigeasy Memento storage engine and direct `crossjs/util/bigeasy` API.
- The package and its runtime dependency closure are internalized under the Node-only Bigeasy namespace; its historical `efcb` source is retained but not exposed as an independent API.

### Destructible 7.0.0-alpha.72 — https://github.com/bigeasy/destructible
- **License:** MIT
- **Location:** `src/util/bigeasy/destructible/`
- **Used for:** Structured asynchronous lifecycle, cancellation and cleanup coordination.
- Its runtime helper closure (Interrupt, Perhaps, Extant, Nop, Keyify, sprintf-js and stacktrace-parser) is internalized under `src/util/bigeasy/packages/` with imports rewritten to local package paths and license notices consolidated. It is exposed through the Node-only `crossjs/util/destructible` subpath and is not loaded by the browser-safe util aggregate.

### URLPattern polyfill 10.1.0 — https://github.com/kenchris/urlpattern-polyfill
- **License:** MIT; includes the MIT-licensed path-to-regexp-derived parser component.
- **Location:** `src/web/polyfills/urlpattern/`
- **Used for:** The standards-oriented URLPattern implementation used when a host does not provide a native URLPattern constructor.
- The upstream TypeScript implementation is maintained as part of the Web polyfill source tree and compiled into the Web module graph. It is not a package dependency and is not stored under `vendor/`.

## Not yet internalized

### IndexedDB — https://github.com/bigeasy/indexeddb
- **Package:** `indexeddb` 0.0.1
- **License:** MIT
- **Used for:** Optional persistent Node.js IndexedDB-compatible backend. Browser environments continue to use native IndexedDB.
- The Node adapter still resolves the `indexeddb` package through its injected importer. Its lifecycle manager is now bundled Destructible; consumers no longer need to install `destructible`.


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

### RealDOM 2.1.40 — https://github.com/webqit/realdom
- **License:** MIT
- **Location:** `vendor/node_modules/@webqit/realdom/`
- **Used for:** Optional live DOM queries, mutation and attribute observation, DOM-ready helpers, and read/write scheduling.
- CrossJS loads it only through the explicit `crossjs/web/dom-realtime` adapter. Its `@webqit/observer` 3.8.22 and `@webqit/util` 0.8.19 runtime dependencies are also internalized under `vendor/node_modules/@webqit/`; all three packages retain their MIT license files.
- CrossJS disables RealDOM's prototype polyfills and query-selector interception by default. Its scheduler was adjusted to request animation frames only while callbacks are pending and exposes deterministic cleanup. See `src/web/docs/DOM.md` for the supported API and lifecycle. RealDOM is an enhancement layer for a real DOM, not a server-side DOM or layout engine.
