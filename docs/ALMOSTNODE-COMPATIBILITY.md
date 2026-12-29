# Feature comparison: CrossJS and almostnode

Reference project: [macaly/almostnode](https://github.com/macaly/almostnode). Its README describes an experimental browser-hosted Node.js-like runtime, rather than a standalone polyfill library.

## Capabilities highlighted by almostnode

The project documents an in-memory POSIX-style VirtualFS; Node module shims; client-side npm package installation; execution of package CLIs; Vite and Next.js development servers; HMR; TypeScript/TSX transformation using esbuild-wasm; optional worker execution; a Service Worker URL bridge; and a cross-origin sandbox mode for untrusted code.

## CrossJS overlap

| almostnode capability | CrossJS status | Assessment |
|---|---|---|
| Node API shims | Partial overlap: Buffer, events, OS, path, process, streams, timers, util and string decoder | Core area of overlap; continue improving standards and Node parity. |
| Virtual filesystem | Not included | Separate runtime subsystem; do not fold into the polyfill core. |
| npm/package manager and CLI execution | Not included | Out of scope for a compatibility primitives package. Could be a separate companion package. |
| Vite/Next dev servers and HMR | Not included | Framework runtime feature, not a web polyfill. |
| TypeScript/TSX via esbuild-wasm | Not included | Useful companion integration; not a reason to bundle a compiler into CrossJS. |
| Worker execution | Not a general-purpose worker runtime | Potential future companion module; preserve explicit lifecycle and transfer semantics. |
| Service Worker bridge | Not included | Candidate for an optional adapter, not core. |
| Cross-origin sandbox | Not a complete execution sandbox | Important security gap only if CrossJS adds untrusted-code execution. Do not claim isolation from a same-origin wrapper. |
| Crypto and compression shims | Not a broad Node-compatible module surface | Strong candidates for future API expansion, using native Web Crypto/Compression Streams first and optional Node adapters where appropriate. |
| Networking modules (`net`, `tls`, `dns`, `dgram`) | Not equivalent to real sockets | Browser security model prevents transparent TCP/UDP emulation; document capability limits rather than provide misleading stubs. |

## Recommended CrossJS roadmap from this comparison

1. Expand **Web Crypto** coverage and tests, preferring native `crypto.subtle` and `getRandomValues` where available. Keep Node `crypto` compatibility as a clearly scoped adapter rather than pretending the browser exposes Node's full crypto surface.
2. Add **Compression Streams** feature detection and standards-compatible fallbacks/adapters for gzip/deflate where the runtime supports them. Avoid bundling a large compression engine unless benchmarks justify it.
3. Evaluate **worker utilities** as an optional package: message-channel request/response, cancellation, transferable buffers and worker lifecycle helpers. Do not conflate this with Node's complete `worker_threads` implementation.
4. Consider a separate **CrossJS Runtime** companion for VirtualFS, npm package installation and CLI execution. Keep the existing polyfill package small, tree-shakeable and dependency-light.
5. Do not promise `net`, `tls`, `dns` or `dgram` socket parity in browsers. Expose explicit unsupported-capability results or adapters to user-provided transports.

almostnode is marked experimental by its own README. Its feature list is a useful product-scope reference, not evidence that every listed API is complete or standards-conformant. CrossJS should adopt the architectural ideas that fit its scope without copying its entire runtime.
