# Web API examples

Run from the package root:

```bash
node src/web/examples/01-install-all.mjs
node src/web/examples/02-fetch-and-xhr.mjs
node src/web/examples/03-dom-min.mjs
node src/web/examples/04-streams-formdata.mjs
node src/web/examples/05-wasm-wasi.mjs
node src/web/examples/06-broadcast-locks.mjs
```

| File | Demonstrates |
|------|----------------|
| `01-install-all.mjs` | `installAll`, `featureReport` |
| `02-fetch-and-xhr.mjs` | `resolveHttpFetch`, XHR on fetch |
| `03-dom-min.mjs` | `parseHTML`, selectors, `DOMParser` |
| `04-streams-formdata.mjs` | Streams fallback, FormData `toBlob` |
| `05-wasm-wasi.mjs` | Host Wasm, WASI context |
| `06-broadcast-locks.mjs` | BroadcastChannel, locks |

These examples exercise browser-facing compatibility APIs and host integration. They are not numerical-compute benchmarks and do not imply that WebGPU/WebGL providers accelerate every utility operation. Optional device/native integrations should be tested separately on supported hardware.

Documentation: [Web API reference](../docs/API.md),
[Web guide](../docs/GUIDE.md), [compatibility notes](../docs/COMPATIBILITY.md),
and the [root API/support matrix](../../../README.md#api-and-support-matrix).
