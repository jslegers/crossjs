# Compatibility

| Area | Current support | Notes |
|---|---|---|
| DOM traversal | Adapter helpers | Uses native selector matching; opt-in installer only |\n| Reactive DOM | Optional RealDOM 2.1.40 adapter | Live queries and mutation/attribute observation; requires native Document and MutationObserver; no layout/CSSOM engine |
| Events | Internalized WHATWG Event/EventTarget shim + native preference | Supports once/passive/signal listeners, listener objects and event attributes; no DOM tree propagation |
| Web Storage | Promise adapter | Wraps native Storage; memory implementation for testing/fallback |
| IndexedDB | Native browser API + promise wrappers; opt-in local Node backend | Implementation is internalized under `src/web/indexeddb`; Node backend requires an explicit directory and remains a limited subset, not full IndexedDB conformance |
| Cache Storage | Adapter | Requires native Cache Storage |
| Fetch | Resolver / adapter | Prefers global `fetch` (present in modern browsers & Node 18+) |
| Streams | Probes + helpers | Identity TransformStream; full polyfill not included |
| Web Crypto | Adapter | Requires `crypto.subtle` |
| URL / URLPattern | Helpers | Native preferred; minimal pathname fallback for URLPattern |
| WebAssembly | Helpers | compile / instantiate wrappers; no software interpreter |
| WebGL | Native browser context + optional Node headless adapter | Browser canvas first; Node requires the separately installed optional `gl` package; WebGL 1/2 context access only, not a full browser graphics engine |\n| WebGPU | Native API + shared util helpers | Node Dawn backend uses locally packaged native binaries; GPU hardware/driver required |
| GPU.js | Internalized adapter in util | Bundled GPU.js backend availability depends on host (WebGPU/WebGL/WebAssembly/CPU) |
| WebRTC | Browser-native + bundled Node data-channel backend | Node backend requires Node 20+; peer connections and data channels only, no media tracks/audio/video |\n| Node.js tooling | Node 18+ | Tests, lint, verify, compat report, smoke benchmarks |
| Legacy browsers | Not certified | Requires external transpilation and real-browser verification |
| Canvas | Host-native + software fallback | Canvas API detection is host-first; optional Node Cairo backend requires a successful native build |
| Node Canvas | Node 18, 20, 22, 24 | Native addon is built from source against installed Cairo/Pango dependencies; CI exercises all four runtimes |
| Browser matrix | External | See `browser-tests/web/` for intended Chromium/Firefox/WebKit layout |

This table describes the source included in the v1.1.1 archive.

Streams utilities are portable; a full Streams engine is not embedded (see Deno's 06_streams.js for the scale of a complete implementation).
Wasm helpers require native WebAssembly; `createWasiContext` is a minimal WASI import object only.

Reactive DOM is optional; see [DOM.md](./DOM.md) for installation, observation and lifecycle examples.
