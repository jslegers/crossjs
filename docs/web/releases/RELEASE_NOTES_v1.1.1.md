# CrossJS WebPolyfills 1.1.1

## Addressing remaining gaps (with Deno as reference)

This patch uses design patterns from [denoland/deno](https://github.com/denoland/deno)
(MIT) without copying Deno-internal runtime code.

### Streams
Deno implements a full WHATWG Streams engine in `ext/web/06_streams.js` (~8k LOC)
backed by ops and primordials. That implementation is not portable as a polyfill.
CrossJS therefore:
- Continues to **prefer native** streams.
- Adds portable utilities (`readableStreamFrom`, `concatReadableStreams`) in the
  style of Deno / `@std/streams`.
- Provides `ensureStreams()` which fails with explicit guidance to load
  `web-streams-polyfill` (or use Node 18+ / modern browsers / Deno).

### WebAssembly
Deno does not ship a software Wasm interpreter either; it uses the host engine
and optionally WASI. CrossJS adds `createWasiContext()` — a minimal
`wasi_snapshot_preview1` import object for native modules — and documents that
a software interpreter remains out of scope.

### Browser automation
Playwright-based smoke scripts for Chromium, Firefox and WebKit are included
under `browser-tests/`. They remain optional (Playwright is a dev dependency of
the consumer CI, not of this package).

### Earlier milestones
v0.4–v0.8 source snapshots were never available; reconstruction remains the
v1.0.0 modules plus the v1.1.x surface.

## Verification

```sh
npm test
npm run lint
npm run verify:release
npm run report:compat
# optional, after installing playwright:
# npm run test:browser:chromium
```
