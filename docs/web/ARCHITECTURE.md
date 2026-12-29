# Architecture

## Principles

1. **Native first** — never replace a working platform API.
2. **Lazy heavy deps** — vendored undici loads only when `resolveHttpFetch` / WebSocket needs it on Node without globals.
3. **Cached resolution** — `resolveHttpFetch(target)` memoized per target (`WeakMap`).
4. **Idempotent install** — `installAll` is a no-op for each API that already exists.
5. **Subpath exports** — import only what you need for smaller graphs:

```js
import { installAll } from "crossjs/web/install";
import { resolveHttpFetch } from "crossjs/web/fetch-http";
import { parseHTML } from "crossjs/web/dom-min";
```

## Layers

```
┌─────────────────────────────────────────┐
│  ensurePlatform / installAll / featureReport │
├─────────────────────────────────────────┤
│  resolvers (HTTP, WS, Wasm, WebGPU)     │  ← cached, lazy
├─────────────────────────────────────────┤
│  pure-JS polyfills (streams, DOM-min…)  │
├─────────────────────────────────────────┤
│  vendor/undici (Node, on demand only)   │
└─────────────────────────────────────────┘
```

## Performance notes

- Avoid default barrel import if you only need one subsystem; use subpaths.
- `featureReport()` does not load undici.
- `installAll(globalThis, { skipDom: true, skipObservers: true })` skips heavier installers when unused.
- Concurrent `loadVendoredUndici()` shares one in-flight promise.

## v1.15 performance updates

- **Shared `resolver-cache`**: HTTP, WebSocket (and extendable for Wasm/GPU) share one `WeakMap` of per-target `Map`s; failed promises are dropped so resolution can retry.
- **`featureReport` cache**: one snapshot per target until process end; pass `{ fresh: true }` to recompute.
- **`installAll({ skipHeavy: true })`**: skips FormData/Blob/URLPattern/streams/XHR/EventSource for ultra-light bootstrap.
- **`crossjs/web/core`**: slim entry without platform/undici graph — prefer for install-only use cases.
