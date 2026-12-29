# v1.10.0 — Spec depth + missing web APIs

## Deeper pure-JS

- **Streams:** ReadableStream / WritableStream / TransformStream + queuing strategies
- **URLPattern:** protocol/hostname/port/pathname/search/hash, `:name`, `*`, limited groups
- **FormData / Blob / File / FileReader:** iteration, toBlob multipart, slice, stream, data URL
- **WASI:** args, environ, clocks, random, fd_read/write, proc_exit (still not full Preview 1/2)
- **WebCrypto:** native + `node:crypto.webcrypto` ensure (still no pure-JS SubtleCrypto)

## New APIs (installAll)

- BroadcastChannel, navigator.locks, XMLHttpRequest (via fetch), EventSource
- MutationObserver / ResizeObserver / IntersectionObserver / PerformanceObserver (subsets)
- createNodeWorker (Node worker_threads), file-backed storage helper
- Permissions / Notification stubs; WebRTC remains unsupported in-package
