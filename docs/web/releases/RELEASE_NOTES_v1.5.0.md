# CrossJS WebPolyfills 1.5.0 — Platform-native where possible

## Project scope

Provide the strongest available web surface on each platform (JS Web APIs,
network, WebAssembly). Use real Wasmtime and full WebSocket **where possible**;
fall back only when a full native featureset is impossible.

## Capability matrix

| Feature | Browser | Node 18+ | Deno | Fallback |
|---------|---------|----------|------|----------|
| fetch / HTTP | native | native (undici) | native | optional `undici` peer |
| WebSocket | native | native (22+) or undici | native | optional `undici` peer |
| WebAssembly | native | native | native | — |
| **Wasmtime** | n/a | **CLI on PATH** or host WASI | host WASI | `runWasiModule` on host Wasm |
| Streams | native | native | native | `installMinimalStreams` |
| HTML/CSS/DOM | native | adapters only | limited | no layout/CSS engine |

## Real Wasmtime execution

When the `wasmtime` binary is installed
([install docs](https://docs.wasmtime.dev/cli-install.html)):

```js
import { resolveWasmEngine } from "crossjs-webpolyfills";
const eng = await resolveWasmEngine();
if (eng.runWithWasmtime) {
  const result = await eng.runWithWasmtime("./module.wasm", ["--arg"]);
  // real Wasmtime process
}
```

In-process: host `WebAssembly` + `runWasiModule` (WASI imports).

Wasmtime **cannot** be shipped as pure JS inside this package; the CLI/native
engine is the supported path for “real Wasmtime.”

## Full WebSocket

- Browsers / Deno / Node 22+: `globalThis.WebSocket`
- Older Node: optional peer `undici` → `resolveWebSocket()` / `ensurePlatform()`

## HTML & CSS

A JS polyfill library cannot implement a browser layout/CSS engine. DOM helpers
(traversal, etc.) remain adapters. Full HTML/CSS belongs to the host browser
or a dedicated engine (e.g. linkedom, happy-dom, playwright) outside this package.

## API

```js
import { ensurePlatform, platformMatrix, resolveWasmEngine } from "crossjs-webpolyfills";

await ensurePlatform();           // best-effort bootstrap
console.log(platformMatrix());
const wasm = await resolveWasmEngine();
```
