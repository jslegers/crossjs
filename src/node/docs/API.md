# CrossJS NODE — API reference

> Generated from the aggregate public API reference and component source JSDoc. Do not edit directly.

Public API entries: 54.

### Module: `node.assert`

**Module:** `node.assert`
**Source:** `src/node/assert.cjs`

Node assert subset with strict and deep equality helpers.
### Module: `node.async_hooks`

**Module:** `node.async_hooks`
**Source:** `src/node/async_hooks.cjs`

Native Node.js async_hooks API passthrough.
### Module: `node.buffer`

**Module:** `node.buffer`
**Source:** `src/node/buffer.cjs`

Node Buffer compatibility implementation. Provides Node-style typed-array-backed construction, shared ArrayBuffer views, typed-array element copies, common encodings, numeric and BigInt accessors, searching, copying, transcode and custom inspection.
### Module: `node.child_process`

**Module:** `node.child_process`
**Source:** `src/node/child_process.cjs`

Native Node.js child_process API passthrough. Browser and worker consumers receive explicit unsupported-operation errors.
### Module: `node.cluster`

**Module:** `node.cluster`
**Source:** `src/node/cluster.cjs`

Native Node.js cluster API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.console`

**Module:** `node.console`
**Source:** `src/node/console.cjs`

Native Node.js console API passthrough.
### Module: `node.constants`

**Module:** `node.constants`
**Source:** `src/node/constants.cjs`

Native Node.js platform and system constants API passthrough.
### Module: `node.crypto`

**Module:** `node.crypto`
**Source:** `src/node/crypto.cjs`

Native Node.js crypto API passthrough. Node's crypto module is already a native cryptographic provider. Keep its return types, callbacks, errors, constants and full API surface unchanged. For the cross-runtime Web Crypto contract use crossjs/util/crypto or crossjs/web/webcrypto and inject node:crypto.webcrypto explicitly.
### Module: `node.dgram`

**Module:** `node.dgram`
**Source:** `src/node/dgram.cjs`

Native Node.js dgram API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.dns`

**Module:** `node.dns`
**Source:** `src/node/dns.cjs`

Native Node.js dns API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.dns.promises`

**Module:** `node.dns.promises`
**Source:** `src/node/dns-promises.cjs`

Native Node.js dns/promises API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.domain`

**Module:** `node.domain`
**Source:** `src/node/domain.cjs`

Native Node.js legacy domain error-context API passthrough.
### Module: `node.events`

**Module:** `node.events`
**Source:** `src/node/events.cjs`

Node-compatible EventEmitter adapter. Provides Node-style listener ordering, one-shot listeners, error handling, listener lifecycle events, max-listener warnings and inspection methods. Additional legacy bulk-listener helpers are retained for compatibility.
### Module: `node.fs`

**Module:** `node.fs`
**Source:** `src/node/fs.cjs`

Node-style filesystem adapter for a VirtualFS instance. The adapter deliberately exposes only operations supported by its backend. Async methods accept callbacks or return promises; descriptor-capable backends support bounded, incremental read/write streams with byte accounting and auto-close. Minimal backends retain a chunked snapshot-read and buffered-write fallback.
### Module: `node.fs.promises`

**Module:** `node.fs.promises`
**Source:** `src/node/fs-promises.cjs`

Native Node.js fs/promises API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.http`

**Module:** `node.http`
**Source:** `src/node/http.cjs`

Native Node.js http API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.http2`

**Module:** `node.http2`
**Source:** `src/node/http2.cjs`

Native Node.js http2 API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.https`

**Module:** `node.https`
**Source:** `src/node/https.cjs`

Native Node.js https API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.inspector`

**Module:** `node.inspector`
**Source:** `src/node/inspector.cjs`

Native Node.js inspector API passthrough.
### Module: `node.inspector_promises`

**Module:** `node.inspector_promises`
**Source:** `src/node/inspector-promises.cjs`

Native Node.js promise-based inspector API passthrough.
### Module: `node.module`

**Module:** `node.module`
**Source:** `src/node/module.cjs`

Native Node.js module API passthrough.
### Module: `node.net`

**Module:** `node.net`
**Source:** `src/node/net.cjs`

Native Node.js net API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.os`

**Module:** `node.os`
**Source:** `src/node/os.cjs`

Native Node.js operating-system compatibility adapter. Exposes the complete host OS API without synthesizing machine information.
### Module: `node.path`

**Module:** `node.path`
**Source:** `src/node/path.cjs`

Native Node.js path compatibility adapter. Exposes the complete platform-aware Node path API, including posix and win32.
### Module: `node.perf_hooks`

**Module:** `node.perf_hooks`
**Source:** `src/node/perf_hooks.cjs`

Native Node.js perf_hooks API passthrough.
### Module: `node.process`

**Module:** `node.process`
**Source:** `src/node/process.cjs`

Process compatibility adapter. Uses the host process unchanged when one exists. In browser and worker realms, exposes a deliberately constrained process facade with FIFO nextTick scheduling, monotonic timing, mutable environment metadata and EventEmitter-style lifecycle events. It does not emulate an OS process.
### Module: `node.punycode`

**Module:** `node.punycode`
**Source:** `src/node/punycode.cjs`

Cross-platform Punycode compatibility API (RFC 3492). Uses CrossJS-owned code rather than the deprecated node:punycode built-in.
### Module: `node.querystring`

**Module:** `node.querystring`
**Source:** `src/node/querystring.cjs`

Node querystring encoder/decoder subset.
### Module: `node.readline`

**Module:** `node.readline`
**Source:** `src/node/readline.cjs`

Node.js readline compatibility subset. Provides line-oriented input, prompt/question helpers and async iteration. Terminal key bindings, cursor editing, completers and full TTY behavior are intentionally outside this implementation.
### Module: `node.repl`

**Module:** `node.repl`
**Source:** `src/node/repl.cjs`

Native Node.js repl API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.sea`

**Module:** `node.sea`
**Source:** `src/node/sea.cjs`

Native Node.js Single Executable Applications asset API passthrough.
### Module: `node.sqlite`

**Module:** `node.sqlite`
**Source:** `src/node/sqlite.cjs`

Native Node.js SQLite database API passthrough.
### Module: `node.stream`

**Module:** `node.stream`
**Source:** `src/node/stream.cjs`

Native Node.js stream API passthrough. In Node, expose the host module unchanged. Browser and worker consumers use the explicitly scoped portable fallback through the package browser export.
### Module: `node.stream_consumers`

**Module:** `node.stream_consumers`
**Source:** `src/node/stream-consumers.cjs`

Native Node.js stream consumption helpers passthrough.
### Module: `node.stream_promises`

**Module:** `node.stream_promises`
**Source:** `src/node/stream-promises.cjs`

Native Node.js stream promise utilities passthrough.
### Module: `node.stream_web`

**Module:** `node.stream_web`
**Source:** `src/node/stream-web.cjs`

Native Node.js Web Streams API passthrough.
### Module: `node.stream.promises`

**Module:** `node.stream.promises`
**Source:** `src/node/stream-promises.cjs`

Native Node.js stream/promises API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.string_decoder`

**Module:** `node.string_decoder`
**Source:** `src/node/string-decoder.cjs`

StringDecoder compatibility subset. Exports incremental decoding helpers for supported text encodings.
### Module: `node.sys`

**Module:** `node.sys`
**Source:** `src/node/sys.cjs`

Native deprecated Node.js sys alias passthrough.
### Module: `node.test`

**Module:** `node.test`
**Source:** `src/node/test.cjs`

Native Node.js test runner API passthrough.
### Module: `node.test_reporters`

**Module:** `node.test_reporters`
**Source:** `src/node/test-reporters.cjs`

Native Node.js test runner reporter API passthrough.
### Module: `node.timers`

**Module:** `node.timers`
**Source:** `src/node/timers.cjs`

Node-compatible timers with browser fallbacks. Exposes timeout, interval and immediate scheduling plus abortable Promise helpers and async interval iteration. Uses the host's native scheduling primitives. Browser handles cannot keep a process alive or expose ref/unref.
### Module: `node.timers.promises`

**Module:** `node.timers.promises`
**Source:** `src/node/timers-promises.cjs`

Native Node.js timers/promises API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.tls`

**Module:** `node.tls`
**Source:** `src/node/tls.cjs`

Native Node.js tls API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.trace_events`

**Module:** `node.trace_events`
**Source:** `src/node/trace_events.cjs`

Native Node.js tracing category and tracing-session API passthrough.
### Module: `node.tty`

**Module:** `node.tty`
**Source:** `src/node/tty.cjs`

Native Node.js tty API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.url`

**Module:** `node.url`
**Source:** `src/node/url.cjs`

Native Node.js URL API passthrough.
### Module: `node.util`

**Module:** `node.util`
**Source:** `src/node/util.cjs`

Node util compatibility layer. Provides Node-style object inspection and printf formatting, circular references, custom inspection hooks, type predicates, callback adapters, deep equality, argument parsing and MIME helpers.
### Module: `node.util.types`

**Module:** `node.util.types`
**Source:** `src/node/util-types.cjs`

Native Node.js util/types API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
### Module: `node.v8`

**Module:** `node.v8`
**Source:** `src/node/v8.cjs`

Native Node.js v8 API passthrough.
### Module: `node.vm`

**Module:** `node.vm`
**Source:** `src/node/vm.cjs`

Native Node.js vm API passthrough.
### Module: `node.wasi`

**Module:** `node.wasi`
**Source:** `src/node/wasi.cjs`

Native Node.js WASI runtime API passthrough.
### Module: `node.worker_threads`

**Module:** `node.worker_threads`
**Source:** `src/node/worker_threads.cjs`

Native Node.js worker_threads API passthrough. Browser and worker consumers receive the explicitly scoped Web Worker facade.
### Module: `node.zlib`

**Module:** `node.zlib`
**Source:** `src/node/zlib.cjs`

Native Node.js zlib API passthrough. Browser and worker consumers receive explicit unavailable-operation errors.
