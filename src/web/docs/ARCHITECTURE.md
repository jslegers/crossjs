# Architecture

## Principles

1. **Native first** — never replace a working platform API.
2. **CrossJS-owned features** — Web API behavior lives in first-party `src/web` modules.
3. **Reusable utilities** — byte conversion and other feature-neutral helpers live in the top-level `src/util/` component; Web-only stream collection and resolver caching stay with their owning Web features.
4. **Optional transports** — network transports are supplied by the runtime; Node may use an externally installed optional `undici` package when native Fetch/WebSocket are unavailable.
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
│ Cross-domain utilities (byte views and concatenation)  │
├──────────────────────────────────────────┤
│ Host runtime APIs / optional external peers │
└──────────────────────────────────────────┘
```

CrossJS no longer bundles Undici or a second Web core-js bundle under
`src/web/vendor`. The legacy `web/core-js` entry delegates ECMAScript
polyfill installation to the ES domain. Web API polyfills are maintained in
CrossJS's own Web modules.

## HTTP and WebSocket

- Browsers and modern runtimes use their native Fetch and WebSocket APIs.
- Node uses native Fetch where available.
- If a Node runtime lacks a needed transport, consumers may install `undici`
  as an optional dependency. CrossJS does not ship or execute a bundled copy.
- CrossJS owns its Fetch adapters and EventSource parsing; the optional
  transport only supplies network I/O.

## Imports

```js
import { installAll } from "crossjs/web/install";
import { resolveHttpFetch } from "crossjs/web/fetch-http";
import { parseHTML } from "crossjs/web/dom-min";
```

Prefer subpath imports to avoid loading unrelated modules.
