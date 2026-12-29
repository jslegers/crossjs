# CrossJS WebPolyfills 1.4.0

## Request: internalize Wasmtime + undici

### Wasmtime (https://github.com/bytecodealliance/wasmtime)
**Cannot be internalized as pure JavaScript.** It is a Rust runtime with a
Cranelift code generator and platform-native binaries. Official language
embeddings do not include a pure-JS interpreter.

**What CrossJS provides instead:**
- Host `WebAssembly` compile/instantiate
- `createWasiContext` + `runWasiModule` for WASI command modules
- `tryLoadWasmtime()` soft-detects optional external npm bindings
- `wasmtimeSupport()` reports `wasmtimeEmbedded: false` with rationale

### undici (https://github.com/nodejs/undici)
**Not vendored.** undici is a full Node HTTP/1.1 client (Fetch + WebSocket).
Node 18+ already exposes undici-backed `globalThis.fetch`. Browsers have native
`fetch` and `WebSocket`.

**What CrossJS provides:**
- `resolveHttpFetch()` / `ensureHttp()` — native first, then optional `import('undici')`
- `resolveWebSocket()` — native first, then optional undici WebSocket
- `peerDependencies.undici` optional

Installing the full undici or Wasmtime stacks remains the consumer’s choice when
host APIs are insufficient.
