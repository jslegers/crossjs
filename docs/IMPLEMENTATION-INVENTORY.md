# CrossJS implementation inventory

## Purpose and reading rules

This is a repository-level inventory of the substantial capabilities present in the current source tree. It records the implemented foundations and the bounded interoperability work built on them; it is not a claim that every API in a named ecosystem is supported.

The inventory is intentionally evidence-oriented:

- **Implemented** means the named CrossJS behavior exists and has focused tests. It does not imply full upstream standard or ecosystem parity.
- **Partial** means a real, tested subset exists and the boundary is documented.
- **Experimental** means an adapter/provider exists but depends on optional host capabilities or remains unstable.
- **Planned** means architectural direction only.
- **Native passthrough** means CrossJS exposes the host implementation rather than reimplementing it.

Use the generated [API reference](API.md) and [feature registry](../FEATURES.md) for the current public surface. Use the [API-to-implementation traceability map](API-IMPLEMENTATION-TRACEABILITY.md), [audit and testing strategy](AUDIT-AND-TESTING-STRATEGY.md), and machine-readable [ecosystem matrix](../conformance/interoperability-ecosystems.json) for evidence and status.

## Platform and package architecture

The current source tree still uses four legacy implementation directories. They are a historical organization, not the target architecture and must not be interpreted as layer ownership:

| Legacy source root | Current broad responsibility | Migration interpretation |
|---|---|---|
| `src/es/` | ECMAScript compatibility and selected polyfills | Candidate for `compat`, subject to host/provider splits and per-module review |
| `src/node/` | Node API adapters, native-first facades and browser fallbacks | Primarily `compat`; host bindings, native providers and platform-specific code may belong in `env` |
| `src/web/` | Browser and Web-platform APIs | Primarily `compat`; host bindings and hardware/runtime providers may belong in `env` |
| `src/util/` | Mixed data, numerical, I/O, runtime and domain functionality | Deliberately unclassified until module-level ownership and dependency contracts are established |

The normative target is the six-layer architecture defined in [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md):

| Target area | Intended ownership |
|---|---|
| `env` | OS, runtime, hardware, native binaries and environment-specific providers |
| `compat` | Public compatibility surfaces for language/runtime/library ecosystems, including native components from any language |
| `foundation` | Domain-neutral types, errors, dtype metadata, memory/storage, collections, lifecycle and capabilities |
| `domain` | CrossJS-owned numerical, array, table, tensor, geometry, geospatial and visualization semantics |
| `interoperability` | Format, protocol, model and service adapters that translate to/from CrossJS contracts |
| `ecosystems` | Selected external ecosystem APIs and workflows mapped onto CrossJS-owned contracts |
| `shared` (layerless) | Small, host-independent utilities and private helpers available to every layer; imports no layer |

These are logical ownership boundaries, not a requirement for separate npm packages. No wholesale source move is implied. The active [architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md) requires evidence-backed module ownership and contract reconciliation before relocation.

The package has conditional package exports for CommonJS, ESM, browser and type declarations. The root installer is selective and native-first; importing the package does not automatically patch globals. The CommonJS and ESM surfaces are validated separately. See `package.json`, `src/index.cjs`, `src/index.mjs`, `compatibility.json`, and the generated API audit.

## TypeScript contracts and declaration coverage

TypeScript declarations are part of the supported public contract, not optional documentation. The package's conditional exports must resolve to declarations that compile for each supported entry point and runtime condition.

- `conformance/typescript-contracts/` contains explicit positive and negative compile-time contracts for the data/memory and numerical foundations, indexed tabular APIs, geospatial and spatial APIs, runtime filesystem helpers, ECMAScript shims and Web polyfills.
- `npm run test:types` inventories every concrete `crossjs/es/*`, `crossjs/node/*`, `crossjs/web/polyfills/*` and `crossjs/util/*` package export, resolves direct, conditional and wildcard declaration targets, verifies target files exist, and compiles the declaration targets with pinned TypeScript 5.9.3.
- The explicit fixtures verify selected generic, overload, value, null/missing, ownership, dtype and invalid-input contracts. A successful compile is type-contract evidence; it is not behavioral runtime conformance.
- Node package subpaths and the broad Web API surface remain separate declaration work and must not be inferred as covered by this scoped audit.

## Data, memory and numerical foundations

| Capability | Current implementation | Evidence and boundary |
|---|---|---|
| Canonical numeric dtype metadata | Shared dtype registry used by numeric storage, NDArray and columns | `src/util/dtype.cjs`, `src/util/dtype.mjs`, `test/util/storage-column.test.mjs`. Registry membership is not proof that every provider supports every dtype. |
| Numeric storage | Typed-array storage, views, ownership metadata, transfer descriptors and explicit copy/borrow behavior | `src/util/storage.*`, `docs/DATA-MEMORY-CONTRACT.md`, `test/util/storage-column.test.mjs`. |
| NDArray | Dense shape/stride/offset-aware arrays, views, slicing, broadcasting and indexed extraction | `src/util/nd-array.*`, `test/util/nd-array.test.mjs`, `test/util/tensor-interoperability-conformance.test.mjs`. Negative strides are supported by the current CrossJS NDArray implementation; this is not complete NumPy indexing parity. |
| Tensor facade | ML-oriented tensor facade composed over NDArray and NumericStorage, including transferable/interchange descriptors | `src/util/ml/tensor.*`, `test/util/tensor-interoperability-conformance.test.mjs`, `conformance/tensor-interchange`. CPU-backed only; this is not DLPack or GPU tensor interchange. |
| Column, Series and Table | Nullable numeric columns, indexed one-dimensional values, mixed-value tables, casting, views, transformations and JSON round-trips | `src/util/column.*`, `src/util/series.*`, `src/util/table.*`, `test/util/storage-column.test.mjs`, `test/util/series.test.mjs`. Series composes Column and TableIndex; duplicate labels are supported for selection, identical duplicate indexes align positionally in arithmetic, and differing indexes use outer alignment with Cartesian duplicate matches. This is a tested pandas-inspired subset, not full pandas API parity. Null, missing/undefined and valid NaN remain distinct in covered paths. |
| TableIndex | Ordered labels with duplicate preservation and explicit label selection | `src/util/table.*`, `test/util/storage-column.test.mjs`. Column-key Table.join preserves source-row labels through inner/left/right/full joins, including duplicate-key expansion; index-based join keys, hierarchical indexes and pandas merge-index parity remain outside the current contract. |
| Numerical utilities | ML math, vector distances, regression metrics, FFT, tensor shape/stride and broadcasting helpers | `src/util/ml`, `src/util/array` and their focused tests. The existence of numerical helpers does not imply a complete NumPy or SciPy API. |
| Compute registry | Deterministic capability matching for registered operations, dtypes and memory domains | `src/util/ml` and compute-registry tests. It is not yet a self-initializing adaptive execution planner. |

### Tracked JavaScript source-role inventory

The completed `GRAPH-001` dependency graph provides a reproducible baseline for JavaScript module ownership. Its scope is all tracked `.js`, `.cjs` and `.mjs` modules, with all tracked files available for relative-target resolution. It is not a complete inventory of native, TypeScript, declaration, data, binary or non-JavaScript source files.

| Graph source role | Modules | Migration treatment |
|---|---:|---|
| Runtime | 449 | Primary module-by-module ownership candidates |
| Generated runtime | 92 | Keep generation provenance and source-of-truth separate from generated output; classify the generated artifact's runtime owner |
| Vendor staging | 444 | Exclude from CrossJS-owned layer inventory; retain provenance and internalization status |
| Test | 178 | Test infrastructure, fixtures and conformance evidence, not production-layer modules |
| Build tooling | 49 | Tooling plane; do not assign to a production runtime layer |
| Example | 28 | Examples/documentation plane; classify only if promoted to a supported runtime surface |
| Package entry | 9 | Public routing/entrypoint surfaces; map to their delegated implementation rather than treating as a semantic layer |
| Conformance | 18 | Validation and evidence infrastructure |
| Benchmark | 8 | Performance evidence infrastructure |
| Support / other | 6 | Review individually; do not silently classify as runtime |

The graph contains 1,281 JavaScript modules in total. The 449 runtime and 92 generated-runtime modules are not interchangeable: generated output must be traced to its generator and canonical source before migration. The 444 vendor-staging modules are also distinct from the 449 CrossJS runtime modules even when they reside under `src/util` or `src/web`; directory location alone is not ownership evidence.

The runtime-role modules are concentrated in `src/node` (190), `src/web` (138), `src/util` (101), and `src/es` (19), with one root-level source entry. Generated-runtime modules are concentrated in `src/util` (46), `src/node` (22), `src/es` (17), and `src/web` (7). This is a useful first partition, not a layer mapping: for example, `src/util` contains both domain semantics and platform-specific runtime facilities, while parts of `src/node` and `src/web` may need to split between `compat` and `env`.

The graph reports 3,232 dependency edges, 993 Node-builtin edges, 23 package self-reference edges and 120 external-package edges. Those 120 external-package edges originate only in build tooling, conformance, tests and vendor staging in this graph; no direct runtime external-package edge is currently observed. The graph also records 101 unresolved/computed loader sites, including 16 unresolved relative edges and 81 computed loader sites. These require explicit source-level review before any claim of complete dependency closure. Seven dependency cycles are vendor-only; no CrossJS-owned cycle is reported by this graph.

Platform boundary candidates are especially important to the migration: the current graph identifies shared-to-Node and shared-to-Web imports under `src/util`, plus a Web-to-Node re-export under `src/web`. These are concrete candidates for environment-neutral contract extraction and host-specific provider separation. The build-time `@cesium/core` aliases are not production runtime dependencies and must remain distinguished from package imports.

**Inventory limitations:** the graph's module scope does not include every tracked source type. The tracked tree also contains TypeScript source, C/C++ headers and sources, protobuf schemas, generated bundles, package metadata and binaries. Those require separate provenance and ownership passes. The graph report is generated evidence, not an architecture decision; preserve its source-role classifications and unresolved sites in the eventual machine-readable module map.

### Provisional ownership observations from completed audits

The following mappings are the first bottom-up observations supported by existing source and behavior audits. They are candidate ownership decisions for ARCH-MIG-004, not authorization to move files. The table is deliberately limited to audited core surfaces; it is not the complete module inventory.

| Existing module or contract | Candidate target owner | Confidence | Evidence and unresolved boundary |
|---|---|---|---|
| DType metadata and numeric promotion | `foundation` | High | `DATA-001` establishes domain-neutral logical dtype metadata and promotion behavior. Provider-specific supported dtypes remain capability-dependent. |
| NumericStorage, ownership, mutability and transfer descriptors | `foundation` | High | `DATA-003` and `DATA-MEMORY-CONTRACT.md` establish storage/ownership contracts. Host/shared/device location must remain distinct from execution target. |
| NDArray shape, strides, views, broadcasting and indexing | `domain` | High | `DATA-002` records array semantics over foundation storage. Do not move storage primitives into the array owner. |
| ValueColumn, LogicalColumn behavior, TableIndex, Series and Table | `domain` | High | `DATA-004`, `DF-001` and `DATA-MEMORY-CONTRACT.md` record nullable values, index alignment, duplicate labels and table semantics. LogicalColumn is a behavioral contract, not a required class. |
| Tensor facade and tensor/NDArray composition | `domain` | Medium | Existing Tensor is CPU-backed and composes NDArray/storage. Device allocation and native execution providers belong behind environment/provider contracts; no full GPU tensor abstraction is established. |
| Compute operation specifications and provider capability matching | Split: `foundation` contracts; `env` provider implementations | Medium | Current registry matches operations, dtype and memory domain. Operation meaning should remain provider-independent; host/device execution, synchronization and failure behavior need the ML-001 audit. |
| Geometry, geodesy, CRS transforms and planar spatial indexes | `domain` | High | `GIS-001` confirms CrossJS-owned spatial semantics, while current indexes are 2D and CRS-agnostic and CRS conversion coverage is limited. |
| Arrow, ONNX and external format/model adapters | `interoperability` | Medium | Arrow paths exist with explicit lossy boundaries; ONNX profiles are compatibility targets, not proof of an implemented adapter. Ecosystem-facing wrappers may live in `ecosystems`. |
| Node, Web and ECMAScript compatibility surfaces | `compat`, with host mechanics in `env` | Medium | Legacy directory names are not sufficient evidence for individual files. Split runtime API compatibility from OS, browser, hardware and native-provider mechanics. |

Confidence describes the strength of the ownership inference, not implementation maturity. Any ambiguous module remains unclassified until its imports, consumers, public exposure, generated/vendor provenance and behavioral contract have been inspected.

### Explicitly not yet implemented as complete foundations

The architecture roadmap includes sparse/ragged/labeled arrays, complex and broad 64-bit numerical compute, a complete operation planner, automatic differentiation, distributed scheduling, and fully device-resident tensor storage. These must not be described as implemented until their storage, semantics, runtime behavior and independent tests exist.

## Interoperability and domain adapters

| Area | Implemented scope | Not established |
|---|---|---|
| Apache Arrow-compatible buffers | Primitive buffer-table descriptors, validity bitmaps, sliced offsets, UTF-8 and numeric/boolean/BigInt primitive paths; chunked-column and record-batch descriptor forms | Arrow IPC, Flight, C Data Interface, dictionary encoding, nested/extension types or blanket Arrow compatibility |
| Apache Arrow JS | Optional real-runtime validation against pinned Apache Arrow JS, including primitive vectors and sliced buffers | Complete Arrow JS API parity |
| PyArrow | Optional bidirectional primitive buffer conformance, including null versus valid NaN and sliced non-zero offsets | IPC/Parquet, nested types or zero-copy guarantees across Python and JavaScript |
| Transformers.js | Optional CPU tensor import/export; explicit copy/borrow, offsets and strided materialization rules | GPU tensor interoperability or full Transformers.js API compatibility |
| NumPy/PyTorch reference fixtures | Independently captured CPU shape, stride, offset, contiguity and value observations used for layout conformance | A complete Python bridge, full ndarray/Tensor API parity or GPU interoperability |
| Geospatial | CRS definitions and transforms, WKT parsing/serialization, geodesy/projections and planar Quadtree/RTree/PackedRTree indexes | Full GIS engine API compatibility, complete topology or all CRS/ellipsoid edge cases |
| glTF and graphics | glTF-related asset/data integration and optional GPU/WebGPU host integration | A universal renderer or transparent CPU/GPU memory sharing |
| GPU.js and WebGPU | Optional provider/host integration and test doubles | Mandatory GPU availability, a complete unified backend planner or universal acceleration |

The machine-readable [interoperability ecosystem matrix](../conformance/interoperability-ecosystems.json) is the authoritative target/status inventory for external ecosystems. Its `testedSurface`, `implementedSurface`, `knownDifferences`, `validation` and `criticalBoundaries` fields should remain specific and capability-scoped.

## Node and Web compatibility surface

The Node component contains native-first passthroughs and CrossJS-managed adapters/fallbacks across core APIs such as Buffer, events, streams, filesystem, process, crypto, HTTP(S), net/TLS, DNS, child process, utility helpers and other Node subpaths. Recent additions include explicit promise subpaths for filesystem and DNS, `util/types`, a BufferCompat self-alias shared by CJS/ESM, and enumerable CJS `sys-browser` fallback names matching its ESM surface. The browser-conditioned variants must fail explicitly for unavailable socket/network/process operations rather than silently opening connections or pretending to implement Node facilities.

The exact public package subpaths are defined by `package.json` and listed in generated `docs/API.md`. Runtime export-symbol probes and focused native-parity tests are separate evidence: a matching export name does not prove behavior.

The Web component covers selected Web-platform APIs and adapters including Fetch, Streams, URL, Blob, FormData, DOM/Canvas, Web Crypto, WebGPU/WebGL and worker/runtime integrations. Availability and fidelity vary by host. Browser-conditioned Node facades executed under Node's `--conditions=browser` are not real-browser evidence.

## I/O, formats and runtime utilities

The utility surface also includes text/JSON/CSV and byte I/O, archives/compression, protobufjs integration, glTF support, runtime helpers, virtual filesystem functionality, and vendor-boundary controls. Each format/runtime has its own support boundary; the presence of a parser, descriptor or adapter does not imply complete format support.

| Capability | Current implementation | Evidence and boundary |
|---|---|---|
| Virtual filesystem | CJS/ESM VirtualFS with file descriptors, path normalization, symbolic/hard links, mounts, metadata, watchers and versioned snapshots; PersistentVirtualFS is declared for browser persistence | `src/util/runtime/virtual-fs.cjs`, `src/util/runtime/virtual-fs.mjs`, `types/runtime.d.ts`, `test/web/virtual-fs-contract.test.cjs`, `test/web/virtual-fs-contract-esm.test.mjs`. Persistent storage depends on the supplied IndexedDB/store provider. |

## Module-level ownership sample (reviewed source evidence)

The following is the first module-level pass over the production-role JavaScript files under `src/util`. It is deliberately a reviewed sample, not a claim that the full runtime inventory is complete. “Target owner” identifies the semantic contract owner; it does not prescribe a destination path or authorize relocation. A split means the present module combines concerns that should be separated by contract when later refactoring is justified.

| Current module | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| `src/util/dtype.cjs` | `foundation` | Defines numeric and logical dtype metadata, typed-array recognition, promotion and casting primitives consumed by storage and arrays. | High. Reconcile all ESM/generated variants and declarations before migration. |
| `src/util/storage.cjs` | `foundation` | Owns typed numerical buffers, copy/borrow, ownership and transfer descriptors; imports dtype primitives. | High. Host/shared memory and future device storage need explicit provider contracts; do not imply device support. |
| `src/util/nd-array.cjs` | `domain` | Implements shape, strides, offsets, views, indexing and broadcasting over NumericStorage and dtype contracts. | High. Foundation owns storage mechanics; array semantics remain domain-owned. |
| `src/util/column.cjs` | `domain` | Implements nullable/missing-aware typed column behavior and composes NumericStorage, NDArray and dtype. | High. Preserve separate logical null/missing semantics and physical storage. |
| `src/util/table.cjs` | `domain` | Implements TableIndex, ValueColumn and Table behavior over columns/storage, including labels and table operations. | High. Review Arrow projection boundaries independently in interoperability. |
| `src/util/series.cjs` | `domain` | Implements labeled one-dimensional Series and index-aligned operations using Table and dtype contracts. | High. Keep label alignment semantics out of foundation. |
| `src/util/ml/tensor.cjs` | `domain` | Tensor is explicitly an ML-oriented facade over NDArray/NumericStorage; current contract states CPU-only storage. | High. No device-resident tensor semantics established. |
| `src/util/ml/compute.cjs` | Split: `foundation` contracts, `env` providers, `domain` operation meaning | ComputeRegistry validates provider kinds/capabilities and deterministically selects compatible operation handlers. | Medium. Registry selection is not itself a hardware provider; split contracts from provider implementations and keep operation semantics provider-independent. |
| `src/util/geodesy.cjs` | `domain` | Defines ellipsoid, coordinate-reference metadata, geodesy/projection and WKT semantics without external runtime dependency. | High. Existing CRS/projection coverage remains limited; do not infer full GIS compatibility. |
| `src/util/quadtree.cjs` | `domain` | Implements bounded two-dimensional point quadtree semantics and queries. | High. 2D and coordinate-system agnostic; spatial semantics belong to domain. |
| `src/util/rtree.cjs` | `domain` | Implements dynamic two-dimensional R-tree over axis-aligned bounding boxes. | High. 2D bounds only; no CRS behavior implied. |
| `src/util/packed-rtree.cjs` | `domain` | Implements immutable Hilbert-packed R-tree for static two-dimensional bounding boxes. | High. Keep indexing semantics in domain; review generated/vendor provenance separately. |
| `src/util/webgpu.cjs` | `env` adapter surface (public facade may remain in `compat`) | Detects navigator.gpu and requests GPU adapters/devices from a supplied host target. | Medium. Separate WebGPU host binding/capability acquisition from any cross-platform compute contract. |
| `src/util/gpu.cjs` | `compat` candidate with `env` provider boundary | Public GPU.js-oriented integration wraps GPU.js behavior and embeds an upstream gpu-mock implementation in source. | Medium. Provenance/license and internalization review required; no third-party runtime dependency or vendor-staging assumption is acceptable in production. |
| `src/util/bytes.cjs` | `shared` candidate | Provides host-neutral byte-view normalization, concatenation and Base64 operations. | Medium. Confirm no platform-specific assumptions and define whether byte primitives are shared utilities or foundation memory primitives. |
| `src/util/collections.cjs` | `shared` candidate | Provides generic ArrayList/Map/Set-style collection abstractions without domain semantics. | Medium. Reconcile with the planned HAMT/RRB-tree/trie collection contracts; avoid prematurely freezing public structure. |
| `src/util/function.cjs` | `shared` | Implements host-neutral function helpers (identity, curry, memoization and related utilities). | High for layerless placement; review dependencies such as LRUCache for any cross-layer leakage. |
| `src/util/array.cjs` | `shared` candidate | Provides generic iterable/array helpers and depends on the generic collections module. | Medium. Keep generic helpers out of numerical array semantics; review exported names for domain-specific behavior. |
| `src/util/number.cjs` | `shared` candidate | Provides generic scalar-number helpers independent of NDArray/storage. | Medium. Confirm it remains general-purpose and does not become a second numerical-domain contract. |
| `src/util/errors.cjs` | `shared` candidate | Defines structured CrossJS error classes and stable codes used across public utilities. | Medium. Decide which error taxonomy is universal shared vocabulary versus foundation/domain-specific errors. |

### Platform and language compatibility module sample

A second reviewed sample covers representative Node, Web and ECMAScript compatibility modules. The rule is to place the public compatibility surface in `compat`, while OS/browser/hardware access and native providers belong in `env`. These responsibilities may currently share one source file.

| Current module | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| `src/node/buffer.cjs` | `compat` | Implements Node Buffer construction, encodings, numeric accessors and Buffer-specific behavior over typed arrays and shared byte helpers. | High. Keep Node Buffer observable semantics distinct from foundation storage semantics. |
| `src/node/events.cjs` | `compat` | Implements Node-style EventEmitter listener ordering, once/error behavior and lifecycle methods. | High. Validate exact Node-version parity and avoid importing host process mechanics into the contract. |
| `src/node/process.cjs` | Split: `compat` facade, `env` host process | Delegates to native `process` when present; otherwise creates a constrained browser/worker process facade. | High. The facade must not imply emulation of an OS process. |
| `src/node/fs.cjs` | `compat` adapter over an `env` filesystem provider | Exposes Node-style filesystem methods over VirtualFS and limits operations to backend capabilities. | High. Keep filesystem semantics and host persistence/provider capabilities explicit; this is not native OS filesystem access. |
| `src/node/fs-promises.cjs` | `compat` surface delegated to `env` native Node provider | Directly re-exports `node:fs/promises` and documents explicit unavailability in browser/worker contexts. | High. Native provider should be resolved through explicit host boundary and browser condition must fail clearly. |
| `src/node/http.cjs` | `compat` surface delegated to `env` native Node provider | Directly re-exports `node:http`. | High. Preserve native Node behavior; no browser networking emulation is implied. |
| `src/node/net.cjs` | `compat` surface delegated to `env` native Node provider | Directly re-exports `node:net`. | High. Socket access is host capability, not a portable foundation contract. |
| `src/node/crypto.cjs` | `compat` surface delegated to `env` native Node provider | Directly re-exports Node crypto unchanged and points cross-runtime Web Crypto users to a provider-neutral adapter. | High. Keep native Node crypto parity separate from provider-neutral crypto contracts. |
| `src/node/stream.cjs` | `compat` surface delegated to `env` native Node provider | Directly re-exports `node:stream`; browser-conditioned fallback is separate. | High. Node streams and WHATWG Web Streams are distinct compatibility contracts. |
| `src/node/path.cjs` | `compat` | Delegates complete platform-aware Node path semantics, including posix and win32, to the host implementation. | Medium. Path semantics are compatibility behavior, while platform selection/native resolution is environment-dependent. |
| `src/web/fetch.js` | `compat` facade over `env` Fetch provider | Prefers a supplied host global Fetch and fails explicitly when absent; it does not implement a full HTTP stack. | High. No embedded network stack or CORS reimplementation is established. |
| `src/web/blob.js` | `compat` | Provides a portable Blob/File/FileReader-style API using byte primitives and available text encoding. | Medium. Confirm conformance against WHATWG behavior and distinguish pure-JS implementation from native host Blob delegation. |
| `src/web/webcrypto.js` | Split: `compat` API facade, `env` crypto providers | Exposes Web Crypto capability and provider adapters, explicitly without pure-JS cryptographic primitives. | High. Keep provider selection and capability discovery in env; preserve Web Crypto observable behavior in compat. |
| `src/web/webgpu.js` | Split: `compat` facade, `env` GPU providers | Reports native WebGPU capability and loads supported Dawn/native bindings without claiming a pure-JS polyfill. | High. Native C++/Rust provider artifacts and host binding belong in env; compatibility wrapper must not imply universal availability. |
| `src/web/streams.js` | `compat` | Provides helpers over native WHATWG streams and explicitly declines to embed a full streams engine. | High. Keep Node streams as a separate compatibility surface. |
| `src/web/indexeddb.js` | `compat` API behavior over `env` persistence providers | Implements request/transaction promise helpers and opens a supplied IndexedDB provider. | Medium. The browser IndexedDB binding and opt-in Node persistence backend need explicit environment contracts. |
| `src/es/array-at.cjs` | `compat` | Implements an ECMAScript Array.prototype.at fallback with receiver, coercion and bounds behavior. | High. Validate against the relevant ECMAScript specification and host-native implementation. |
| `src/es/iterator-helpers.cjs` | `compat` | Implements the synchronous ES2025 iterator-helper compatibility subset over host iterator primitives. | High. Scope is synchronous subset; do not imply asynchronous iterator-helper parity. |

The platform sample confirms that legacy `src/node`, `src/web` and `src/es` paths are mostly compatibility entry surfaces, not direct proof of target-layer ownership. Host-native imports, OS operations, browser globals, native binaries and GPU/network/filesystem providers must be separately represented as `env` capabilities. CJS/ESM and browser-conditioned siblings still require complete parity and dependency inspection; this sample does not classify every sibling independently.

### Cross-cutting utilities, I/O and additional provider boundaries

A third reviewed sample addresses modules that do not fit cleanly into the legacy directory labels. It is especially important to distinguish generic shared helpers from domain numerical APIs, and format/protocol implementations from low-level storage primitives.

| Current module | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| `src/util/crypto.cjs` | Split: `foundation` provider contract, `env` providers | Resolves an explicitly supplied or host Web Crypto provider and exposes capability helpers; it does not implement cryptographic primitives. | High. Keep algorithm/provider selection contract separate from native browser/Node provider acquisition. |
| `src/util/random.cjs` | Split: `shared` deterministic helpers, `env` secure entropy | Provides random helpers and resolves secure bytes from Web Crypto or Node crypto. | Medium. Separate seeded/pseudo-random algorithms from secure entropy acquisition; never silently downgrade secure randomness. |
| `src/util/cache.cjs` | `shared` | Implements a bounded LRU cache using Map insertion order and a generic eviction callback. | High. Confirm the shared error dependency remains layerless. |
| `src/util/async.cjs` | `shared` candidate | Provides generic promise aggregation, sleep, retry and timeout helpers. | Medium. Timer and AbortSignal behavior are host capabilities; helpers should accept/inject them without importing a platform layer. |
| `src/util/date.cjs` | `shared` candidate | Provides generic Date coercion, comparison, day/week boundaries and calendar helpers. | Medium. Clarify timezone/local-calendar semantics and avoid domain-specific temporal types. |
| `src/util/object.cjs` | `shared` | Provides generic object path, pick/omit and immutable update helpers. | High. Keep generic object utilities independent of domain records. |
| `src/util/io/portable.cjs` | Split: `interoperability` format codecs, `shared` byte/text primitives | Provides UTF-8 encoding/decoding, portable serialization/CSV and byte-oriented I/O helpers. | Medium. Split protocol/format semantics from host-neutral byte helpers; validate encoding provider requirements. |
| `src/util/io/zip.cjs` | `interoperability` | Implements ZIP record layout, CRC-32, streaming/container parsing and compression composition. | High. Keep archive format semantics in interoperability and compression execution behind explicit provider contracts. |
| `src/util/io/bzip2.cjs` | `interoperability` | Contains a Bzip2 decompression implementation explicitly adapted from SheetJS/bz2 under MIT. | High. Preserve provenance/license notices and audit source-level internalization; this is not a dependency-free authorship claim. |
| `src/util/ml/metrics.cjs` | `domain` | Implements vector distance and regression metric semantics over numerical inputs. | High. Distinguish metric semantics from tensor/array storage and external ML ecosystem facades. |
| `src/util/runtime/feature-loader.cjs` | Split: `foundation` capability/feature contract, `env` loading mechanism | Runtime feature loader resolves optional capabilities and load paths for runtime-specific facilities. | Medium. Audit the paired registry, generated variants and loader call sites; avoid making arbitrary dynamic loading a lower-layer dependency. |
| `src/util/runtime/feature-registry.cjs` | `foundation` | Maintains feature registration and capability metadata independent of a particular feature implementation. | Medium. Confirm no platform-specific provider logic leaks through registered values. |
| `src/util/optional-import.cjs` | Split: `foundation` optional capability contract, `env` module resolution | Provides lazy/optional import handling with runtime-dependent resolution behavior. | Medium. This is a key dynamic-loader audit surface; preserve explicit failure semantics and package-boundary restrictions. |
| `src/node/os.cjs` | `compat` surface delegated to `env` native OS provider | Directly re-exports `node:os` and explicitly avoids synthesizing machine information. | High. Host facts and OS capabilities must originate from the actual host. |
| `src/node/child_process.cjs` | `compat` surface delegated to `env` process-spawning provider | Directly re-exports `node:child_process`; browser/worker surfaces explicitly reject unsupported operations. | High. Process creation is an OS capability, not a portable fallback contract. |
| `src/node/dns.cjs` | `compat` surface delegated to `env` native DNS provider | Directly re-exports `node:dns`. | High. DNS resolution is a host/network provider capability. |
| `src/node/worker_threads.cjs` | `compat` surface delegated to `env` native worker provider | Directly re-exports `node:worker_threads`, with a distinct Web Worker facade for browser contexts. | High. Node worker_threads and Web Workers must remain separate compatibility contracts over different environment providers. |
| `src/node/async_hooks.cjs` | `compat` surface delegated to `env` native async-context provider | Directly re-exports `node:async_hooks`. | High. No browser emulation or equivalent async-local semantics should be inferred. |
| `src/node/assert.cjs` | `compat` | Implements a Node assert subset using CrossJS deep-equality utilities. | Medium. Explicitly document and test subset coverage; do not imply complete Node assert parity. |
| `src/node/diagnostics-channel.cjs` | `compat` with generated provenance | Generated implementation is based on Deno Node-compat sources and loads Deno bootstrap/ext scripts. | Medium. Generator/source provenance and Deno runtime assumptions must be traced; cannot be classified as a self-contained implementation from the generated file alone. |
| `src/web/encoding.js` | `compat` | Prefers native TextEncoder/TextDecoder and falls back to an in-package UTF-8 polyfill. | High. The polyfill is intentionally UTF-8 scoped; preserve explicit encoding limitations. |
| `src/web/headers.js` | `compat` | Implements Fetch Headers normalization, validation and multivalue behavior in pure JavaScript, preferring native Headers when present. | High. Validate against WHATWG Fetch behavior and avoid treating this as a full Fetch stack. |
| `src/web/structured-clone.js` | `compat` facade over `env` native structured-clone provider | Prefers native structuredClone and provides a synchronous subset fallback; transfer lists and host objects require native support. | High. Do not silently emulate transfer semantics or host objects. |

The reviewed utility set demonstrates why `src/util` cannot be assigned wholesale to one layer: it contains layerless helpers, foundation contracts, domain semantics, interoperability codecs, environment-provider resolution and provenance-bearing implementations. Likewise, generated Node compatibility files must be classified together with their generator and upstream source, not solely by the generated output's apparent imports.

This pass is evidence-based at the module boundary but not a full dependency-contract audit. It does not settle package-entry routing, CJS/ESM parity, generated-file provenance, public declaration parity, consumers outside `src/util`, or whether a module needs splitting. In particular, a proposed `shared` owner is conditional on the module remaining genuinely layerless and host-independent; `shared` must not become a general dumping ground. The complete owner/evidence inventory must still cover every production runtime and native-language source, plus generated outputs and their generators.

## Evidence map

| Concern | Primary source of truth |
|---|---|
| Package subpaths and conditional targets | `package.json` `exports` |
| Public feature status and detection metadata | `compatibility.json` and generated `FEATURES.md` |
| Implemented ecosystem interoperability and maturity | `conformance/interoperability-ecosystems.json` |
| API-area-to-test-file associations | `conformance/api-test-map.json` |
| Audit scope, command wiring and limitations | `conformance/audit-catalog.json` |
| Source/declaration/runtime mapping | `docs/API-IMPLEMENTATION-TRACEABILITY.md` |
| Detailed data and memory semantics | `docs/DATA-MEMORY-CONTRACT.md` |
| Arrow-specific supported layouts | `docs/ARROW-INTEROPERABILITY.md` |
| Known compatibility and host limitations | `docs/LIMITATIONS.md` and component compatibility documents |
| Executable behavior | Focused tests under `test/` and CI jobs in `.github/workflows/ci.yml` |

## Maintenance rule

When adding a capability, update the closest implementation and test, then update the ecosystem matrix or feature registry where applicable, the API traceability mapping, and this inventory if the capability materially changes the architecture. Every claim must state the exact tested subset and the remaining boundary. Do not mark an ecosystem implemented merely because one adapter or fixture exists.


### Fourth reviewed sample: Web compatibility, browser adapters and host-provider boundaries

This pass reviews representative ESM modules under `src/web` directly. It does not infer that CJS copies, generated variants, browser-condition entries or package exports are equivalent; those remain separate inventory obligations. The table records the current module's observable responsibility and the boundary that must be preserved during migration.

| Current module | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| `src/web/abort.js` | `compat`, with timer/realm facilities in `env` | Exposes AbortController/AbortSignal capability checks, a pure-JS signal/controller subset and timeout helpers, preferring native installation. | Medium. DOMException fidelity, listener options, signal composition and timer injection need conformance review; this is not a full native AbortSignal implementation. |
| `src/web/array.js` | `compat` facade over generic `shared` algorithms | Re-exports non-mutating Array algorithms from `src/util/array.mjs` as a browser-facing API. | High for facade ownership. Keep generic algorithms layerless only where they have no domain-specific numerical semantics; inspect CJS/export parity. |
| `src/web/base64.js` | `compat` over `shared` byte primitives | Implements atob/btoa-compatible conversion and installation using `src/util/bytes.mjs`. | High. Validate exact whitespace, padding, exception and Latin-1 behavior against the relevant Web specification. |
| `src/web/broadcast-channel.js` | `compat` subset; any cross-process transport belongs in `env` | Uses an in-memory Map/Set bus and queued delivery among channels in the same realm. | High. This is not cross-tab, cross-worker, cross-process or durable BroadcastChannel behavior; never advertise it as equivalent. |
| `src/web/browser-apis.js` | `compat` package aggregation entry | Re-exports the Web API modules and adapters as one browser-facing surface. | High. It is an entry/aggregation module, not an owner of underlying semantics; trace exports and conditional package entries separately. |
| `src/web/cache.js` | `compat` adapter over an `env` CacheStorage provider | Wraps a supplied Cache object and CacheStorage.open; throws when the provider is absent rather than emulating HTTP cache semantics. | High. Cache implementation, persistence and quota are provider-owned; preserve explicit absence behavior. |
| `src/web/eventsource.js` | `compat` EventSource behavior over `env` Fetch, abort and timer providers | Implements SSE parsing, event dispatch, Last-Event-ID and reconnection using Fetch/AbortController and timers. | Medium. Check WHATWG EventSource edge cases, credentials, retry parsing, event target semantics and cancellation races; no independent transport provider is implemented here. |
| `src/web/fetch-http.js` | Split: `compat` Fetch-facing facade, `env` runtime/provider resolution | Resolves host-native Fetch first, then calls the Undici adapter on Node; installs compatible Headers and exposes Request/Response/FormData/WebSocket provider values. | Medium. Its current Undici fallback path imports a file under `vendor/node_modules`; this is a runtime dependency boundary requiring explicit internalization, licensing, package-tarball and no-vendor-runtime review. |
| `src/web/formdata.js` | `compat` | Implements a pure-JS FormData subset, including entries/iteration and multipart serialization via TextEncoder and the local Blob helper. | Medium. Validate Blob/File brand handling, filename normalization, duplicate-field order, multipart escaping and native parity; do not imply complete WHATWG FormData conformance. |
| `src/web/http-adapters.js` | Split: `env` module/provider resolution and `compat` Fetch/WebSocket adapter | Uses Node detection and an optional loader to dynamically import `../../vendor/node_modules/undici/index.js`; exports Fetch and WebSocket provider adapters. | High confidence in the boundary finding. `vendor/manifest.json` claims Undici 6.21.3 is vendored-and-loaded, but `vendor/package.json` and `vendor/package-lock.json` do not declare or lock Undici, and the tracked `vendor/node_modules` tree has no Undici package. The referenced runtime path is therefore unresolved by the checked-in vendor installation contract; verify/fix before claiming the fallback works. |
| `src/web/locks.js` | `compat` subset; cross-context coordination requires `env` provider | Implements an in-memory exclusive lock queue and a minimal navigator.locks facade. | High. It is same-realm only, does not implement shared/exclusive read semantics, abort/signal options or cross-agent locking; classify as a bounded subset. |
| `src/web/message-channel.js` | `compat` subset over same-realm scheduling; native cross-context transport in `env` | Creates paired in-memory ports and dispatches messages through queueMicrotask. | High. No structured clone, transferables, entanglement lifecycle or worker/process transport is provided; do not conflate with native MessageChannel. |
| `src/web/storage.js` | Split: `compat` Storage adapter, `env` storage provider | Adapts supplied synchronous Storage to promise methods and provides an in-memory Storage-shaped implementation. | High. Keep browser storage semantics, memory fallback policy, quota/security failures and persistence distinct; memory storage is not durable localStorage. |
| `src/web/storage-persist.js` | Split: `compat` Storage surface, `env` Node filesystem provider, `shared` write-queue primitive | Implements memory and Node file-backed Storage; dynamically imports `node:fs/promises` and serializes snapshots with an internal write queue. | High. File persistence is Node-specific and must be capability-gated; the write queue is a layerless candidate only if it stays generic and host-independent. |
| `src/web/url.js` | `compat` facade over native URL APIs and CrossJS URLPattern implementation | Uses target-native URL/URLSearchParams and falls back to the local URLPattern implementation. | High. URL/URLSearchParams are not polyfilled by this module; constructor absence is explicit. Audit URLPattern spec coverage and package variants separately. |
| `src/web/urlpattern-full.js` | `compat` | Exposes a standards-oriented URLPattern implementation from `src/web/polyfills/urlpattern/dist/urlpattern.js` and installs it only when native support is absent. | Medium. Trace generator/upstream provenance, license and generated status for the entire polyfill subtree; do not assume the `dist` directory is authored source. |
| `src/web/xhr.js` | `compat` XMLHttpRequest subset over `env` Fetch provider | Implements a limited XMLHttpRequest facade using an injected Fetch, native global Fetch or `resolveHttpFetch`. | Medium. Current implementation covers a narrow request/response lifecycle and must be tested for readyState ordering, abort, response types, credentials, progress and header restrictions before parity claims. |
| `src/web/dom-parser.js` | `compat` subset over CrossJS DOM helper | Implements DOMParser-like construction using `dom-min.js`; XML content types are routed through the same HTML parser. | High. XML parsing is not implemented despite accepting XML-like MIME types; document as HTML-only/best-effort rather than standards parity. |
| `src/web/custom-elements.js` | `compat` subset | Provides an in-memory custom-element registry and minimal shadow-root-like object without layout. | High. This is not a DOM lifecycle, HTML parser, style/layout or full Shadow DOM implementation; native browser behavior remains authoritative. |
| `src/web/observers.js` | `compat` test/helper stubs, not real host observers | Supplies manually notified MutationObserver and deterministic zero-size/always-intersecting Resize/Intersection subsets, plus no-op PerformanceObserver. | High. These implementations do not observe layout, visibility or arbitrary DOM mutations; classify as explicit stubs and prevent capability reports from overstating support. |
| `src/web/performance-api.js` | `compat` subset over `env` clock | Provides a small performance.now/mark/measure facade based on Date.now. | High. It lacks monotonic clock guarantees, timeOrigin and performance entry buffers; the host clock must be an injected environment capability if generalized. |
| `src/web/permissions-stub.js` | `compat` explicit stubs; actual permissions/UI in `env` | Returns prompt-state permission placeholders and a Notification constructor whose requestPermission resolves denied; explicitly notes WebRTC is not polyfilled. | High. These are placeholders, not actual permission or notification providers; keep feature detection distinct from emulated API shape. |
| `src/web/platform.js` | `env` bootstrap/orchestration candidate with `compat` facade dependencies | Coordinates runtime detection, HTTP, WebSocket, WASI, streams, WebGPU, DOM helpers and global installation. | Medium. This is a cross-provider composition root; avoid letting it become a dependency of lower layers. Its final ownership may require splitting capability orchestration from public installation API. |
| `src/web/queue-microtask.js` | `compat` facade over `env` scheduler primitives | Uses native queueMicrotask, otherwise Promise jobs with timer-based error rethrow, then setTimeout fallback. | Medium. Scheduling order and exception reporting differ across fallbacks; make scheduler injection explicit and test observable differences. |
| `src/web/resolver-cache.js` | `shared` candidate | Caches per-target resolver results in a WeakMap and uses generic LRUCache for bounded keys and in-flight promise sharing. | High. Confirm the cache utility remains layerless and avoid leaking runtime-specific provider objects into shared policy. |
| `src/web/wasm.js` | Split: `compat` WebAssembly facade, `env` native engine and WASI host capabilities | Resolves native WebAssembly, compiles/instantiates modules and provides a bounded WASI Preview 1-like context with host I/O/time/random hooks. | Medium. The software interpreter is explicitly absent; WASI support is a subset, not full Preview1/Preview2. Host clocks, entropy and file descriptors are environment providers. |
| `src/web/webrtc.js` | Split: `compat` WebRTC-facing facade, `env` native/browser or Node backend provider; generated runtime source has upstream provenance | Prefers native browser constructors and dynamically imports `./webrtc/vendor/dist/index.js` on Node 20+; backend supports peer connections/data channels but not media tracks/transceivers/codecs. | High. Tracked TypeScript/C++ source and MPL-2.0 license are pinned to `webrtc-node/webrtc` v1.1.0; build tooling compiles the TypeScript to the local `vendor/dist` output and packaging fetches checksum-verified native binaries. This is internalized/generated source plus an env native provider, not a consumer-installed npm dependency. The generated output's `vendor` directory name still needs reconciliation with the repository's staging-only vendor convention. |
| `src/web/webgl.js` | Split: `compat` context-resolution facade, `env` canvas/GPU providers | Uses browser canvas/OffscreenCanvas or optionally imports the Node `gl` package; does not initialize a backend at import time. | High. Node `gl` is an optional external native provider and has no pure-JS equivalent fallback; document as optional host capability, not a mandatory dependency. |
| `src/web/worker-node.js` | Split: `compat` Worker-style adapter, `env` Node worker_threads provider | Creates a Node worker via dynamic import of `node:worker_threads` and adapts message/error/terminate methods. | High. It is an async factory and deliberately not a synchronous Worker constructor; no SharedWorker equivalence is implied. |
| `src/web/undici-vendor.js` | `compat` deprecated alias | Re-exports historical Undici adapter names from `http-adapters.js`. | High. Preserve deprecated aliases only as required by public API; this does not remove the runtime vendor import in the underlying adapter. |
| `src/web/internal/storage-write-queue.js` | `shared` candidate | Implements a generic ordered asynchronous write queue with stable flush barriers and retained failure acknowledgement. | Medium. It is currently scoped under Web internals; move only after confirming it has no storage/Web semantics or host assumptions and defining whether it is public or private shared utility. |

This sample exposes two important distinctions. First, a Web API-shaped object is not necessarily a conforming Web API: same-realm BroadcastChannel/MessageChannel/Locks, observer stubs, permissions placeholders, the DOMParser XML fallback and partial XHR/EventSource implementations must retain explicit subset labels. Second, runtime imports from `vendor/**` are architectural dependencies even when no third-party package edge appears in the static graph. The Undici and Node WebRTC paths require a dedicated provenance, license, package-content and internalization decision before any migration can claim compliance with the no-vendor-runtime policy.

The sample is intentionally limited to inspected ESM modules. It does not classify the corresponding `src/web/cjs/**` implementations, generated ESM/CJS siblings, `src/web/polyfills/urlpattern/**`, `src/web/webrtc/vendor/**`, or all package export conditions. Those are explicit remaining work, not presumed equivalents.


#### Follow-up evidence: WebRTC generated output versus Undici runtime resolution

A targeted tracked-tree and package-metadata inspection refines the two vendor-path findings above:

- WebRTC upstream source is present under `src/web/webrtc/upstream/`, including TypeScript sources, native C++ build sources, package metadata and the MPL-2.0 license. `src/web/webrtc/NOTICE.md` pins v1.1.0 at commit `ddb7a263b5e480dcc7f86f2aacb2689f0c37c535`. `scripts/build-webrtc.cjs` compiles the tracked TypeScript into `src/web/webrtc/vendor/dist`; `scripts/fetch-webrtc-binaries.cjs` extracts and SHA-256 verifies native release artifacts into `binaries/webrtc`. The package's `prepack` pipeline runs both steps. Therefore the Node WebRTC runtime is a reproducibly generated, internalized component plus local native artifacts. Its generated output should be treated as generated-runtime with upstream provenance, and its nested `vendor` output directory should be reconciled with the repository's staging-only naming/policy.
- Undici differs. `src/web/http-adapters.js` imports `../../vendor/node_modules/undici/index.js`. `vendor/manifest.json` records Undici 6.21.3 as `vendored-and-loaded`, but `vendor/package.json` does not declare it, `vendor/package-lock.json` has no `node_modules/undici` entry, and the tracked `vendor/node_modules` tree contains no Undici package. The vendor README describes a different set of direct npm staging dependencies. Unless an additional reproducible generation/install step exists outside these checked-in contracts, the Undici fallback path is unresolved. The current static dependency graph does not resolve this literal computed/dynamic loader into a tracked module, so it must remain an explicit audit finding rather than being counted as a valid internalized dependency.
- The package's `files` allowlist includes `vendor/`, but that alone does not establish that the missing Undici target is present in the published tarball. The next verification must compare the exact `npm pack --dry-run` contents against the adapter's import target and exercise the no-native-Fetch Node fallback in a clean package installation.

No implementation was changed in this follow-up; it records a source/package consistency finding for the later dependency-internalization and environment-provider milestones.


### Fifth reviewed sample: Node compatibility family, host passthroughs and browser-conditioned surfaces

This pass reviews representative Node CJS modules and their platform-specific siblings. The current `src/node` tree contains 215 JS/CJS/MJS/TS files; many API families have separate `.cjs`, `.mjs`, `-browser.cjs` and `-browser.mjs` entries. The table classifies inspected files and the family boundary; it does not treat all sibling implementations as byte-for-byte or behaviorally equivalent.

| Current module(s) | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| `src/node/assert.cjs`, `assert.mjs` | `compat` | CrossJS-owned assertion helpers; delegates deep equality to the local util implementation. | High. Both are explicitly focused subsets, not the complete Node assert API; parity of formatting, diff output, call-site metadata and strict assertion variants remains open. |
| `src/node/async_hooks.cjs`, `async_hooks.mjs`; `async_hooks-browser.*` | `compat` facade over `env` Node async-hooks provider | Node entrypoints directly re-export `node:async_hooks`; browser entrypoints expose constructors/functions that throw a stable unavailable-platform error. | High. No browser AsyncLocalStorage emulation is claimed. Preserve explicit unavailability instead of fabricating async context propagation. |
| `src/node/cluster.cjs`, `cluster.mjs`; `cluster-browser.*` | `compat` over `env` process/cluster provider | Native Node passthrough; browser module exports unavailable methods and inert process-state placeholders. | High. Browser values such as `isPrimary=false` are shape placeholders, not actual cluster state. |
| `src/node/console.cjs`, `console.mjs`; `console-browser.*` | `compat` facade over `env` host console | Node passthrough; browser module binds available global console methods and supplies no-op or unavailable fallbacks for missing methods/constructors. | Medium. Missing-method no-ops can mask capability absence; preserve the distinction between forwarding and full Node Console construction/context behavior. |
| `src/node/constants.cjs`, `constants.mjs` | `compat` facade over `env` Node constants | Direct `node:constants` re-export. | High. Values are platform/build-specific and must never be copied into a cross-runtime constants table as universal facts. |
| `src/node/crypto.cjs`, `crypto.mjs` | `compat` facade over `env` native Node crypto provider | Direct native Node crypto passthrough; module comments explicitly direct cross-runtime Web Crypto to separate utility/WebCrypto APIs. | High. Keep Node crypto's native return types, callbacks, errors and constants distinct from foundation crypto contracts and Web Crypto compatibility. |
| `src/node/dgram.*`, `domain.*`, `http.*`, `http2.*`, `https.*`, `inspector.*`, `module.*`, `net.*`, `perf_hooks.*`, `repl.*`, `sqlite.*`, `stream.*`, `stream-web.*`, `tls.*`, `tty.*`, `url.*`, `v8.*`, `vm.*`, `wasi.*`, `zlib.*` | `compat` public Node API surfaces over `env` native providers | Inspected CJS entries directly require the matching `node:` builtin (including subpaths such as `node:stream/web` and `node:sqlite`). | High for the inspected CJS passthroughs. Runtime version support, builtin availability and ESM export shape are environment-dependent; do not imply browser availability. A direct passthrough is a compatibility entrypoint, not a CrossJS-owned implementation of the Node subsystem. |
| `src/node/http-browser.cjs`, `child_process-browser.cjs`, `fs-promises-browser.cjs`, `zlib-browser.cjs` | `compat` explicit unavailable-operation surfaces | Browser variants expose stable `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM` errors for process, server, filesystem-promise and compression operations. | High. These are explicit unsupported surfaces, not polyfills. Check export names against each Node release and keep browser import safe. |
| `src/node/path.cjs`, `path.mjs`; `path-browser.*` | Split: Node path facade in `compat` over `env`; browser POSIX subset in `compat` | Node entrypoint delegates to `node:path`; browser entrypoint owns a pure-JS POSIX path implementation. | High for the split. Browser path is not win32 or host-platform path semantics; test normalization, resolve and edge cases against the declared POSIX subset. |
| `src/node/os.cjs`, `os.mjs`; `os-browser.*` | Split: Node OS facade in `compat` over `env`; browser placeholders in `compat` | Node passthrough returns actual host OS facts; browser module returns neutral sentinels (unknown arch, empty host, zero memory/CPU, fixed browser platform). | High. Browser sentinels are deliberately non-factual; APIs consuming them must not mistake them for real OS telemetry or hardware capability. |
| `src/node/process.cjs`, `process.mjs`, `process-facade.*` | Split: `compat` process facade contract, `env` host process and scheduling/clock providers | Uses native `globalThis.process` when present; otherwise creates a constrained browser/worker facade with FIFO nextTick, event state and host clock/scheduling. | High. The facade is not an OS process and must not invent PID, environment, filesystem or process lifecycle facts. Verify ESM/CJS factory parity and browser scheduling semantics. |
| `src/node/fs.cjs`, `fs.mjs` | Split: `compat` Node fs surface over a CrossJS VirtualFS provider; provider implementation belongs in `env` or the owning storage subsystem | CJS implementation adapts a VirtualFS instance, explicitly exposing only backend-supported operations and selecting stream behavior according to the backend. | Medium. This is not a native Node fs passthrough. Define VirtualFS contract ownership, sync/async semantics, descriptor guarantees, error codes, permissions and stream backpressure before final placement. |
| `src/node/fs-promises.cjs`, `fs-promises.mjs`; `fs-promises-browser.*` | Node: `compat` over `env` native filesystem; browser: explicit unavailable compatibility surface | Node CJS re-exports `node:fs/promises`; browser module exports named unsupported functions. | High. Do not conflate this native Node API with the custom VirtualFS-backed `fs.cjs` implementation; their contract relationship is unresolved. |
| `src/node/worker_threads.cjs`, `worker_threads.mjs`; `worker_threads-browser.*` | Split: `compat` Worker/worker_threads facade, `env` Node worker_threads and Web Worker providers | Node passthrough; browser module adapts Web Worker scope, parentPort-like events, MessageChannel and limited thread-local metadata. | Medium. The browser adapter explicitly does not emulate shared process state, thread addressing or VM contexts. Audit transfer lists, event ordering, worker construction and API gaps. |
| `src/node/child_process.cjs`, `child_process.mjs`; `child_process-browser.*` | Node: `compat` over `env` OS process provider; browser: explicit unavailable surface | Node passthrough; browser methods throw and documentation explicitly rejects shell/package-code emulation. | High. Preserve security boundary: no browser shell or downloaded code execution fallback. |
| `src/node/dns.*`, `dns-promises.*`, `dgram.*`, `net.*`, `http.*`, `http2.*`, `https.*`, `tls.*` | `compat` surfaces over `env` network/socket/DNS providers | Inspected Node CJS modules delegate to native builtins; browser counterparts for selected APIs fail explicitly. | High. These are host-only network capabilities; don't move sockets, DNS or TLS into shared/foundation. Validate which families have complete browser stubs and which are absent from browser export conditions. |
| `src/node/punycode-core.cjs`, `punycode.cjs`, `punycode.mjs` | `compat` with reusable algorithm candidate in `shared` | CrossJS-owned RFC 3492 encode/decode core; public module re-exports it rather than relying on deprecated `node:punycode`. | High for the algorithm ownership. Decide whether the core is genuinely generic and layerless; verify overflow, surrogate, malformed input and IDNA-vs-Punycode distinction. |
| `src/node/querystring.cjs`, `querystring.mjs` | `compat` | CrossJS-owned Node-style parse/stringify subset with custom separators, decoding hooks, maxKeys and repeated-key arrays. | High. Not equivalent to URLSearchParams; malformed escape and coercion edge cases need Node-version conformance tests. |
| `src/node/readline.cjs`, `readline.mjs` | `compat` over `env` stream/terminal providers | CrossJS-owned line-oriented Interface supports streams, line events, prompt/question and async iteration; comments exclude terminal editing, key bindings and full TTY behavior. | High. Explicit subset; terminal cursor/completer/history behavior and stream cancellation remain outside current implementation. |
| `src/node/string-decoder.cjs`, `string-decoder.mjs` | `compat` candidate over `shared` incremental text-decoding primitives | CrossJS-owned incremental UTF-8 decoder; non-UTF-8 encodings currently use a simple byte-to-code-unit path. | Medium. That fallback is not a general Node encoding implementation; test invalid/truncated UTF-8 and decide whether the UTF-8 core is layerless. |
| `src/node/timers.cjs`, `timers.mjs` and browser siblings | Split: `compat` Node timers API, `env` host scheduler/clock | Uses global host timers, maps immediate scheduling to timeout where unavailable, and supplies abortable promise delay/interval helpers. | Medium. Browser handles do not support Node ref/unref/refresh semantics; scheduling order, abort races and ESM/CJS parity require conformance. |
| `src/node/util.cjs`, `util.mjs`, `util-almostnode.*`, `util-parse-args.*`, `util-mime.*`, `util-types.*` | `compat`, with narrowly generic helpers potentially in `shared` | Node util facade combines CrossJS-owned format/deep-equality/type helpers with additional utility, parseArgs and MIME modules. `util/mime.ts` is Deno-derived and depends on Deno `__bootstrap`/primordials/internal error facilities. | Medium. This is a mixed-provenance aggregate, not a single portable implementation. Trace each submodule's upstream source/license and remove Deno bootstrap assumptions from any adapted portable implementation. |
| `src/node/diagnostics-channel.impl.js`, `diagnostics-channel.cjs`, `diagnostics-channel.mjs`, `compat/deno-bootstrap.*` | `compat` Node diagnostics-channel implementation; `env` bootstrap/runtime primitives; generated wrappers classified as `generated-runtime` | Implementation is adapted from Deno's Node compatibility code and uses `__bootstrap`, primordials, Deno internal error/nextTick/util modules. CJS wrapper is generated by `scripts/build-node-components.cjs`. | Medium. Preserve Deno and Node copyright/license notices and pinned provenance. The generated wrapper depends on a local bootstrap compatibility runtime; classify generator, source, output and bootstrap separately. |
| `src/node/util/compat.ts`, `util/mime.ts`, `util/parse-args/parse-args.js`, `util/parse-args/utils.js` | `compat`; provenance/adaptation review | TypeScript/JavaScript source modules implement Node util, MIME and parseArgs behavior; MIME source explicitly identifies Deno and Node upstream origins. | Medium. These source forms are not included in the 215-file JS/CJS/MJS/TS count uniformly by generator role; inspect TypeScript build inclusion, licenses and generated outputs. |
| `src/node/examples/02-node-apis.mjs` | `example` (not a runtime layer owner) | Example demonstrates Node API consumption. | High. Keep examples outside runtime ownership and dependency closure. |

#### Node family-level conclusions and remaining evidence

1. **The `src/node` directory is a compatibility namespace, not a target layer.** Its contents split across `compat` public surfaces, `env` host providers, generated compatibility implementations and a small number of potentially generic algorithms. Directory-level relocation would violate the architecture.
2. **Native passthroughs still have two owners.** The Node-facing API contract is `compat`; the actual OS, network, crypto, process, clock, worker, filesystem and runtime facilities are `env`. A passthrough must not cause `foundation`, `domain` or `shared` to import Node builtins.
3. **Browser siblings are not all polyfills.** Some are explicit unavailable stubs, some limited CrossJS-owned subsets (path, stream, worker_threads), and some neutral placeholders (OS). Each must retain its declared capability level.
4. **CJS/ESM parity is not presumed.** Some ESM files are generated direct re-exports; others are handwritten modules. Their generator metadata and behavior must be audited separately before migration.
5. **Generated Deno-derived compatibility code is a provenance and bootstrap concern.** The generated diagnostics-channel wrapper and MIME/util adaptations need source, license, generator and runtime-bootstrap contracts; they are not ordinary handwritten Node wrappers.
6. **Important unresolved split:** `src/node/fs.cjs` adapts VirtualFS while `fs-promises.cjs` directly re-exports native `node:fs/promises`. The package surface may therefore expose distinct filesystem models under related names. This needs explicit API-contract reconciliation before any source move.

This remains a representative but broad Node-family review, not a complete 215-file per-file inventory. In particular, browser/ESM pairs not individually opened, generated modules and build scripts, the canvas native build subtree, all package export conditions and TypeScript declaration surfaces remain to be inspected.
