# CrossJS WebPolyfills 1.3.0

## GitHub libraries used as design references (MIT)

| Missing feature | Reference | Internalized? |
|-----------------|-----------|---------------|
| Streams engine | [web-streams-polyfill](https://github.com/MattiasBuelens/web-streams-polyfill) | Minimal engine only (`installMinimalStreams`); full WPT suite remains external |
| FormData | [jimmywarting/FormData](https://github.com/jimmywarting/FormData) | Yes — pure JS + `toBlob()` |
| Blob | [eligrey/Blob.js](https://github.com/eligrey/Blob.js) | Yes — Blob/File helpers + FileReader |
| URLPattern | [kenchris/urlpattern-polyfill](https://github.com/kenchris/urlpattern-polyfill) | Yes — compact `:name` / `*` matcher |
| Fetch HTTP stack | undici / whatwg-fetch | **No** — still requires platform `fetch` |
| Wasm interpreter | various | **No** — native Wasm + WASI imports only |
| WebSocket | ws / native | **No** — transport cannot be polyfilled without a network stack |

See `THIRD_PARTY.md` for attribution. No full upstream trees are vendored;
implementations are original CrossJS code informed by those designs.

## Production dependencies

**None.**
