# CrossJS

> Utility architecture: array and legacy `Arrays` helpers share `crossjs/util/array`; machine-learning math and tensor-layout helpers share `crossjs/util/ml`; serialization, CSV, streaming, archive and compression helpers share `crossjs/util/io`. CommonJS and ESM entry points use the same canonical modules.

**Cross-platform JavaScript compatibility and utility library.**

CrossJS is organized around four components: ECMAScript standards, Node.js standards, Web-platform standards, and reusable cross-platform utilities. It prefers native platform behavior, provides selective compatibility installers, and keeps imports side-effect-free.

<!-- crossjs:release-status:start -->
> **Experimental · `0.1.0-experimental.0`**
>
> Release maturity is derived from the [roadmap work registry](docs/ROADMAP-WORK-REGISTRY.json) using the [release policy](conformance/release-policy.json).
<!-- crossjs:release-status:end -->
>
> Most compatibility APIs implement a tested subset, not complete standards conformance. Check the [feature registry](FEATURES.md), [support matrix](#support-and-limitations), and [limitations](docs/LIMITATIONS.md) before depending on an API.

## Install

```sh
npm install crossjs
```

Node.js 18 or newer is supported. Optional transports are loaded only when needed; native APIs are preferred.

## Architecture

The normative logical architecture is the six-layer env → compat → foundation → domain → interoperability → ecosystems model plus a layerless shared root, defined in the [core architecture](docs/CORE-ARCHITECTURE.md). The [architecture evolution protocol](docs/ARCHITECTURE-EVOLUTION-PROTOCOL.md) governs changes, while the [architecture migration plan](docs/ARCHITECTURE-MIGRATION-PLAN.md) tracks the separate, incremental source-tree migration; adopting the logical model does not mean that physical migration is complete. The [contract design procedure](docs/CONTRACT-DESIGN-PROCEDURE.md) traces consumer-facing APIs to runtime and storage contracts. The [implementation inventory](docs/IMPLEMENTATION-INVENTORY.md) summarizes current capabilities and evidence; the [audit and testing strategy](docs/AUDIT-AND-TESTING-STRATEGY.md) explains what the audits and test suites do—and do not—prove. The [machine-readable ecosystem matrix](conformance/interoperability-ecosystems.json) tracks external targets and maturity. Geospatial foundations and compatibility boundaries are documented in the [multi-engine geospatial architecture](docs/GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md). The [research and documentation index](docs/RESEARCH-INDEX.md) links the project history, design-decision reference, machine-readable research records and AI-first development methodology.

### Six-layer logical architecture

| Layer | Scope |
|---|---|
| **L0 — Environment and providers** | Host bindings, runtime and OS detection, hardware capabilities, native providers, binaries and lifecycle boundaries. |
| **L1 — Compatibility** | ECMAScript, Node.js, Web-platform and other language/platform compatibility surfaces, including native components where appropriate. |
| **Shared root — Layerless** | Generic public utilities and private helpers that do not depend on any layer. |
| **L2 — Foundation** | Domain-neutral types, errors, dtype metadata, memory/storage, collections and lifecycle contracts. |
| **L3 — Domain engines** | Canonical numerical, array, table, tensor, geometry, geospatial, spatial and visualization semantics. |
| **L4 — Interoperability** | Format, protocol, data-exchange and service adapters that translate to and from CrossJS contracts. |
| **L5 — Ecosystem compatibility** | Versioned compatibility surfaces for selected external libraries, frameworks and workflows. |

The six-layer logical architecture is accepted; the physical source-tree migration is incremental and remains subject to module classification, compatibility preservation and evidence-based milestone gates. Dependencies must follow the normative layer order, with the shared root remaining layer-independent. Adapters translate ecosystem-specific APIs and semantics onto canonical CrossJS foundations; they do not make the core depend on a particular vendor or framework. Interoperability may use shared views, borrowed memory, explicit copies or device transfers depending on runtime and memory-domain constraints. The architecture is not a claim that every listed capability is already implemented. The first implemented columnar exchange milestone is a dependency-free subset of Arrow-compatible primitive buffer layouts; see the [Arrow interoperability contract](docs/ARROW-INTEROPERABILITY.md) for supported types, ownership behavior and explicit limitations.

### Shared compute, data and interoperability architecture

CrossJS is evolving beyond a compatibility library into a general-purpose JavaScript interoperability and high-performance computing infrastructure. Its goal is to provide shared numerical and data foundations for geospatial applications, scientific computing, machine learning, data visualization and 3D graphics.

The central design principle is **one canonical data model, multiple interoperable execution backends**. Arrays, tensors, columns, images and geometry should share storage and metadata wherever possible. A dataset loaded for spatial processing should also be usable by numerical analysis, ML inference and visualization without repeated conversions or copies. Zero-copy is promised only where the underlying memory domains and runtimes genuinely permit it; all other copy, transfer and readback boundaries must be explicit and measurable.

CrossJS owns its canonical data types, memory semantics and execution contracts. NumPy, PyTorch, TensorFlow.js, ONNX Runtime, Apache Arrow, Zarr, Three.js, Cesium, D3 and similar ecosystems are optional interoperability targets—not required architectural dependencies.

#### 1. Unified numerical and ML data types

Build on the existing `NDArray`, `NumericStorage`, `Column` and `Table` foundations and evolve a coherent family of interoperable data structures:

| Data type | Applications |
|---|---|
| `Tensor` | Machine learning, neural networks and accelerated computation |
| `NDArray` | Numerical computing, imagery and scientific data |
| `DataFrame` / `Series` | Tabular data, feature engineering and analytics |
| `SparseArray` / `SparseTensor` | Graphs, large matrices and machine learning |
| `RaggedTensor` | Variable-length sequences and point clouds |
| `ImageTensor` | Computer vision and raster processing |
| `LabeledArray` | Multidimensional scientific and geospatial data |
| `GeometryBuffer` | Rendering, meshes and spatial computation |

The dtype model should cover floating-point, integer, boolean and complex values, plus categorical, nullable and variable-width data where appropriate. Candidate numeric dtypes include float16, bfloat16, float32, float64, signed and unsigned integer widths, bool, complex64 and complex128. A dtype being registered does not imply every storage provider or backend supports it; representation, casting, promotion and backend capabilities must be explicit.

Interoperability targets include NumPy, PyTorch, TensorFlow.js, ONNX, Apache Arrow and Zarr. Adapters must document whether they share a view, borrow memory, convert or copy.

#### 2. Pluggable acceleration infrastructure

CrossJS exposes one numerical and data API over a backend registry and execution planner. The planner considers operation and dtype support, workload size, memory location, device availability, transfer costs and caller constraints. It should begin deterministic and explainable, with adaptive selection introduced only when repeatable benchmarks justify it.

| Backend | Primary responsibility |
|---|---|
| JavaScript | Universal fallback and correctness reference |
| WebAssembly | CPU kernels, SIMD and memory-aware native-style execution |
| WebGPU | General-purpose GPU compute, compute shaders and device-resident buffers |
| WebGL | Graphics and shader-based workloads; not the primary general-purpose compute interface |
| Node.js native | Optional platform-specific acceleration where installed and available |

Backends are providers behind shared contracts—not features embedded in GIS classes. GPU availability must never be required for correctness, and a backend should not be selected when transfer overhead outweighs the workload.

#### 3. Shared memory and zero-copy interoperability

A provider-neutral memory model should support:

- Typed-array and ArrayBuffer-backed memory.
- SharedArrayBuffer and worker sharing or transfer.
- WebAssembly linear memory, including view invalidation after memory growth.
- GPU buffers and device-resident arrays.
- Columnar, chunked and lazy storage.
- Views, slicing, memory pools and eventual copy-on-write where semantics can be guaranteed.

Storage descriptors should define dtype, shape/strides/offset where applicable, memory domain, provider, ownership, mutability, lifetime, synchronization and copy/transfer policy. CPU memory, WASM memory and GPU resources have different access and lifetime rules: a GPU buffer is not a synchronously indexable typed array, and device readback must be explicit. The objective is to share the same logical dataset across GIS, numerical, ML and visualization workflows while exposing every unavoidable materialization or transfer.

#### 4. Machine-learning and scientific-computing interoperability

The initial objective is not to recreate a complete ML framework. It is to establish reusable foundations and integration points:

- Tensor operations, broadcasting and automatic-differentiation extension points.
- Linear algebra, convolution, FFT and statistical operations.
- CPU/GPU execution, batching and model input/output adapters.
- ONNX model and inference-runtime interoperability.
- Image and geospatial tensor processing.
- Dataset pipelines, chunking and lazy evaluation.

This foundation can support browser-based ML, computer vision, spatial AI and scientific visualization without coupling CrossJS to a particular framework.

#### 5. Visualization built directly on shared data

Visualization should consume the same logical arrays and geometry buffers used by numerical and ML operations. This enables GPU-accelerated point-cloud rendering, large-geometry filtering, terrain and raster transformations, ML-assisted geospatial imagery analysis, GPU styling and instanced rendering. Streaming and progressive visualization should operate on chunks and partitions rather than requiring complete dataset copies.

Rendering APIs remain responsible for graphics resources and synchronization; numerical APIs remain responsible for logical values and operation semantics. Their bridge must make resource lifetime, formats and transfer behavior explicit.

The six layers are cross-cutting responsibilities, not separate packages. They share logical datasets and storage wherever possible; adapters translate ecosystem-specific APIs and semantics onto provider-neutral contracts. The shared root remains layer-independent. Legacy source paths are not normative layer boundaries; module ownership and physical migration are governed by the [core architecture](docs/CORE-ARCHITECTURE.md) and [migration plan](docs/ARCHITECTURE-MIGRATION-PLAN.md).

#### Roadmap and implementation status

1. **Dtype and storage contracts:** canonical dtype metadata, ownership/lifetime rules and explicit copy/borrow/share behavior.
2. **Backend registry and planner:** capability declarations, deterministic selection, explainable fallback and profiling.
3. **Shared data composition:** align NDArray, Tensor, columns and tables around common storage; introduce sparse and ragged primitives.
4. **Kernel acceleration:** move selected numerical, image and geometry kernels behind backend contracts; add WASM SIMD and WebGPU incrementally.
5. **Scientific and ML adapters:** add labeled/image data and optional Arrow, Zarr, NumPy, PyTorch, TensorFlow.js and ONNX integrations.
6. **Geometry and visualization convergence:** connect geometry, spatial/raster operations, glTF and rendering to shared storage and device resources.
7. **Advanced execution:** evaluate autodiff, distributed/chunk scheduling, native acceleration and adaptive planning against real workloads.

This is a target architecture and roadmap, not a claim that every listed data type, backend, adapter or capability is already implemented. Existing APIs and tested behavior remain the source of truth; consult the [compute and interoperability architecture](docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md), [feature registry](FEATURES.md), [API reference](docs/API.md) and [limitations](docs/LIMITATIONS.md) for current status and boundaries. Every implementation milestone should include CJS/ESM parity, declarations, tests, documentation and reproducible performance evidence.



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
- SQL database clients, ORMs, query builders, database-server integrations and replication protocols are outside CrossJS scope. The `crossjs/node/sqlite` entry remains solely as a compatibility adapter for Node.js's built-in `node:sqlite` API; it does not bundle a database engine or third-party driver.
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
- [API reference](docs/API.md) — generated from public JSDoc and package export metadata.
- [API-to-implementation traceability](docs/API-IMPLEMENTATION-TRACEABILITY.md) — maps public entry points to source modules, runtime requirements, test evidence and known gaps.
- Run `npm run audit:api` to generate the per-export audit under `reports/`, including implementation/type targets, runtime conditions, test associations and placeholder review signals.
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
