# CrossJS platform strategy

## Goals

1. Prefer native platform APIs and never overwrite working implementations.
2. Keep supported Web API behavior in first-party CrossJS modules.
3. Keep feature-neutral algorithms and storage/lifecycle primitives in reusable utilities.
4. Do not ship an external JavaScript runtime as a production dependency.
5. Treat optional native providers as explicit, platform-scoped capabilities with declared provenance and packaging requirements.
6. Report unsupported features honestly rather than presenting a partial shim as complete.

## Runtime strategy

| Feature | Browser / edge | Node | Unsupported or missing host capability |
|---|---|---|---|
| Fetch | Native Fetch; CrossJS may install compatibility helpers such as Headers | Host-native Fetch when present | Explicit unavailable error; no Undici package fallback |
| WebSocket | Native WebSocket when present | Host-native WebSocket when present | Explicit unavailable error; no Undici package fallback |
| EventSource | CrossJS Fetch-based adapter | CrossJS Fetch-based adapter over native Fetch | Requires an available/injected Fetch transport |
| Streams | Native Web Streams or CrossJS minimal subset for selected primitives | Native Web Streams or CrossJS minimal subset | The minimal subset is not full Node/Web Streams parity |
| URL / encoding / Blob | Native or bounded CrossJS compatibility facade | Native Node/Web APIs or bounded compatibility facade | Unsupported members remain explicit |
| WebAssembly | Host WebAssembly engine | Host WebAssembly engine | No pure-JS interpreter; missing host engine is explicit |
| WASI | CrossJS Preview 1-like import subset over host WebAssembly | CrossJS Preview 1-like import subset over host WebAssembly | Not full WASI Preview 1/2 or Wasmtime parity |
| WebGPU | Native navigator.gpu | Native navigator.gpu or packaged Dawn Node-API provider on supported targets | No pure-JS WebGPU engine; GPU drivers and graphics stack remain host requirements |
| WebGL | Native browser canvas/OffscreenCanvas contexts | Native host context where present; optional separately installed headless-gl provider | Optional provider is not bundled; absent provider is reported |
| WebRTC | Native browser WebRTC | Native WebRTC where present; bundled Node provider on Node 20+ | Node provider is limited to peer connections/data channels; no media tracks, transceivers or codecs |
| GPU.js | Internalized GPU.js bundle using host WebGL/CPU backends where supported | Internalized GPU.js bundle using supported host backends | CPU mock is a deterministic API fallback, not GPU acceleration |
| IndexedDB | Native browser IndexedDB | Native IndexedDB if present; otherwise opt-in local Node backend requiring a storage directory | Experimental Node subset; no complete IndexedDB conformance claim |
| DOM / HTML / CSS | Native browser engine | Minimal DOM compatibility only | Full DOM/CSS requires an external browser engine; CrossJS does not ship one |

## HTTP and WebSocket provider policy

Undici is not a production dependency. The lazy external `import("undici")` path and optional peer declaration were removed. `resolveHttpFetch()` and `resolveWebSocket()` use host-native APIs only and return explicit unavailable errors when the host lacks the relevant API. The deprecated `./web/undici-vendor` export remains as a compatibility alias whose loader reports that external Undici loading is disabled; it performs no package resolution.

This deliberately removes the former Node 18/20 external WebSocket fallback. Consumers that require WebSocket on a runtime without a native implementation must supply a host-native implementation. Do not reintroduce an Undici fallback under a different loader name.

## Native provider boundaries

### WebGPU / Dawn

The browser path uses native `navigator.gpu`. The Node path loads only the locally packaged Dawn addon from `binaries/webgpu`; it never downloads or compiles a binary at runtime. The manifest pins the `dawn-gpu/node-webgpu` v0.6.2 release assets by target, byte size and SHA-256 for five targets: macOS universal, Linux x64/arm64 and Windows x64/arm64. The `node-webgpu` package metadata declares MIT and is pinned to tag `v0.6.2` / commit `9e52a4b5eefbc08188fe4b7f9d96d2dd7040e513`; the tagged tree has no standalone MIT `LICENSE` file. The bundled Dawn component has a separate retained BSD-3-Clause notice at `src/web/webgpu/LICENSE.dawn`. Dawn's own source revision and the wrapper's full license text remain explicit legal-provenance gaps. Unsupported targets and missing binaries fail explicitly. GPU drivers and the platform graphics stack remain host requirements.

### WebRTC

The browser path uses native WebRTC. On Node 20+, CrossJS can load its bundled `webrtc-node/webrtc` v1.1.0 provider (MPL-2.0) from the internalized JavaScript/native source and eight-target binary set. The current provider supports peer connections and data channels, not media tracks, transceivers or audio/video codecs. Do not describe it as complete browser WebRTC parity.

### WebGL and Wasmtime optional providers

The WebGL adapter can dynamically import the separately installed BSD-2-Clause `gl` (headless-gl) package on Node. The Wasmtime bridge can optionally import `wasmtime` or `@bytecodealliance/wasmtime`; the normal path uses host WebAssembly plus CrossJS's bounded WASI context and does not embed Wasmtime. These optional external native-provider imports are not currently declared in root optional peer metadata. Their package/version declarations and platform qualification remain open dependency-audit items; they are not required for the default package path.

### GPU.js

GPU.js 2.24.2 is internalized under `src/util/gpu/vendor.js`; the source header identifies MIT and the gpu.js Team. The internalized bundle is byte-identical to upstream `dist/gpu-browser.min.js` at tag `2.24.2` / commit `f432419abe138b0900aad3631e1a59a89092adce` (Git blob `6955be49395a0720acc50e0b4f487ea511303346`). The full upstream MIT notice is retained at `src/util/licenses/gpujs-MIT.txt`, and the pin is recorded in `src/util/gpu/UPSTREAM.json`. This license/provenance item is closed.

### IndexedDB

The browser always uses native `indexedDB`. The optional Node backend is internalized from BigEasy IndexedDB 0.0.1 (MIT) under `src/web/indexeddb`, uses local CrossJS BigEasy helpers under `src/util/bigeasy`, and requires an explicit storage directory. It is not a complete IndexedDB implementation and does not require an external `indexeddb` peer or top-level `vendor/node_modules` tree. The upstream version is recorded, but an immutable upstream commit is not yet pinned.

## Third-party code and compatibility policy

CrossJS-authored adapters own capability detection, lifecycle and provider selection. Upstream implementation code remains attributed and licensed at its source boundary. Internalized source must retain its license and a reproducible upstream version/revision; generated bundles must identify canonical source and build scripts.

Selected Transformers.js helpers (audio, math and deterministic PRNG) are Apache-2.0. Selected TensorFlow.js tensor shape/layout helpers are Apache-2.0. Their licenses are retained, but exact immutable upstream source revisions are not currently pinned in build metadata. These are open provenance tasks. The deterministic Transformers.js PRNG is not a cryptographic entropy provider.

RealDOM 2.1.40 is loaded from `src/web/vendor/@webqit/realdom/src/index.js`, not from `vendor/node_modules`. Its observer/util runtime closure, MIT notices, upstream integrity metadata and CrossJS patch notes are retained beside the source. Development staging copies under top-level `vendor/node_modules` are excluded from the published package allowlist.

Native providers must be optional, explicitly scoped and selected only when supported. An explicit provider request must not silently fall back to a semantically different provider. Provider absence, unsupported target, transfer/copy behavior, precision, cancellation and errors remain observable.

## Reusable utilities and domain ownership

Feature-neutral byte conversion, collections, dtype/storage, lifecycle, errors, cancellation and provider-neutral capability contracts belong in the shared/foundation utility families. Scientific computing, ML/tensor, geodesy, geometry and spatial-index semantics remain domain-owned. Formats and ecosystem adapters remain interoperability-owned. Browser/Node/edge host API resolution and native provider mechanics remain environment-owned. The `src/util/runtime` package is a composition surface over these responsibilities, not a second domain layer.
