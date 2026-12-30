# Third-party acknowledgements

## Vendored (shipped in this package)

### undici 8.x — https://github.com/nodejs/undici
- **License:** MIT
- **Location:** `src/web/vendor/undici/`
- **Copyright:** Matteo Collina and Undici contributors
- **Used for:** Node.js `fetch`, `Request`, `Response`, `Headers`, `FormData`, `WebSocket` when globals are missing
- Full LICENSE file retained under `vendor/undici/LICENSE`

## Design-informed pure JS (original CrossJS code)

| Area | Reference | License |
|------|-----------|---------|
| Streams utilities / minimal engine | [web-streams-polyfill](https://github.com/MattiasBuelens/web-streams-polyfill) | MIT |
| FormData | [jimmywarting/FormData](https://github.com/jimmywarting/FormData) | MIT |
| Blob | [eligrey/Blob.js](https://github.com/eligrey/Blob.js) | MIT |
| URLPattern | [kenchris/urlpattern-polyfill](https://github.com/kenchris/urlpattern-polyfill) | MIT |
| Minimal DOM | [linkedom](https://github.com/WebReflection/linkedom) | MIT |
| Deno patterns | [denoland/deno](https://github.com/denoland/deno) | MIT |

## Not vendored

### Wasmtime — https://github.com/bytecodealliance/wasmtime
Native Rust runtime. Use host WebAssembly + WASI, or Wasmtime CLI on PATH.

### Playwright — not a DOM implementation
Automates real browsers; cannot provide a pure-JS DOM.

### jsdom — not vendored
Large incomplete browser engine reimplementation; use external if needed.


### Dawn / wgpu — NOT vendored
- [Dawn](https://github.com/google/dawn) (C++, Google) — native WebGPU
- [wgpu](https://github.com/gfx-rs/wgpu) (Rust) — native WebGPU
- Node binding: [npm `webgpu`](https://github.com/dawn-gpu/node-webgpu) (optional consumer install)
- CrossJS only detects/loads these if the user installs them; binaries are not shipped in this package.

### Dawn Node WebGPU — https://github.com/dawn-gpu/node-webgpu
- **Package:** `webgpu`
- **License:** MIT
- **Used for:** Optional Node.js Dawn native WebGPU provider; loaded lazily by `util/webgpu` and exposed through `web/webgpu`.
- Native Dawn binaries are not vendored or installed as required dependencies.

### GPU.js — https://github.com/gpujs/gpu.js
- **Package:** `gpu.js`
- **License:** MIT
- **Used for:** Optional GPU compute kernels with WebGPU, WebGL, WebAssembly, and CPU backends; loaded lazily through `util/gpu`.
- GPU.js remains an optional consumer dependency to avoid imposing native graphics toolchains on all installations.

### IndexedDB — https://github.com/bigeasy/indexeddb
- **Package:** `indexeddb` 0.0.1
- **License:** MIT
- **Used for:** Optional persistent Node.js IndexedDB-compatible backend. Browser environments continue to use their native IndexedDB implementation.
- The upstream Node backend also requires `destructible`; consumers opt in by installing both packages. Its upstream manifest includes a substantial legacy dependency tree (including jsdom), so it is intentionally not installed by CrossJS.
