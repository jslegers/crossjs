# CrossJS platform strategy

## Goals

1. Prefer native platform APIs and never overwrite working implementations.
2. Keep supported Web API behavior in first-party CrossJS modules.
3. Keep feature-neutral algorithms in reusable utilities.
4. Avoid bundling general-purpose third-party runtimes when the host already supplies the capability.
5. Report unsupported features honestly rather than presenting a partial shim as complete.

## Runtime strategy

| Feature | Browser | Node 18+ | Node without native capability |
|---|---|---|---|
| Fetch | Native | Native where available | Optional external transport where explicitly configured |
| WebSocket | Native | Native where available | Optional external transport where explicitly configured |
| EventSource | CrossJS Fetch-based adapter | CrossJS Fetch-based adapter | Requires a Fetch transport |
| Streams | Native | Native | CrossJS minimal subset or external full polyfill |
| URL / encoding / Blob | Native or CrossJS polyfill | Native or CrossJS polyfill | CrossJS implementation where supported |
| WebAssembly | Native | Host WebAssembly | Host-specific runtime/CLI optional |
| WebGPU | Native where available | Optional packaged Dawn adapter where supported | No pure-JS WebGPU implementation; GPU drivers remain host requirements |
| GPU.js | WebGPU/WebGL/CPU backends where supported | CrossJS-bundled GPU.js | Shared lazy adapter in `util/gpu`; CPU mock API available without GPU hardware |
| IndexedDB | Native browser IndexedDB | Optional `bigeasy/indexeddb` package | Node adapter is opt-in and requires a storage directory; bundled Destructible manages lifecycle; browser always prefers native IndexedDB |
| DOM / HTML / CSS | Browser engine | Minimal DOM only | External browser engine |

## Third-party code policy

CrossJS does not bundle Undici as a Web transport fallback. When native transport is unavailable, an application may explicitly provide a compatible optional transport; CrossJS does not silently download or execute a bundled Undici copy. The ECMAScript core-js compatibility entry remains under the ES domain; the Web compatibility entry delegates to it rather than shipping a duplicate bundle.

CrossJS owns the Web-facing adapters and polyfills. Feature-neutral mechanisms such as byte conversion and concatenation belong in the shared `src/util` component, not copied into individual Web features.

Native engines remain responsible for full DOM/CSS, WebGPU, WebRTC, media
codecs, and other features that cannot be implemented faithfully in portable
JavaScript.

## GPU and IndexedDB integration

GPU.js and gpu-mock.js are bundled under `src/util/gpu` and loaded lazily; no consumer-installed GPU.js package is required. Node WebGPU support may use the optional packaged Dawn integration where the platform artifact is available; it remains a host-specific adapter and is not required by browser entry points. The persistent Node IndexedDB adapter still requires the optional `indexeddb` package, while its Destructible lifecycle manager is bundled with CrossJS.

The browser always uses its native `navigator.gpu` and `indexedDB` implementations.
The internalized Dawn wrapper and GPU.js adapter are loaded lazily; neither is needed for browser native APIs. The `bigeasy/indexeddb` adapter is Node-only and requires a durable storage directory. Its upstream package has a substantial legacy dependency tree, so it remains opt-in rather than a default dependency.
