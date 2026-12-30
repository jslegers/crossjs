# Third-party acknowledgements

## Vendored runtime packages

| Package | Version | License | Purpose |
|---|---:|---|---|
| [Undici](https://github.com/nodejs/undici) | 6.21.3 | MIT | Node HTTP, Fetch and WebSocket fallback |
| [Dawn Node WebGPU](https://github.com/dawn-gpu/node-webgpu) | 0.6.2 | MIT | JavaScript wrapper for a native Dawn WebGPU provider |
| [GPU.js](https://github.com/gpujs/gpu.js) | 2.24.2 | MIT | GPU compute kernels; vendored as its self-contained UMD distribution |
| [IndexedDB](https://github.com/bigeasy/indexeddb) | 0.0.1 | MIT | Opt-in persistent Node IndexedDB-compatible backend |
| [Destructible](https://github.com/bigeasy/destructible) | 7.0.0-alpha.72 | MIT | Lifecycle support used by the persistent IndexedDB backend |

The packages and their JavaScript dependency trees are stored under
`vendor/node_modules/`. See [`vendor/manifest.json`](../../vendor/manifest.json)
for exact transitive versions, embedded dependencies and local patches.

GPU.js is shipped through its upstream browser UMD bundle. Its parser and
JavaScript implementation dependencies are embedded in that bundle; CPU kernels
work without a native graphics runtime. The GPU.js Node headless-GL native
backend is not included.

The Dawn JavaScript wrapper is vendored, but platform-specific `dawn.node`
binaries and Windows DLLs are not. A compatible native Dawn build and GPU
driver are still required for Node WebGPU. Browser WebGPU continues to use the
host's native `navigator.gpu`.

The persistent IndexedDB adapter is Node-only and opt-in. It requires a storage
directory and is not a browser polyfill. The vendored upstream implementation
has a local lifecycle compatibility patch; it remains a legacy implementation
with a narrower feature set than browser IndexedDB.

## Embedded or type-only dependencies

- **Acorn 8.14.0** is embedded in the GPU.js UMD bundle.
- **`@webgpu/types` 0.1.74** and **`type-fest` 0.7.1** contain type declarations only and are not runtime dependencies.

## Other upstream references

| Area | Reference | License |
|---|---|---|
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

A large browser-engine implementation; not required by the production runtime dependency graph.
