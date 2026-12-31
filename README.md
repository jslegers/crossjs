# CrossJS

> Utility architecture: array and legacy `Arrays` helpers share `crossjs/util/array`; machine-learning math and tensor-layout helpers share `crossjs/util/ml`; serialization, CSV, streaming, archive and compression helpers share `crossjs/util/io`. CommonJS and ESM entry points use the same canonical modules.

**Cross-platform JavaScript compatibility and utility library.**

CrossJS is organized around four components: ECMAScript standards, Node.js standards, Web-platform standards, and reusable cross-platform utilities. It prefers native platform behavior, provides selective compatibility installers, and keeps imports side-effect-free.

> **Release candidate · `1.0.0-rc.21` · Experimental**
>
> Most compatibility APIs implement a tested subset, not complete standards conformance. Check the [feature registry](FEATURES.md), [support matrix](#support-and-limitations), and [limitations](docs/LIMITATIONS.md) before depending on an API.

## Install

```sh
npm install crossjs
```

Node.js 18 or newer is supported. Optional transports are loaded only when needed; native APIs are preferred.

## Architecture

The shared data, memory, compute-backend and ML interoperability direction is documented in the [compute and interoperability architecture](docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md). It builds on the existing utility data and GPU APIs; the roadmap clearly distinguishes implemented capabilities from planned work.


The maintained implementation tree and the published package use the same four-part structure:

| Component | Responsibility | Examples |
|---|---|---|
| **`es`** | ECMAScript features that are not specific to Node.js or browsers | Array methods, iterator helpers, Promise features, opt-in core-js |
| **`node`** | Node.js APIs and Node-specific compatibility | Native crypto passthrough, Buffer and util compatibility, EventEmitter, streams, VirtualFS filesystem adapter, process facade, timers and path |
| **`web`** | Browser and Web-platform standards | Fetch, Streams, URL, Blob, FormData, DOM, Canvas, Web Crypto |
| **`util`** | Low-level, reusable, cross-platform utilities that extend standard behavior | Bytes, collections, array statistics and transforms, ML/tensor math, I/O, runtime helpers |

`src/index.cjs` is the root compatibility registry and installer. The four directories above are the only component directories directly under `src/`. Utility submodules live inside `src/util/`; they are not additional top-level components.

### Import and installation model

Imports are side-effect-free: importing CrossJS does not patch globals. Installers preserve native implementations by default, and global changes happen only when an installer is explicitly called.

```js
import { install, installGroup } from 'crossjs';

// Install selected ECMAScript and Node features.
install({ features: ['es.array.at', 'node.events'] });

// Or install a complete component group.
installGroup('es');
```

For CommonJS:

```js
const crossjs = require('crossjs');
crossjs.install({ groups: ['es', 'node'] });
```

For standalone modules, import only the functionality you need:

```js
import path from 'crossjs/node/path';
import Buffer from 'crossjs/node/buffer';
import { createZip, readZip } from 'crossjs/util/io';
import { softmax, computeStrides } from 'crossjs/util/ml';

path.join('/srv', 'app', '../data.json');
Buffer.from('hi').toString('hex');
```

### Native-first and lazy loading

CrossJS resolves compatibility implementations on demand. The CommonJS root entry loads only the feature registry and resolver; `detect()` and `capabilities()` use metadata and do not import component implementations. Accessing a compatibility export (for example `crossjs.URL`) loads only that implementation and its actual dependencies. During installation, native capabilities are checked before a fallback module is loaded.

```js
const crossjs = require('crossjs');

// No ES, Node or Web implementation modules are loaded by this import.
const native = crossjs.detect();

// Only the selected feature is resolved; an existing native implementation is retained.
crossjs.install({ features: ['web.url'] });
```

For ESM, existing root named exports remain synchronous and retain their established behavior. Static ESM named exports must be linked before evaluation, so the legacy `crossjs` root continues to load its compatibility export modules. For a lightweight, asynchronous ESM entry point, use `crossjs/lazy`:

```js
import { loadFeature, installFeature } from 'crossjs/lazy';

const urlModule = await loadFeature('web.url');
await installFeature('web.url');
```

The async resolver is backed by the same generated feature registry as CommonJS. It caches successful module loads and retries failed imports rather than retaining rejected promises. Import a focused package subpath when a synchronous ESM API is required and startup cost matters.

The CommonJS `crossjs/util` aggregate is a lazy namespace: property access loads only the utility module that owns that export, while enumeration preserves the complete export-key surface. The existing ESM `crossjs/util` aggregate keeps its synchronous named exports. For lazy ESM utility loading, use `crossjs/util/lazy`:

```js
import { loadUtilModule, loadUtils } from 'crossjs/util/lazy';

const { range } = await loadUtilModule('array');
const textTools = await loadUtils(['string', 'object']);
```

The registry source is `src/util/runtime/feature-registry.json`. Generated CommonJS/ESM registry files and ESM dynamic-import loaders are checked by `npm run test:generated`. The utility export index is generated from the canonical module order in `src/util/modules.cjs`.

### Utility modules

The `util` component groups general-purpose APIs by responsibility:

| Module | What it provides |
|---|---|
| `crossjs/util` | General helpers, collections, dates, strings, async and byte utilities; preserves native/date/promise helper names at the aggregate entry |\n| `crossjs/util/array` | Iterable and array-like transforms, statistics, normalization, rescaling and aligned x/y-series helpers |
| `crossjs/util/io` | Text/JSON/CSV and byte I/O, ZIP archives, CRC-32 and BZIP2 decompression |
| `crossjs/util/ml` | Unified machine-learning math, vector distances and regression metrics, plus tensor primitives: softmax, FFT, similarity, DTW, tensor shape/stride, broadcasting, axis and dtype helpers |
| `crossjs/util/runtime` | Virtual filesystem, package installer, sandbox/worker adapters, crypto and compression |
| `crossjs/util/bigeasy` | Node-only namespace for 35 Alan Gutierrez modules, the internalized B-tree legacy source, Destructible and their local dependency closure; all license notices are consolidated in one file |

Tensor helpers and numerical ML primitives are one public API at `crossjs/util/ml`; there is no separate tensor component. The former `crossjs/util/tensor` path remains a compatibility alias to the same combined module. General-purpose descriptive statistics, normalization, rescaling and aligned x/y series operations live in `crossjs/util/array`.

The former `crossjs/io` and `crossjs/runtime` entry points remain compatibility aliases. New code should use `crossjs/util/io` and `crossjs/util/runtime`. The Bigeasy namespace is intentionally Node-only; see the [component guide](src/util/bigeasy/README.md), [runnable examples](src/util/examples/README.md), and [consolidated license](src/util/bigeasy/LICENSE).

## Examples

Runnable examples are indexed in [docs/EXAMPLES.md](docs/EXAMPLES.md). Each component owns its API documentation and examples under matching `docs/` and `examples/` folders:

- [ECMAScript examples and docs](src/es/examples/README.md) · [API](src/es/docs/API.md)
- [Node.js examples and docs](src/node/examples/README.md) · [API](src/node/docs/API.md)
- [Web examples and docs](src/web/examples/README.md) · [API](src/web/docs/API.md)
- [Utility examples and docs](src/util/examples/README.md) · [API](src/util/docs/API.md)

## Node.js compatibility

The `crossjs/node/*` namespace provides focused Node API adapters. In a Node.js host, `crossjs/node/process` and `crossjs/node/crypto` preserve the native host objects and behavior. In browsers and workers, the process module supplies a constrained facade with FIFO microtask-based `nextTick`, monotonic `hrtime()` / `uptime()`, process-style events and explicit unavailable-operation errors. It does not create an operating-system process, expose host environment secrets, or emulate terminal stdio.

The filesystem adapter is backed by an injected VirtualFS instance rather than the host disk. It offers synchronous, callback/Promise, and basic stream entry points; the stream module provides queued `Readable`, `Writable`, `Duplex`, `Transform` and `PassThrough` primitives, async iteration, piping, backpressure and pipeline/completion helpers. These are compatibility subsets, not replacements for Node's native `node:fs` or `node:stream`. See the [Node compatibility guide](docs/NODE-COMPATIBILITY.md) for exact behavior and examples.

## Web and Canvas

Web APIs are implemented or adapted by CrossJS's own `src/web` modules. Native browser APIs are preferred whenever available. `crossjs/web/webrtc` uses the browser's native WebRTC constructors or the bundled `@webrtc-node/webrtc` backend on Node.js 20+. The Node backend supports peer connections and data channels; it does not implement media tracks, transceivers, audio or video. Its native binaries are packaged locally, with no install-time or runtime downloads.

`crossjs/web/canvas` selects a host canvas implementation, the optional Cairo-backed node-canvas build in Node.js, or the JavaScript renderer. For GPU rendering, `crossjs/web/webgl` resolves native WebGL 1/2 contexts first and can optionally use the separately installed `gl` (headless-gl) package in Node.js:

```js
import { createCanvas, canvasToPNG } from 'crossjs/web/canvas';

const canvas = await createCanvas(200, 100);
canvas.getContext('2d').fillRect(10, 10, 50, 50);
const png = await canvasToPNG(canvas);
```

The JavaScript renderer supports paths, fills, strokes, dashes, transforms, clipping, pixel data and PNG output. Text, images, gradients, patterns, shadows and advanced compositing require the Cairo backend. See the [node-canvas build notes](src/node/vendor/node-canvas/README.md).

## Core-js compatibility

The core-js bundle belongs to the `es` component and is installed separately through `installAsync()`. It is not part of the default feature group and is not realm-aware. See [ECMAScript shim guidance](docs/ES-SHIMS.md).

## Support and limitations

CrossJS is deliberately modular and native-first. A feature marked implemented or partial is not a blanket claim of complete specification conformance. Compatibility is recorded per feature in [FEATURES.md](FEATURES.md); known gaps and security boundaries are documented in [LIMITATIONS.md](docs/LIMITATIONS.md).

- Node.js compatibility APIs are not a complete replacement for every `node:` module.
- Web APIs have documented subsets and browser-specific constraints.
- Utility runtime features such as VirtualFS and the package installer are abstractions, not complete operating-system or npm implementations.
- Imports do not modify globals. Use explicit installers when global installation is desired.

## Known missing Web-platform features

CrossJS intentionally does not implement every browser API or the complete browser engine. Important gaps include:

- Full DOM/CSSOM, layout and paint; a complete HTML5 parser.
- Full Canvas 2D/WebGL/WebGPU engines and Web Audio/media codecs.
- WebRTC media tracks, transceivers, audio/video, Push API, Service Worker runtime and SharedWorker.
- Full IndexedDB, WHATWG Streams edge cases and URL Pattern conformance.
- Full WASI runtime, embedded Wasmtime/Dawn binaries and a pure-JavaScript SubtleCrypto suite.
- Payment Request, Credential Management, Bluetooth/USB/Serial/HID, WebXR and full File System Access.

See the [Web compatibility notes](src/web/docs/COMPATIBILITY.md) and [limitations inventory](docs/LIMITATIONS.md) for precise scope.

## Documentation

- [Component documentation hub](docs/COMPONENTS.md) — harmonized guides, API references, examples and boundaries for `es`, `node`, `web` and `util`.
- [API reference](docs/API.md) — generated from public JSDoc.
- [Node.js compatibility](docs/NODE-COMPATIBILITY.md) — native-first Node adapters, EventEmitter and timers, process facade, VirtualFS filesystem and stream boundaries.
- [ECMAScript shim guidance](docs/ES-SHIMS.md) — modular standalone fallbacks and opt-in core-js.
- [Cryptography architecture](docs/CRYPTO.md) — shared Web Crypto provider model, native Node crypto, and optional provider integrations.
- [Feature registry](FEATURES.md) — implemented, partial and planned features.
- [Examples index](docs/EXAMPLES.md)
- [Limitations and security boundaries](docs/LIMITATIONS.md)
- [Source layout](docs/SOURCE-LAYOUT.md)
- [Performance and loading strategy](docs/PERFORMANCE.md) — import-cost observations, optimisation priorities and benchmark methodology.
- [Changelog](CHANGELOG.md)

Generated documentation is maintained by the repository scripts. Update source JSDoc and metadata, then run `npm run docs`, `npm run docs:web`, and the relevant validation commands.
