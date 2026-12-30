# Node.js compatibility

CrossJS exposes Node-specific adapters under `crossjs/node/*`. The design is **native-first**: when a host already provides a native API, CrossJS preserves it where the module contract calls for passthrough. Browser and worker fallbacks are deliberately explicit subsets, not a second Node.js runtime.

## Compatibility layers

| Module | Behavior | Important boundary |
|---|---|---|
| `node:crypto` / `crossjs/node/crypto` | Native Node crypto passthrough | No crypto reimplementation; use the shared Web Crypto provider layer for cross-runtime code. |
| `crossjs/node/process` | Native process object in Node; constrained facade otherwise | No OS process, real environment, TTY or process control in browsers/workers. |
| `crossjs/node/fs` | Adapter over an injected VirtualFS | Does not read or write the host machine's disk. |
| `crossjs/node/stream` | Readable, Writable, Duplex, Transform and PassThrough subset | Not full Node stream conformance or a replacement for `node:stream`. |
| `crossjs/node/events` | EventEmitter compatibility subset | Listener and error semantics are not exhaustive Node parity. |
| `crossjs/node/path`, `os`, `timers`, `util`, `buffer` | Focused compatibility adapters | See the generated API reference and limitations inventory for exact scope. |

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
import VirtualFS from 'crossjs/util/runtime/virtual-fs';
import { createFsAdapter } from 'crossjs/node/fs';

const vfs = new VirtualFS();
const fs = createFsAdapter(vfs);
fs.writeFileSync('/notes.txt', 'hello');
const text = fs.readFileSync('/notes.txt', 'utf8');
```

The adapter exposes supported synchronous operations, callback/Promise wrappers, and basic `createReadStream()` / `createWriteStream()` helpers. Read streams support async iteration and byte accounting; write streams persist their buffered output to the supplied VirtualFS on completion. This is a convenience adapter for virtual files, not a complete replacement for Node's filesystem, descriptors, watchers, `FileHandle` or native disk streams.

The stream compatibility module provides queued readable and writable primitives, transforms, pass-through streams, async iteration, piping with backpressure, `pipeline()` and completion helpers. Its implementation is tested in both CommonJS and ESM forms. Use native `node:stream` in Node.js applications that require full Node lifecycle semantics, advanced stream composition or complete interoperability guarantees.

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
