# CrossJS platform strategy

## Goals

1. **Browsers (legacy and modern)**  
   - **Zero dependencies**  
   - Full support for web features **where the browser engine provides them**  
   - **Caveats** (no pure-JS replacement) for missing engine features:
     - WebAssembly on engines without Wasm
     - WebGPU on engines without `navigator.gpu`
     - Full layout/CSS is the browser’s job (always)

2. **Node.js**  
   - **Zero required dependencies** for:
     - Fetch / HTTP / WebSocket → **vendored undici**
     - Streams, encoding, URL, crypto adapters, FormData/Blob polyfills
     - WebAssembly → **host `WebAssembly`** + WASI helpers; optional **Wasmtime CLI** on PATH
   - **External optional** for what Node cannot do without a browser engine:
     - **DOM + HTML + CSS** → use **Playwright** (or similar) as an **external** dependency to drive Chromium/Firefox/WebKit  
     - **WebGPU** → native Node bindings if installed, or external Playwright + Chromium with GPU

3. **Never pretend** a pure-JS shim is a full browser, Wasmtime JIT, or Dawn/WebGPU stack.

## Feature matrix

| Feature | Browser | Node (zero dep) | Node external fallback |
|---------|---------|-----------------|-------------------------|
| Fetch / HTTP / WS | native | vendored undici | — |
| Streams / URL / Crypto | native or pure-JS | native or pure-JS | — |
| WebAssembly | native (caveat if absent) | host Wasm + WASI | Wasmtime CLI optional |
| WebGPU | native (caveat if absent) | optional native bindings | Playwright + Chromium |
| DOM / HTML / CSS | **native (full)** | minimal `dom-min` only | **Playwright** (external) |

## WebGPU / Dawn / wgpu

**Dawn and wgpu are not internalized.** They are native C++/Rust GPU implementations
with platform binaries. Shipping them would break the zero-required-dep browser story
and add multi-MB native addons per OS/arch.

| Environment | WebGPU path |
|-------------|-------------|
| Browser with WebGPU | `navigator.gpu` (native) |
| Browser without WebGPU | Caveat only (no pure-JS GPU) |
| Node + optional `webgpu` | Dawn via `installDawnGpu()` / `resolveWebGpu({ tryDawn: true })` |
| Node without Dawn | External Playwright + Chromium, or install `webgpu` |

```js
import { tryLoadDawn, installDawnGpu, resolveWebGpu } from "crossjs/web";
// optional: npm install webgpu
await installDawnGpu();
const { adapter } = await resolveWebGpu();
```

## WebGPU

Same pattern as Wasm:

```js
import { webGpuSupport, resolveWebGpu } from "crossjs/web";

console.log(webGpuSupport());
const gpu = await resolveWebGpu();
if (gpu.adapter) {
  const device = await gpu.adapter.requestDevice();
} else {
  // caveat: no pure-JS GPU
}
```

## Playwright (external only)

```bash
npm install playwright   # consumer project, not CrossJS
```

Use Playwright to open a real page when Node needs full DOM/CSS or GPU. CrossJS does **not** vendor Playwright or browser binaries.
