# Third-party acknowledgements

## Vendored (shipped in this package)

### undici 8.x — https://github.com/nodejs/undici
- **License:** MIT
- **Location:** `modules/web/src/vendor/undici/`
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
