# CrossJS WebPolyfills 1.2.0

## Feature-completeness assessment

A *fully* feature-complete Web polyfill would include complete
implementations of Fetch (network stack), Streams, Wasm interpretation,
WebSocket, Blob/FileReader, FormData, URLPattern, etc. That is a multi-year
effort comparable to undici + web-streams-polyfill + core-js + wasm interpreters.

This package remains an **adapter + progressive enhancement** library:

| Area | Status in 1.2.0 |
|------|-----------------|
| Prefer native APIs | Yes |
| Explicit failure when missing | Yes |
| AbortController / Signal | Pure-JS polyfill + installer |
| EventTarget | Pure-JS polyfill + installer |
| TextEncoder / Decoder | Pure-JS UTF-8 + installer |
| Headers | Pure-JS + installer |
| structuredClone | Native or JSON fallback |
| queueMicrotask | Polyfill + installer |
| Streams | Native + utilities; no full engine |
| Fetch | Adapter only (needs platform fetch) |
| Wasm | Native + minimal WASI imports |
| WebCrypto / URL | Adapters / helpers |
| Production npm dependencies | **None** |

## External dependencies

- **Production runtime: none.** All polyfills are internalized pure JS.
- **Optional dev/CI:** Playwright for `browser-tests/*.smoke.mjs` only.

## Optimizations in this release

- Single `installAll()` path avoids repeated feature detection when bootstrapping
- Feature report for CI/compat JSON
- Headers + Abort available without network stack coupling
- Objects frozen where adapters are returned
- Tests expanded (28 cases)

## Verification

```sh
npm test
npm run verify:release
npm run report:compat
```
