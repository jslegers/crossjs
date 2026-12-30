# Compatibility

| Area | Current support | Notes |
|---|---|---|
| DOM traversal | Adapter helpers | Uses native selector matching; opt-in installer only |
| Web Storage | Promise adapter | Wraps native Storage; memory implementation for testing/fallback |
| IndexedDB | Native browser API + promise wrappers | Node can opt into persistent `bigeasy/indexeddb`; not a browser polyfill |
| Cache Storage | Adapter | Requires native Cache Storage |
| Fetch | Resolver / adapter | Prefers global `fetch` (present in modern browsers & Node 18+) |
| Streams | Probes + helpers | Identity TransformStream; full polyfill not included |
| Web Crypto | Adapter | Requires `crypto.subtle` |
| URL / URLPattern | Helpers | Native preferred; minimal pathname fallback for URLPattern |
| WebAssembly | Helpers | compile / instantiate wrappers; no software interpreter |\n| WebGPU | Native API + shared util helpers | Node Dawn backend is optional (`npm install webgpu`); GPU hardware/driver required |\n| GPU.js | Optional adapter in util | Install `gpu.js`; backend availability depends on host (WebGPU/WebGL/WebAssembly/CPU) |
| Node.js tooling | Node 18+ | Tests, lint, verify, compat report, smoke benchmarks |
| Legacy browsers | Not certified | Requires external transpilation and real-browser verification |
| Canvas | Host-native + software fallback | Canvas API detection is host-first; optional Node Cairo backend requires a successful native build |
| Node Canvas | Node 18, 20, 22, 24 | Native addon is built from source against installed Cairo/Pango dependencies; CI exercises all four runtimes |
| Browser matrix | External | See `browser-tests/web/` for intended Chromium/Firefox/WebKit layout |

This table describes the source included in the v1.1.1 archive.

Streams utilities are portable; a full Streams engine is not embedded (see Deno's 06_streams.js for the scale of a complete implementation).
Wasm helpers require native WebAssembly; `createWasiContext` is a minimal WASI import object only.
