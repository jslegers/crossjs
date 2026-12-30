# Compatibility

| Area | Current support | Notes |
|---|---|---|
| DOM traversal | Adapter helpers | Uses native selector matching; opt-in installer only |
| Web Storage | Promise adapter | Wraps native Storage; memory implementation for testing/fallback |
| IndexedDB | Native browser API + promise wrappers | Node can opt into the vendored persistent backend; it is not a browser polyfill |
| Cache Storage | Adapter | Requires native Cache Storage |
| Fetch | Resolver / adapter | Prefers global `fetch`; vendored Undici 6.21.3 is the local Node fallback (Node 18.17+). |
| Streams | Probes + helpers | Identity TransformStream; full polyfill not included |
| Web Crypto | Adapter | Requires `crypto.subtle` |
| URL / URLPattern | Helpers | Native preferred; minimal pathname fallback for URLPattern |
| WebAssembly | Helpers | compile / instantiate wrappers; no software interpreter |
| WebGPU | Native API + shared util helpers | Node Dawn JavaScript wrapper is vendored; matching native binary and GPU driver are still required |
| GPU.js | Vendored UMD adapter in util | CPU kernels work without native graphics; WebGL/WebGPU backends depend on host capability |
| Node.js tooling | Node 18+ | Tests, lint, verify, compat report, smoke benchmarks |
| Legacy browsers | Not certified | Requires external transpilation and real-browser verification |
| Canvas | Host-native + software fallback | Canvas API detection is host-first; optional Node Cairo backend requires a successful native build |
| Node Canvas | Node 18, 20, 22, 24 | Native addon is built from source against installed Cairo/Pango dependencies; CI exercises all four runtimes |
| Browser matrix | External | See `browser-tests/web/` for intended Chromium/Firefox/WebKit layout |

This table describes the supported source and adapters; it does not claim full
WHATWG conformance for IndexedDB, Fetch, Streams, WebGPU or Canvas.

The persistent Node IndexedDB backend is opt-in and requires a writable storage
directory. Its upstream implementation is legacy and is not equivalent to a
browser engine's IndexedDB implementation.

The Dawn wrapper's JavaScript is included locally, but native Dawn binaries are
not shipped. GPU.js uses its self-contained browser distribution; CPU execution
is available without a native graphics backend.
