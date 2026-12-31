# Architecture

## Principles

1. **Native first** — never replace a working platform API.
2. **CrossJS-owned features** — Web API behavior lives in first-party `src/web` modules.
3. **Reusable utilities** — byte conversion, numerical storage and other feature-neutral data/compute helpers live in the top-level `src/util/` component; Web-only stream collection, device lifecycle and resolver caching stay with their owning Web features.
4. **Native-first transports** — browsers and modern runtimes use native Fetch/WebSocket; the Node adapter can lazily load the internalized Undici fallback when native support is unavailable.
5. **Cached resolution** — HTTP and WebSocket resolution is memoized per target.
6. **Idempotent install** — installers leave existing native APIs untouched.

## Layers

```
┌──────────────────────────────────────────┐
│ ensurePlatform / installAll / featureReport │
├──────────────────────────────────────────┤
│ Native-first feature adapters and resolvers │
├──────────────────────────────────────────┤
│ CrossJS Web API implementations/polyfills   │
├──────────────────────────────────────────┤
│ Shared utilities (byte views, numerical storage and data contracts)  │
├──────────────────────────────────────────┤
│ Host runtime APIs / optional external peers │
└──────────────────────────────────────────┘
```

CrossJS does not bundle Undici as a Web transport fallback or a second Web core-js bundle under `src/web/vendor`. The legacy `web/core-js` entry delegates ECMAScript polyfill installation to the ES domain. Web API polyfills are maintained in CrossJS's own Web modules.

## HTTP and WebSocket

- Browsers and modern runtimes use their native Fetch and WebSocket APIs.
- Node uses native Fetch where available.
- If a Node runtime lacks a needed transport, the adapter can lazily load the internalized Undici implementation. Browser entry points do not load this Node-only transport.
- CrossJS owns its Fetch adapters and EventSource parsing; the optional
  transport only supplies network I/O.

## Imports

```js
import { installAll } from "crossjs/web/install";
import { resolveHttpFetch } from "crossjs/web/fetch-http";
import { parseHTML } from "crossjs/web/dom-min";
```

Prefer subpath imports to avoid loading unrelated modules.

## Shared data and compute boundary

The Web component owns browser-facing APIs and host integration, not a second numerical storage or tensor system. Feature-neutral data structures, numerical kernels and backend-neutral contracts belong in `src/util`. Browser device acquisition, WebGPU/WebGL contexts, permissions and synchronization remain explicit Web adapters. A WebGPU or WebGL adapter being present does not imply that a given utility operation has a GPU kernel or that data is shared without transfer. Keep device creation opt-in and document upload, readback, ownership and lifetime at each boundary.
