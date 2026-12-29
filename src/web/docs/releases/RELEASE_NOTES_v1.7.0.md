# CrossJS WebPolyfills 1.7.0 — Vendored undici

## Change

**undici is internalized** under `packages/polyfills/src/vendor/undici/` (MIT).

On Node, when `globalThis.fetch` / `WebSocket` are missing, CrossJS loads the
vendored copy — no `npm install undici` required.

```js
import { resolveHttpFetch, resolveWebSocket, loadVendoredUndici } from "crossjs-webpolyfills";

const http = await resolveHttpFetch(); // native or vendored-undici
const { WebSocket } = await resolveWebSocket();
const { module } = await loadVendoredUndici(); // full undici surface on Node
```

## Notes

- undici is **Node-only** (node:net / node:tls). Browsers continue to use native APIs.
- LICENSE retained at `vendor/undici/LICENSE`.
- Optional peerDependency `undici` remains for users who prefer a separate install; vendored copy is the default fallback.
