# Limitations

## Missing and incomplete features

This inventory is intentionally conservative. A feature marked partial is not a drop-in replacement for the corresponding Node.js or Web implementation. A registry status of `implemented` means code is present, **not** that every specification edge case has passed conformance tests. See `compatibility.json`, `FEATURES.md`, [`API.md`](API.md), and `reports/` for the machine-readable inventory and measured results.

### ECMAScript gaps
- The gaps below describe the CrossJS helpers. The opt-in `crossjs/es/core-js` and `crossjs/web/core-js` entry point covers what core-js 3.51.0 provides.
- Broad ES2015–ES2026 coverage is not implemented. RC16 added `Array.prototype.toReversed`, `toSorted`, `toSpliced`, `with`, `Object.groupBy`, `Map.groupBy` and `Promise.try` as selective helpers. Current built-in coverage remains limited to the feature IDs in `compatibility.json`; complete spec edge cases and automatic installation into all realms are not guaranteed.
- The `crossjs/es/iterator-helpers` entry adds the synchronous ES2025 Iterator Helpers subset (`from`, `map`, `filter`, `take`, `drop`, `flatMap`, terminal helpers). Missing or incomplete areas still include Symbols, Reflect, Proxy fallbacks, complete iterator/generator and async-iterator semantics, Map/Set/WeakMap/WeakSet fallbacks, typed-array/DataView coverage, Intl, Temporal, decorators and the full Promise surface.
- No blanket Test262 conformance claim is made; only actually executed tests count.

### Node.js gaps
- `Buffer`, `process`, `util` and `string_decoder` are subsets. `crossjs/node/stream` re-exports the complete native `node:stream` API in Node; browser/worker builds use a queued stream subset. The `crossjs/node/path` and `crossjs/node/os` entry points use exact native passthroughs in Node; browser/worker conditional exports provide a POSIX-only path subset and a constrained OS facade with explicit sentinel values. Windows path semantics and real host OS facts are unavailable in those fallbacks. The Buffer adapter now covers common Node construction/view semantics, encodings, integer/float/BigInt access, searching, copying, `copyBytesFrom`, UTF-8/ASCII validation and transcode, but does not implement Node's pooled allocator or every release-specific edge. The util adapter adds Node-style `inspect`, `format` and `formatWithOptions`, custom inspection hooks, circular references, bounded depth/output, getters, collections, typed arrays, callback adapters and type predicates; ANSI coloring, proxy rendering, exact line-breaking and the full `util.types` API remain incomplete. The `events` adapter now implements core EventEmitter ordering, lifecycle events, error behavior, listener inspection, max-listener warnings and opt-in promise rejection capture; the `timers` adapter provides host-backed scheduling, abortable Promise helpers and async interval iteration. Neither adapter claims complete parity with every recent Node release; browser timers cannot implement process-liveness or ref/unref semantics. The process facade is returned only when no host process exists; it offers FIFO microtask-based `nextTick`, monotonic timing, a limited event API and synthetic metadata, but not Node's event-loop priority, OS process controls, real environment variables, terminal streams or filesystem working directory.
- RC16 added `node/fs` as a VirtualFS adapter, `node/assert` and `node/querystring` subsets. These are not full native Node modules. Missing major modules include complete `fs`/`fs.promises`, native `fs` streams and watchers, `cluster`, `http2`, `dns`, `dgram`, `repl`, `module`, `vm`, `inspector`, `perf_hooks`, `async_hooks`, `v8`, `zlib` and complete `crypto`. `http` and `https` are native-only in Node and explicitly unavailable in browser/worker runtimes. `net` and `tls` are native-only in Node and explicitly unavailable in browser/worker runtimes. `child_process` is a native passthrough in Node and explicitly unavailable in browser/worker runtimes. `node/worker_threads` is native in Node with a constrained browser facade. A `diagnostics_channel` module built from Deno is available.
- `PersistentVirtualFS` persists snapshots using IndexedDB when available (or process-local memory as a fallback); it is not transactional, multi-tab-safe or equivalent to a durable OS filesystem. VirtualFS is an in-memory adapter, not an operating-system filesystem: it does not provide complete POSIX/Windows path behavior, kernel-enforced permissions/ownership, complete descriptor semantics, atomicity, file locking, full symlink/hard-link semantics, native watchers, mount propagation for every operation, or complete Node `fs` streams. The current `node/fs` adapter adds callback/Promise wrappers and descriptor-backed incremental read/write streams where the VirtualFS backend supports descriptors; minimal backends use a documented buffered fallback. Its `open()` promise returns a virtual descriptor rather than a Node `FileHandle`. The browser/worker `node/stream` fallback supplies a queued stream subset with async iteration, piping, backpressure and pipeline/completion helpers; Node itself uses its native stream module.
- npm installation is not npm/Arborist parity: complete semver edge cases, peer-dependency placement, overrides, workspaces, optional/platform dependency rules, lockfile interoperability, registry signatures, provenance, all tar/PAX formats, lifecycle semantics and npm configuration are incomplete. Integrity verification does not itself establish publisher authenticity.
- Downloaded package code is not executed by CrossJS. CLI and lifecycle execution require an application-supplied trusted runner and an independently secured runtime; there is no complete Node process, module loader, shell, `require` resolver or native addon ABI.

### Web gaps
- The integrated layer provides native-first adapters and targeted subsets for Fetch/HTTP, WebSocket, EventSource, XHR, Streams, URL/URLPattern, Blob/File/FormData, Abort, storage, IndexedDB/Cache adapters, DOM-min/DOMParser, WebCrypto, WebAssembly/WASI and WebGPU capability detection. These are not blanket standards-parity claims.
- Full DOM/CSSOM/layout/paint, a complete HTML5 parser, Canvas/WebGL software engines, Web Audio/media codecs, WebRTC/WebTransport, Push/Service Worker runtime, full IndexedDB and Cache API semantics, a complete cookie jar, all Fetch/CORS algorithms, full WHATWG Streams edge cases, full URLPattern, pure-JS SubtleCrypto and complete platform security policies remain out of scope or partial.
- WebGPU and WebSocket prefer native implementations; optional Node adapters are host-dependent. The package does not emulate missing browser engines.

### Runtime and security gaps
- The Web Worker bridge helpers do not reproduce the complete browser Worker lifecycle or Node worker_threads semantics; the `node/worker_threads` subpath uses the native Node module and a documented browser facade.
- Compression depends on host CompressionStream/DecompressionStream support; no universal fallback is provided.
- The sandbox requires a separately hosted origin, strict CSP, correct iframe sandbox flags and deployment-specific isolation headers. The example configuration is a starting point, not a security certification.
- Browser, WPT and Test262 support remains unverified for any runtime/version not listed with measured results in the reports.

### Test and documentation limits
- Coverage reports are generated from V8 execution ranges and are an approximate **line-hit** metric for loaded source files. RC16 additionally reports explicitly instrumented branch points for selected API edge cases; this is not whole-project branch coverage and cannot prove correctness. Only files loaded by the test run contribute to this percentage; API inventory checks validate exports and documentation, not whether every API behavior has been exercised.
- API accuracy checks compare package export targets, the runtime feature registry and generated JSDoc entries. They cannot prove semantic parity; conformance suites are still required.

### Known missing features and compatibility boundaries

The following are **not implemented or not yet verified**. Do not infer support from a similarly named API.

**ECMAScript**
- Comprehensive ES2015–ES2026 polyfill coverage: Symbols, complete iterator protocols, Map/Set/WeakMap/WeakSet, generators/async generators, complete typed-array/DataView behavior, Intl, Temporal, decorators and the broader built-in method surface.
- Full spec conformance and test coverage for every implemented fallback across all supported engines.

**Node.js**
- Complete `node:fs` parity: native filesystem streams, `FileHandle`, `Dir`, watch edge cases, open flag/descriptor semantics beyond the documented subset, atomicity, permissions, ownership, ACLs, device files, sockets, platform-specific paths, complete errno behavior and native metadata semantics.
- Complete `Buffer`, `EventEmitter`, `stream`, `process`, `util`, timers and `string_decoder` parity, including every encoding, edge case and lifecycle event. `crossjs/node/path` and `crossjs/node/os` instead delegate directly to native Node implementations; VirtualFS path traversal and metadata remain separately scoped. The process fallback intentionally cannot reproduce Node's next-tick-before-Promise scheduling, real stdio, OS process controls or environment.
- `readline` is available only as a line-oriented stream subset; TTY editing, key bindings, completers and terminal cursor control remain unsupported.
- Browser/worker Node HTTP/HTTPS client/server and Agent APIs (`http` and `https` are native-only; use the Web Fetch API for browser requests). TCP sockets, TLS sockets, secure contexts and certificate stores (`net` and `tls` are native-only). Full `cluster`, `dns`, `http2`, `dgram`, `tty`, `zlib`, `inspector`, `async_hooks`, `perf_hooks`, `module`, `vm` and native addon APIs. Browser/worker process creation, shell execution and child-process IPC (`child_process` is native-only).
- A Node module loader with CommonJS resolution, ESM package conditions, native addon loading and full `process`/environment behavior.

**Web**
- Complete URL Standard and UTS #46/IDNA mapping and validation behavior.
- Complete Streams Standard algorithms, including all BYOB pull-into rules, transfer, tee/pipe cancellation and race behavior.
- Complete Fetch Standard behavior: browser-independent networking, cookies/credential store, cache, referrer policy, integrity, service-worker interception and every redirect/CORS edge case.
- Complete HTML form entry-list and multipart algorithms, all successful-control rules and all multipart parser edge cases.
- A full DOM/HTML/CSS implementation, layout/rendering, Cache Storage, Service Workers, WebTransport, WebRTC, complete canvas (see the README) and browser UI APIs. Modules for custom elements, observers, IndexedDB, WebSocket and WebGPU exist but are partial or host-dependent.

**VirtualFS and runtime**
- Durable, multi-tab-safe persistent storage and an OPFS adapter (`PersistentVirtualFS` only saves snapshots), quotas shared across mounts, mount forwarding for every filesystem method, mount unmount lifecycle coordination and filesystem transactions.
- Full Node descriptor semantics (`O_*` bit flags, numeric flags, descriptor duplication, read/write overloads for strings and typed views, streams, locking, sync guarantees and open-file behavior after rename/unlink).
- Complete symbolic-link/hard-link semantics for directory links, cross-device boundaries, link counts and every path traversal/error case. Permission and ownership fields are simulated metadata only; they are not security controls.
- Complete `statfs` capacity accounting, inode allocation, file timestamps/ownership persistence guarantees, watch event coalescing and platform-specific watcher behavior.
- npm Arborist-equivalent dependency solving, full semver (including all prerelease/build nuances), peer placement, peer auto-install, aliases, workspaces, overrides, optional platform filtering, lockfile parity, registry signatures/provenance, all tar/PAX/GNU formats and npm lifecycle behavior.
- A general Node CLI execution engine, shell/process model, CommonJS `require`, native module resolution, subprocess APIs and complete package runtime. CrossJS does not execute downloaded package code using `eval`/`Function`; `runBin` and lifecycle hooks require an application-provided trusted runner or separately configured isolated engine.
- Sandbox hardening beyond the bridge contract: deployment-specific CSP/COOP/COEP validation, browser process isolation guarantees, CPU/memory quotas, network policy enforcement and independent penetration testing. The sandbox page must be hosted on a dedicated origin and configured by the integrator.
- Automated release verification on every supported Chromium, Firefox, WebKit and Node version; official WPT/Test262 coverage remains incomplete until those suites actually run and pass.

### Missing and partial Web APIs

The integration preserves the upstream scope boundaries: full DOM/CSSOM/layout/paint, complete HTML5 parsing, Canvas/WebGL software engines, Web Audio/media codecs, WebRTC, Push/Service Worker runtime, real Notification permission UI, full IndexedDB, complete WHATWG Streams edge cases, full URLPattern, full WASI, embedded Wasmtime/Dawn binaries, pure-JS SubtleCrypto, SharedWorker, complete Custom Elements/Shadow DOM, Payment/Credential Management, Bluetooth/USB/Serial/HID, WebXR and full File System Access are not provided. See [Web strategy](../src/web/docs/STRATEGY.md), [architecture](../src/web/docs/ARCHITECTURE.md), and [API reference](../src/web/docs/API.md).
