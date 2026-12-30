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
| Fetch | Native | Native | Optional external `undici` |
| WebSocket | Native | Native where available | Optional external `undici` |
| EventSource | CrossJS Fetch-based adapter | CrossJS Fetch-based adapter | Requires a Fetch transport |
| Streams | Native | Native | CrossJS minimal subset or external full polyfill |
| URL / encoding / Blob | Native or CrossJS polyfill | Native or CrossJS polyfill | CrossJS implementation where supported |
| WebAssembly | Native | Host WebAssembly | Host-specific runtime/CLI optional |
| WebGPU | Native where available | Optional Dawn `webgpu` binding | No pure-JS WebGPU implementation; shared capability/device helpers live in `util` |
| GPU.js | WebGPU/WebGL/CPU backends | Optional GPU.js package | Shared lazy adapter in `util/gpu`; CPU fallback depends on GPU.js |
| IndexedDB | Native browser IndexedDB | Optional persistent `bigeasy/indexeddb` adapter | Node adapter is opt-in and requires a storage directory; browser always prefers native IndexedDB |
| DOM / HTML / CSS | Browser engine | Minimal DOM only | External browser engine |

## Third-party code policy

CrossJS does not bundle Undici or a separate Web core-js bundle. Undici may
be installed by consumers as an optional Node transport dependency. The
ECMAScript core-js compatibility entry remains under the ES domain; the Web
compatibility entry delegates to it rather than shipping a duplicate bundle.

CrossJS owns the Web-facing adapters and polyfills. Feature-neutral mechanisms
such as byte conversion and concatenation are shared utilities under
`src/web/util`, not copied into individual features.

Native engines remain responsible for full DOM/CSS, WebGPU, WebRTC, media
codecs, and other features that cannot be implemented faithfully in portable
JavaScript.

## Optional GPU and IndexedDB packages

Install only the integrations required by the application:

```sh
npm install webgpu       # Dawn native WebGPU for Node.js
npm install gpu.js       # GPU compute kernels (WebGPU/WebGL/WebAssembly/CPU)
npm install indexeddb destructible  # persistent Node IndexedDB backend
```

The browser always uses its native `navigator.gpu` and `indexedDB` implementations.
The `webgpu` and `gpu.js` packages are loaded lazily; neither is needed for browser
native APIs. The `bigeasy/indexeddb` adapter is Node-only and requires a durable
storage directory. Its upstream package has a substantial legacy dependency tree,
so it remains opt-in rather than a default dependency.
