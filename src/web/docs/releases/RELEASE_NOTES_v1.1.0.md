# CrossJS WebPolyfills 1.1.0

## Release scope

This release expands the v1.0.0 baseline with additional Web
compatibility modules and Node interop while preserving the original design
rules (feature detection, no silent global overwrites, explicit errors).

### Retained from v1.0.0 / v0.9.0

- DOM selector / traversal helpers and opt-in installer
- Promise-oriented Web Storage adapter and in-memory storage
- IndexedDB request / transaction / open / record helpers
- Cache Storage adapter

### New in 1.1.0

| Module | Purpose |
|--------|---------|
| `fetch.js` | Resolve / adapt platform `fetch` |
| `streams.js` | Streams presence probes, identity transform, buffer helper |
| `webcrypto.js` | SubtleCrypto + getRandomValues adapter |
| `url.js` | URL, URLSearchParams, URLPattern (native preferred) |
| `wasm.js` | compile / instantiate / instantiateStreaming wrappers |
| `node-adapters.js` | Node detection, compat global, runtime report |

### Tooling

- `npm run report:compat` – writes `docs/compat-report-latest.json`
- `npm run bench:smoke` – lightweight Node performance smoke
- `browser-tests/` – documented placeholder for real-browser runners

## Compatibility and support

- Node.js 18+ is required for the package’s automated tests and scripts.
- Adapters use native browser / Node facilities when present; they do not
  emulate missing APIs (except a deliberately limited URLPattern fallback).
- Full software WebAssembly interpretation, complete Streams Standard polyfill,
  and legacy-browser transpiled bundles are **not** claimed by this release.

## Known limitations

- Earlier source snapshots (v0.4–v0.8) remain unavailable; reconstruction is
  limited to the modules that shipped in the v1.0.0 archive plus the new
  surface described above.
- Chromium / Firefox / WebKit automation is not executed inside this package;
  CI must supply browsers and runners.
- Performance numbers from `bench:smoke` are indicative only.
- URLPattern fallback is pathname-only and not a complete WHATWG implementation.

## Verification

```sh
npm test
npm run lint
npm run verify:release
npm run report:compat
npm run bench:smoke
```
