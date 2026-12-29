# Web API examples

Run from the package root:

```bash
node examples/web/01-install-all.mjs
node examples/web/02-fetch-and-xhr.mjs
node examples/web/03-dom-min.mjs
node examples/web/04-streams-formdata.mjs
node examples/web/05-wasm-wasi.mjs
node examples/web/06-broadcast-locks.mjs
```

| File | Demonstrates |
|------|----------------|
| `01-install-all.mjs` | `installAll`, `featureReport` |
| `02-fetch-and-xhr.mjs` | `resolveHttpFetch`, XHR on fetch |
| `03-dom-min.mjs` | `parseHTML`, selectors, `DOMParser` |
| `04-streams-formdata.mjs` | Streams fallback, FormData `toBlob` |
| `05-wasm-wasi.mjs` | Host Wasm, WASI context |
| `06-broadcast-locks.mjs` | BroadcastChannel, locks |

Documentation: [Web API reference](../../docs/web/API.md),
[Web guide](../../docs/web/GUIDE.md), [compatibility notes](../../docs/web/COMPATIBILITY.md),
and the [root API/support matrix](../../README.md#api-and-support-matrix).
