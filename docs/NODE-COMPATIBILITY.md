# Node.js compatibility

CrossJS exposes Node-specific adapters under `crossjs/node/*`. The design is **native-first**: when a host already provides a native API, CrossJS preserves it where the module contract calls for passthrough. Browser and worker fallbacks are deliberately explicit subsets, not a second Node.js runtime.

## Compatibility layers

| Module | Behavior | Important boundary |
|---|---|---|
| `node:crypto` / `crossjs/node/crypto` | Native Node crypto passthrough | No crypto reimplementation; use the shared Web Crypto provider layer for cross-runtime code. |
| `crossjs/node/process` | Native process object in Node; constrained facade otherwise | No OS process, real environment, TTY or process control in browsers/workers. |
| `crossjs/node/url` | Native `node:url` passthrough in Node; browser `URL` and `URLSearchParams` constructors | Filesystem URL conversion, legacy parsing/resolution and Node HTTP helpers are unavailable outside Node. |
| `crossjs/node/console` | Native `node:console` passthrough in Node; browser facade forwards host-console methods | Node's `Console` stream-backed class and task/context helpers are unavailable outside Node. |
| `crossjs/node/punycode` | CrossJS-owned RFC 3492 Punycode implementation in Node, browsers and workers | Independent of the deprecated Node built-in; supports Unicode domain-label conversion and UCS-2 helpers. |
| `crossjs/node/sys` | Native deprecated `node:sys` alias passthrough in Node | Browser/worker use is explicitly unavailable; prefer `crossjs/node/util`. |
| `crossjs/node/fs` | Adapter over an injected VirtualFS | Does not read or write the host machine's disk. |
| `crossjs/node/fs/promises` | Exact native `node:fs/promises` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Filesystem promise operations require Node's host filesystem and are not redirected to the VirtualFS adapter. |
| `crossjs/node/stream` | Exact native `node:stream` passthrough in Node; queued stream subset in browser/worker builds | Node receives the complete host API. Browser/worker builds receive a portable fallback with documented subset semantics. |
| `crossjs/node/child_process` | Exact native `node:child_process` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Process creation, shell execution and IPC are not emulated outside Node. |
| `crossjs/node/http2` | Exact native `node:http2` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | HTTP/2 sessions, multiplexed streams and Node HTTP/2 servers are not emulated. |
| `crossjs/node/test` | Exact native `node:test` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Test runner hooks, mocks and suites require Node's test runner. |
| `crossjs/node/test/reporters` | Exact native `node:test/reporters` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Reporter implementations are Node test-runner facilities. |
| `crossjs/node/inspector/promises` | Native `node:inspector/promises` passthrough where the host Node version provides it; explicit unavailable-operation facade elsewhere | Requires Node 19 or newer; Node 18 does not provide this subpath. |
| `crossjs/node/sqlite` | Native `node:sqlite` passthrough where the host Node version provides it; explicit unavailable-operation facade elsewhere | Requires Node 22.5 or newer; Node 18 and 20 do not provide this module. |
| `crossjs/node/sea` | Native `node:sea` passthrough where the host Node version provides it; explicit unavailable-operation facade elsewhere | Requires Node 20.12 or newer; Node 18 does not provide this module. |
| `crossjs/node/stream/web` | Exact native `node:stream/web` passthrough in Node; browser/worker builds forward available Web Streams globals | The browser facade exposes host Web Streams constructors only; it does not emulate missing stream classes. |
| `crossjs/node/http` | Exact native `node:http` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node HTTP client/server, parser, Agent and message-stream semantics are not emulated. |
| `crossjs/node/https` | Exact native `node:https` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | HTTPS sockets, Agents and TLS-backed request/server semantics are not emulated. |
| `crossjs/node/net` | Exact native `node:net` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | TCP sockets, servers and address-family utilities require Node networking capabilities. |
| `crossjs/node/tls` | Exact native `node:tls` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | TLS sockets, secure contexts and certificate stores are not emulated in browser/worker runtimes. |
| `crossjs/node/dgram` | Exact native `node:dgram` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | UDP sockets and datagram transport are not emulated. |
| `crossjs/node/dns` | Exact native `node:dns` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | DNS resolver and `dns.promises` operations require host resolver access. |
| `crossjs/node/dns/promises` | Exact native `node:dns/promises` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Promise-based DNS lookups and resolver configuration require host resolver access. |
| `crossjs/node/cluster` | Exact native `node:cluster` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Cluster worker lifecycle and process coordination are not emulated. |
| `crossjs/node/repl` | Exact native `node:repl` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Interactive terminal REPL sessions are not available in browser/worker runtimes. |
| `crossjs/node/tty` | Exact native `node:tty` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Terminal devices, TTY streams and keypress handling require a Node terminal. |
| `crossjs/node/zlib` | Exact native `node:zlib` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node zlib streams, sync APIs and compression constants are not emulated. |
| `crossjs/node/async_hooks` | Exact native `node:async_hooks` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Async context tracking and Node async-resource hooks are not emulated. |
| `crossjs/node/inspector` | Exact native `node:inspector` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Inspector sessions and debugger control require the Node inspector. |
| `crossjs/node/module` | Exact native `node:module` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node module loading, `createRequire` and loader hooks are not emulated. |
| `crossjs/node/perf_hooks` | Exact native `node:perf_hooks` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Event-loop monitoring and Node performance observers are not emulated. |
| `crossjs/node/v8` | Exact native `node:v8` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | V8 heap diagnostics, serialization and engine controls are not emulated. |
| `crossjs/node/vm` | Exact native `node:vm` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node VM contexts and module evaluation are not emulated. |
| `crossjs/node/stream/promises` | Exact native `node:stream/promises` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node stream completion and pipeline promise helpers are not emulated. |
| `crossjs/node/timers/promises` | Exact native `node:timers/promises` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node timer promise scheduling and scheduler semantics are not emulated. |
| `crossjs/node/trace_events` | Exact native `node:trace_events` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node tracing categories and tracing sessions are not emulated. |
| `crossjs/node/wasi` | Exact native `node:wasi` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node's WASI runtime API is not emulated by this subpath. |
| `crossjs/node/domain` | Exact native `node:domain` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Deprecated domain error-context behavior is not emulated outside Node. |
| `crossjs/node/constants` | Exact native `node:constants` passthrough in Node; empty constants object in browser/worker builds | Host-specific platform and system constants are not synthesized. |
| `crossjs/node/stream/promises` | Exact native `node:stream/promises` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Uses Node's native stream completion and pipeline semantics. |
| `crossjs/node/stream/consumers` | Exact native `node:stream/consumers` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | Node stream-to-value consumers are not emulated. |
| `crossjs/node/worker_threads` | Exact native `node:worker_threads` passthrough in Node; Web Worker facade in browser/worker builds | The fallback maps Worker/MessageChannel/MessagePort/BroadcastChannel where available and exposes a worker-scope `parentPort` facade. Environment data is local to the current realm; `threadId` is only a synthetic 0/1 marker, `workerData` is normally undefined, and `SHARE_ENV` does not share state across workers. Thread addressing, VM-context transfer, transfer-protection and synchronous port receive are unavailable. |
| `crossjs/node/events` | Node-style EventEmitter semantics with a portable fallback | Core listener ordering, once/prepend, lifecycle events, error handling, listener limits and opt-in rejection capture; not every recent Node extension. |
| `crossjs/node/timers` | Host-backed timeout/interval/immediate functions and Promise timer helpers | Browser handles cannot keep a process alive; `ref()` / `unref()` semantics are unavailable outside Node. |
| `crossjs/node/buffer` | Uint8Array-backed Buffer implementation | Core construction, encoding, views, numeric accessors, searching, copying, transcode and inspection; no pooled unsafe allocator or complete module parity. |
| `crossjs/node/util` | Node-style formatting and inspection helpers | `inspect`, `format`, `formatWithOptions`, callback adapters, type predicates and MIME/argument helpers; advanced inspector features remain partial. |
| `crossjs/node/util/types` | Exact native `node:util/types` passthrough in Node; explicit unavailable-operation facade in browser/worker builds | V8-backed runtime type predicates are not emulated in browser/worker runtimes. |
| `crossjs/node/path` | Exact native `node:path` passthrough in Node; POSIX-only fallback in browser builds | Node exposes the complete API and both `posix` and `win32`; browser/worker builds expose a deliberately limited POSIX subset only. |
| `crossjs/node/os` | Exact native `node:os` passthrough in Node; constrained facade in browser builds | Browser/worker values are explicit sentinels, not claims about the underlying machine; real host facts are available only in Node. |

## Events and timers

`crossjs/node/events` provides an EventEmitter-compatible implementation with synchronous listener invocation, registration order, `once`, `prependListener`, `prependOnceListener`, `newListener` and `removeListener` notifications, unhandled `error` behavior, listener inspection, max-listener warnings and optional promise-rejection capture. Legacy `defineEvents`, bulk listener helpers and regular-expression `emitEvent` remain available. It is a maintained compatibility implementation, not a byte-for-byte replacement for every recent `node:events` extension.

`crossjs/node/timers` delegates scheduling to the host runtime and provides `setTimeout`, `clearTimeout`, `setInterval`, `clearInterval`, `setImmediate`, `clearImmediate` and a `promises` namespace with `setTimeout`, `setImmediate`, async-iterable `setInterval`, and `scheduler.wait()` / `scheduler.yield()`. Promise timers accept `AbortSignal`. Browser timer handles do not expose Node's `ref()`, `unref()`, `hasRef()` or process-liveness behavior.

## Buffer and util adapters

`crossjs/node/buffer` exports a Buffer-compatible `Uint8Array` subclass as its default export and exposes named `Buffer`, `SlowBuffer`, `constants`, `transcode`, `isUtf8` and `isAscii` helpers. ArrayBuffer inputs create shared views; typed-array inputs copy element values; `copyBytesFrom()` copies the selected typed-array element range. Supported encodings include UTF-8, hex, Base64/Base64URL, ASCII, Latin-1/binary and UTF-16LE/UCS-2. The adapter includes integer, floating-point, variable-width and BigInt accessors, search, copy/fill/compare, byte swaps and Node-style Buffer inspection. `allocUnsafe()` is intentionally zero-initialized, and the implementation does not reproduce Node's slab allocator or every version-specific error code.

`crossjs/node/util` provides `inspect()`, `format()`, `formatWithOptions()`, `inherits()`, deep equality, `promisify()`, `callbackify()`, `types`, `debuglog()`, `deprecate()`, `parseArgs()` and MIME helpers. Inspection supports custom hooks, circular references, depth limits, hidden own properties, getters, Maps, Sets, typed arrays and bounded output. Exact multiline layout, ANSI color styling, proxy inspection and the complete native `util.types` inventory are not claimed.

## Process adapter

Import the process adapter directly:

```js
import process from 'crossjs/node/process';

// Native Node process is returned unchanged in Node.js.
console.log(process.platform, process.cwd());
```

In browser and worker realms, the fallback exposes stable metadata and the subset that can be meaningfully represented without an operating system:

- FIFO `nextTick(callback, ...args)` scheduling using the host microtask queue.
- Monotonic `hrtime()`, `hrtime.bigint()` and `uptime()`, using `performance.now()` when available.
- Process-style event registration, one-shot listeners, removal, event inspection and unhandled `error` behavior.
- Synthetic `env`, `argv`, `versions`, `cwd()`, `umask()`, CPU/resource and memory usage values.
- `emitWarning()` with console reporting and a `warning` event.

The fallback's `nextTick` uses microtasks; it cannot reproduce Node's dedicated next-tick queue priority relative to Promise jobs. Browser/worker `stdin`, `stdout` and `stderr` are `null`. `chdir()`, `exit()`, `abort()` and `kill()` throw an error with code `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`. Environment values are not copied from arbitrary page globals.

## Virtual filesystem and streams

Create an fs adapter by injecting a VirtualFS instance:

```js
import { VirtualFS } from 'crossjs/util/runtime';
import fsAdapter from 'crossjs/node/fs';

const vfs = new VirtualFS();
const fs = fsAdapter.createFsAdapter(vfs);
fs.writeFileSync('/notes.txt', 'hello');
const text = fs.readFileSync('/notes.txt', 'utf8');
```

The adapter exposes supported synchronous operations, callback/Promise wrappers, and `createReadStream()` / `createWriteStream()` helpers. Descriptor-capable VirtualFS backends read and write incrementally, support inclusive `start`/`end` ranges, common string encodings, append flags, byte accounting and automatic descriptor cleanup. Minimal filesystem-like backends use an explicit chunked-read/buffered-write fallback. Promise methods remain limited to the backend's supported operations; `open()` returns a virtual descriptor, not Node's `FileHandle`. This is a virtual-filesystem adapter, not a replacement for host disk access or native watcher semantics.

In Node.js, `crossjs/node/stream` re-exports the complete native `node:stream` module unchanged, including advanced stream classes, helpers, lifecycle semantics and the `promises` namespace. Browser/worker builds resolve a deliberately limited portable fallback with queued readable/writable primitives, transforms, pass-through streams, async iteration, piping with backpressure, `pipeline()` and completion helpers. The VirtualFS `node/fs` adapter uses that portable stream implementation internally in both module formats so its behavior remains consistent across runtimes.

## Validation

The Node test matrix exercises both module formats, browser-fallback behavior in isolated VM realms, invalid inputs, asynchronous completion, cancellation/destruction and error propagation. Run:

```sh
npm run test:node
npm run test:node-parity
npm run test:api
npm run test:traceability
npm run docs:verify
```

A passing test suite is evidence for the covered cases, not a blanket claim of Node.js API compatibility. Consult [FEATURES.md](../FEATURES.md), [LIMITATIONS.md](LIMITATIONS.md) and [the generated Node API reference](../src/node/docs/API.md) before relying on an adapter.

## TypeScript declaration scope

Node declarations remain conditional on the package export map, with separate browser declarations where the runtime contract differs. The `npm run test:types` gate now inventories every concrete `crossjs/node/*` subpath alongside ECMAScript shims, foundational Web polyfills and utility exports. Explicit contracts cover the process facade/native process surface, StringDecoder and diagnostics_channel; all other Node declarations are resolved and compiled, but their full signature semantics still need focused assertions before claiming complete Node API parity.
