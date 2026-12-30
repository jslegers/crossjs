# CrossJS platform strategy

## Goals

1. Prefer native platform APIs and never overwrite working implementations.
2. Keep supported Web API behavior in first-party CrossJS modules.
3. Keep feature-neutral algorithms in reusable utilities.
4. Keep production JavaScript dependencies inside the repository's `vendor/` tree or embedded in a vendored bundle.
5. Report unsupported native capabilities honestly rather than presenting a partial shim as complete.

## Runtime strategy

| Feature | Browser | Node 18+ | Node without native capability |
|---|---|---|---|
| Fetch | Native | Native | Vendored Undici fallback |
| WebSocket | Native | Native where available | Vendored Undici fallback |
| EventSource | CrossJS Fetch-based adapter | CrossJS Fetch-based adapter | Requires a Fetch transport |
| Streams | Native | Native | CrossJS minimal subset or external full polyfill |
| URL / encoding / Blob | Native or CrossJS polyfill | Native or CrossJS polyfill | CrossJS implementation where supported |
| WebAssembly | Native | Host WebAssembly | Host-specific runtime/CLI optional |
| WebGPU | Native where available | Vendored Dawn JS wrapper + native binary | No pure-JS WebGPU implementation; shared capability/device helpers live in `util` |
| GPU.js | Vendored UMD distribution | Vendored UMD distribution; CPU mode available | Native graphics backends depend on host capability |
| IndexedDB | Native browser IndexedDB | Vendored persistent Node adapter, opt-in | Requires a storage directory |
| DOM / HTML / CSS | Browser engine | Minimal DOM only | External browser engine |

## Third-party code policy

Production JavaScript dependencies are stored under `vendor/node_modules/` and
loaded only through local package paths. No consumer-installed peer package is
required for Undici, WebGPU, GPU.js, IndexedDB or Destructible.

GPU.js is internalized through its self-contained UMD distribution. Its
JavaScript parser/runtime dependencies are embedded in that bundle. Type-only
packages are not part of the production runtime dependency graph.

Native engines remain responsible for full DOM/CSS, WebGPU, WebRTC, media
codecs, and other features that cannot be implemented faithfully in portable
JavaScript. The Dawn JavaScript wrapper is vendored, but its platform-specific
native binaries and system GPU drivers are not.

The ECMAScript core-js compatibility entry remains under the ES domain; the
Web compatibility entry delegates to it rather than shipping a duplicate
bundle.

## Persistent Node IndexedDB

The browser always uses its native `indexedDB` implementation. The persistent
Node adapter is opt-in and requires an explicit storage directory:

```js
const { indexedDB, close } = await createIndexedDB({
  backend: "node",
  directory: "./.crossjs-indexeddb"
});
```

The backend and its JavaScript dependency graph are vendored. It is an upstream
legacy implementation, not a browser polyfill or a claim of full IndexedDB
conformance. Call `close()` when the adapter owns its lifecycle.
