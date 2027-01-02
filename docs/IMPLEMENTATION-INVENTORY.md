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

## Complete source-file ownership coverage baseline

The machine-readable [per-file module ownership coverage baseline](../conformance/module-ownership-inventory.json) enumerates every tracked file under `src/` at its recorded source-tree revision. It separates **1,017 executable runtime implementation modules** (970 JavaScript/TypeScript files and 47 native C/C++ source/header files) from **239 supporting artifacts** (including documentation, examples, protocol schemas, build inputs, manifests and other assets). Twenty-nine declaration-only `.d.ts` files and the type-only `src/web/polyfills/urlpattern/url-pattern.interfaces.ts` source are classified as supporting artifacts rather than executable runtime modules. The inventory records each path, Git blob SHA, byte size, extension, source kind and legacy root.

**Current inventory pin:** source commit `0fc87c129224678bdf76169708bc92c27ee2e5a6`, repository root tree `0fc87c129224678bdf76169708bc92c27ee2e5a6`, and `src/` subtree `3ecb4b9aa85f947df0bebe3068352d3155d2999c`. The dated and append-only module-review sections later in this document preserve earlier audit checkpoints; their source commits and counts are historical snapshots and are superseded by the current canonical inventory above wherever they differ. For current file-level ownership and hashes, use `conformance/module-ownership-inventory.json`.

This is a coverage register, not a claim that ownership is already final. All **1,017 runtime modules** have a provisional owner/responsibility decision and all five deeper evidence fields populated: consumer, public exposure, host/platform, vendor provenance/license, and generated-source/output relationship. The review now spans the complete `src/es`, `src/node`, `src/util`, `src/web`, `src/compat` and `src/foundation` runtime families, including internalized RealDOM/BigEasy/protobuf/I/O/GLTF/Canvas/WebRTC sources, browser/worker conditional facades, native providers, generated compatibility modules, ML/TensorFlow.js/Transformers.js sources and runtime foundations. Evidence fields explicitly preserve unresolved findings instead of treating them as passed: TensorFlow.js/Transformers.js immutable source revisions, optional `gl`/Wasmtime provider declarations, IndexedDB upstream commit pinning, and other exact-head packaging/provider checks remain open. The **1,017/1,017 field-population count is not legal closure, behavioral conformance, dependency-edge closure or final layer ownership**. The 16 earlier owner/responsibility conflicts were reconciled; no record retains an ambiguous ` | ` owner string. CJS/ESM generated relationships and native provider/build boundaries are recorded per module, but must still be validated by the dependency graph and test/CI evidence before migration ownership is finalized.

All 238 supporting artifacts now have explicit roles and relationship descriptions, including documentation, examples, license/notice files, native build configuration, package/provenance metadata, protocol schemas, generated descriptors, upstream patch records and build entrypoints. They are not assigned to production layers. ARCH-MIG-002 bottom-up inventory coverage is complete. Its remaining semantic ownership, dependency-edge and exception decisions are reconciled in ARCH-MIG-004; provider/provenance and packaging qualifications remain tracked in ARCH-MIG-003.

## Platform and package architecture

The current source tree still uses four legacy implementation directories. They are a historical organization, not the target architecture and must not be interpreted as layer ownership:

| Legacy source root | Current broad responsibility | Migration interpretation |
|---|---|---|
| `src/es/` | ECMAScript compatibility and selected polyfills | Candidate for `compat`, subject to host/provider splits and per-module review |
| `src/node/` | Node API adapters, native-first facades and browser fallbacks | Primarily `compat`; host bindings, native providers and platform-specific code may belong in `env` |
| `src/web/` | Browser and Web-platform APIs | Primarily `compat`; host bindings and hardware/runtime providers may belong in `env` |
| `src/util/` | Legacy mixed data, numerical, I/O, runtime and domain component | Transitional source root; individual modules now delegate to `shared`/`foundation` or remain assigned to `domain`, `env` and `interoperability` |
| `src/compat/` | Language and platform compatibility profiles | Explicit compatibility profile registry; not a claim that every Node/Web API is implemented here |
| `src/foundation/` | Domain-neutral value, dtype and storage contracts | Canonical foundation implementation root for primitives, logical dtype metadata and NumericStorage |
| `src/shared/` | Layerless host-independent implementations | Canonical generic collections, byte and object primitives |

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
| Domain-neutral value primitives | Unit/Option/Result/Variant, ByteSpan, BitSet, Range, Slice, Interval, checked arithmetic and iterator helpers | Canonical implementation `src/foundation/primitives/index.cjs` with generated ESM; `src/util/primitives/index.*` remain foundation-owned legacy namespace facades; `test/util/primitives.test.mjs`. |
| Canonical numeric dtype metadata | Logical dtype registry, typed-array recognition, promotion and explicit casting policy | Canonical implementation `src/foundation/dtype.cjs` with generated ESM; `src/util/dtype.*` remains a foundation-owned legacy facade; `test/util/storage-column.test.mjs`. Registry membership is not proof that every provider supports every dtype. |
| Numeric storage | Typed-array storage, host/shared memory domain, views, ownership metadata, transfer descriptors and explicit copy/borrow behavior | Canonical implementation `src/foundation/storage.*`; `src/util/storage.*` remains a foundation-owned legacy facade; `docs/DATA-MEMORY-CONTRACT.md`, `test/util/storage-column.test.mjs`. Device allocation and execution target remain separate provider concerns. |
| Capability registry | Immutable host-neutral feature identity/status/loader metadata, distinct from runtime module loading and host probing | Canonical source `src/foundation/feature-registry.json`; generated CJS/ESM views and legacy util facades via `scripts/generate-feature-registry.cjs`; `test/runtime-feature-loader.test.cjs` and `.mjs`. |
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

**Graph freshness limitation:** these graph counts are the last recorded generated graph snapshot, not a verified graph for the refreshed source baseline. The module inventory is now pinned to source commit `63d841ba971e90cc1317933d6cb2ccd0c7f12047` / root tree `c274d584437a354c2c64f1902bf7d7f1af5463c7`. The recursive tracked `src/` tree contains 1,227 files: 992 runtime modules (945 JS/TS and 47 native source/header files) plus 235 supporting artifacts. Two @webqit/util 0.8.19 RealDOM closure support modules were added, and the platform/streams/strategy/IndexedDB documentation plus upstream closure metadata were refreshed. `conformance/module-architecture.json` is synchronized to this baseline. The dependency graph itself has not yet been regenerated at this exact source baseline; treat its counts as historical until the graph generator runs and its unresolved/computed sites are reconciled. This remains an ARCH-MIG-002 acceptance item.

Platform boundary candidates are especially important to the migration: the current graph identifies shared-to-Node and shared-to-Web imports under `src/util`, plus a Web-to-Node re-export under `src/web`. These are concrete candidates for environment-neutral contract extraction and host-specific provider separation. The build-time `@cesium/core` aliases are not production runtime dependencies and must remain distinguished from package imports.

**Inventory limitations:** the graph's module scope does not include every tracked source type. The tracked tree also contains TypeScript source, C/C++ headers and sources, protobuf schemas, generated bundles, package metadata and binaries. Those require separate provenance and ownership passes. The graph report is generated evidence, not an architecture decision; preserve its source-role classifications and unresolved sites in the eventual machine-readable module map.

### Provisional ownership observations from completed audits

The following mappings are the first bottom-up observations supported by existing source and behavior audits. They are candidate ownership decisions for ARCH-MIG-004, not authorization to move files. The table is deliberately limited to audited core surfaces; it is not the complete module inventory.

| Existing module or contract | Candidate target owner | Confidence | Evidence and unresolved boundary |
|---|---|---|---|
| DType metadata and numeric promotion | `foundation` | High | `src/foundation/dtype.cjs` now owns domain-neutral logical dtype metadata and promotion; `src/util/dtype.*` is a legacy facade. Provider-specific supported dtypes remain capability-dependent. |
| NumericStorage, ownership, mutability and transfer descriptors | `foundation` | High | `src/foundation/storage.cjs`, `DATA-003` and `DATA-MEMORY-CONTRACT.md` establish storage/ownership contracts. Host/shared memory location remains distinct from execution target; device allocation is not implemented here. |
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
| `src/foundation/dtype.cjs` | `foundation` | Defines numeric and logical dtype metadata, typed-array recognition, promotion and casting primitives consumed by storage and arrays. | High. ESM generation is explicit; `src/util/dtype.*` remains a foundation-owned compatibility facade. |
| `src/foundation/storage.cjs` | `foundation` | Owns typed numerical buffers, copy/borrow, ownership and transfer descriptors; imports foundation dtype primitives. | High. Host/shared memory only; future device storage needs explicit environment/provider contracts. `src/util/storage.*` remains a foundation-owned facade. |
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
| `src/util/gpu.cjs` | `compat` candidate with `env` provider boundary | Public GPU.js-oriented integration wraps the internalized GPU.js 2.24.2 bundle and a CPU mock; the provider is lazy and local. | High for upstream provenance: exact tag 2.24.2 / commit `f432419abe138b0900aad3631e1a59a89092adce`, byte-identical upstream bundle blob and full MIT notice are retained. GPU API behavior and host WebGL/CPU provider qualification remain separate. |
| `src/shared/bytes.cjs` | `shared` | Canonical byte-view normalization, concatenation and Base64 operations over ECMAScript ArrayBuffer and typed-array primitives. | High. No host imports; public `src/util/bytes.*` compatibility facade remains unchanged. |
| `src/shared/collections.cjs` | `shared` | Canonical host-independent generic collection implementation; no imports. | High. First ARCH-MIG-007 slice; legacy `src/util/collections.*` paths remain public facades. |
| `src/shared/object.cjs` | `shared` | Canonical generic object path, selection, mapping, cloning and matching helpers; no imports. | High. No host/domain assumptions; legacy `src/util/object.*` paths remain public facades. |
| `src/util/collections.cjs` | `shared` compatibility facade | Preserves the existing public utility path and delegates to `src/shared/collections.cjs`. | High. Package exports and declarations remain unchanged; identity is covered by direct shared/facade tests. |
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
| `src/util/bytes.cjs`, `src/util/object.cjs` | `shared` compatibility facades | Preserve existing public utility entrypoints and delegate to the layerless byte/object implementations. | High. Public package exports and aggregate names remain unchanged; identity is covered by direct shared/facade tests. |
| `src/util/io/portable.cjs` | Split: `interoperability` format codecs, `shared` byte/text primitives | Provides UTF-8 encoding/decoding, portable serialization/CSV and byte-oriented I/O helpers. | Medium. Split protocol/format semantics from host-neutral byte helpers; validate encoding provider requirements. |
| `src/util/io/zip.cjs` | `interoperability` | Implements ZIP record layout, CRC-32, streaming/container parsing and compression composition. | High. Keep archive format semantics in interoperability and compression execution behind explicit provider contracts. |
| `src/util/io/bzip2.cjs` | `interoperability` | Contains a Bzip2 decompression implementation explicitly adapted from SheetJS/bz2 under MIT. | High. Preserve provenance/license notices and audit source-level internalization; this is not a dependency-free authorship claim. |
| `src/util/ml/metrics.cjs` | `domain` | Implements vector distance and regression metric semantics over numerical inputs. | High. Distinguish metric semantics from tensor/array storage and external ML ecosystem facades. |
| `src/util/runtime/feature-loader.cjs` | Split: `foundation` capability/feature contract, `env` loading mechanism | Runtime feature loader resolves optional capabilities and load paths for runtime-specific facilities. | Medium. Audit the paired registry, generated variants and loader call sites; avoid making arbitrary dynamic loading a lower-layer dependency. |
| `src/foundation/feature-registry.json` and generated `src/foundation/feature-registry.cjs` | `foundation` | Canonical immutable capability registry metadata; the runtime feature loader and dynamic import table remain separate. Legacy `src/util/runtime/feature-registry.*` paths are generated foundation-owned facades/mirrors. | High. `scripts/generate-feature-registry.cjs` and runtime loader tests validate generation and identity. |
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
| `src/web/fetch-http.js` | Split: `compat` Fetch-facing facade, `env` runtime/provider resolution | Resolves host-native Fetch only; installs compatible Headers and exposes host Request/Response/FormData/WebSocket provider values. | High. Missing host Fetch now fails explicitly; no external Undici package is resolved. |
| `src/web/formdata.js` | `compat` | Implements a pure-JS FormData subset, including entries/iteration and multipart serialization via TextEncoder and the local Blob helper. | Medium. Validate Blob/File brand handling, filename normalization, duplicate-field order, multipart escaping and native parity; do not imply complete WHATWG FormData conformance. |
| `src/web/http-adapters.js` | `compat` deprecated compatibility aliases | Retains the historical Undici adapter function names but returns an explicit disabled-provider result; getter aliases reject without resolving a package. | High. This module contains no dynamic import, package lookup or external runtime dependency. |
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
| `src/web/undici-vendor.js` | `compat` deprecated alias | Re-exports historical Undici adapter names from `http-adapters.js`. | High. The aliases are retained for compatibility but explicitly report that external Undici loading is disabled. |
| `src/web/internal/storage-write-queue.js` | `shared` candidate | Implements a generic ordered asynchronous write queue with stable flush barriers and retained failure acknowledgement. | Medium. It is currently scoped under Web internals; move only after confirming it has no storage/Web semantics or host assumptions and defining whether it is public or private shared utility. |

This sample exposes two important distinctions. First, a Web API-shaped object is not necessarily a conforming Web API: same-realm BroadcastChannel/MessageChannel/Locks, observer stubs, permissions placeholders, the DOMParser XML fallback and partial XHR/EventSource implementations must retain explicit subset labels. Second, runtime imports from `vendor/**` are architectural dependencies even when no third-party package edge appears in the static graph. The former Undici external loader has been removed; Node WebRTC remains a generated, source-internalized JavaScript provider plus separately packaged native artifacts and retains its own provenance/package-content acceptance checks.

The sample is intentionally limited to inspected ESM modules. It does not classify the corresponding `src/web/cjs/**` implementations, generated ESM/CJS siblings, `src/web/polyfills/urlpattern/**`, `src/web/webrtc/vendor/**`, or all package export conditions. Those are explicit remaining work, not presumed equivalents.


#### Follow-up evidence: WebRTC generated output and removal of the Undici runtime loader

A subsequent source/package reconciliation establishes the following:

- WebRTC upstream source is present under `src/web/webrtc/upstream/`, including TypeScript sources, native C++ build sources, package metadata and the MPL-2.0 license. `src/web/webrtc/NOTICE.md` pins v1.1.0 at commit `ddb7a263b5e480dcc7f86f2aacb2689f0c37c535`. `scripts/build-webrtc.cjs` compiles the tracked TypeScript into `src/web/webrtc/vendor/dist`; `scripts/fetch-webrtc-binaries.cjs` extracts and SHA-256 verifies native release artifacts into `binaries/webrtc`. The package's `prepack` pipeline runs both steps. Therefore the Node WebRTC runtime is a reproducibly generated, internalized component plus local native artifacts. Its generated output should be treated as generated-runtime with upstream provenance, and its nested `vendor` output directory should be reconciled with the repository's staging-only naming/policy.
- The previous Undici import into `vendor/node_modules` was replaced by a lazy external peer import, then removed entirely to satisfy the no-external-JavaScript production rule. `package.json` and `package-lock.json` no longer declare Undici; `src/web/fetch-http.js` and `src/web/websocket.js` resolve host-native providers only; `src/web/http-adapters.js` retains deprecated aliases that return an explicit unavailable result without performing module resolution. The manifest keeps a historical provenance record but lists no runtime call sites or dependency.
- The Node 18/20 WebSocket fallback previously supplied by external Undici is deliberately no longer provided. On hosts without a native WebSocket, `resolveWebSocket()` fails with an explicit host-provider-unavailable error. This is a documented capability reduction in service of the production dependency policy, not an internalized Undici implementation.
- The root package still includes `vendor/` for other separately audited compatibility material, but the three superseded RealDOM staging package trees under `vendor/node_modules/@webqit/{realdom,observer,util}` are excluded from the package allowlist. `scripts/verify-provider-packaging.cjs` now fails if any of those development-only staging paths appear in the package file list and requires the internalized source and MIT notices.

The source/package and test changes are recorded on the active development branch. Exact-head CI and actual npm-pack output remain the acceptance evidence; no local test or package build is claimed here.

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


### Sixth reviewed sample: ECMAScript compatibility modules and generated ESM

The src/es tree contains 44 tracked files across CJS, MJS, one bundled core-js distribution, documentation and examples. The inspected generator establishes a strong source-of-truth convention: most .cjs polyfills are maintained source and their adjacent .mjs files are generated wrappers; core-js.cjs is a special loader for the bundled distribution. This directory therefore maps primarily to compat, while the generator itself is build tooling, not a runtime-layer component.

| Current module(s) | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| src/es/array-at.cjs, array-at.mjs | compat | CrossJS-owned Array.prototype.at fallback with explicit ToObject/ToLength/ToIntegerOrInfinity conversion, realm detection and installation. ESM wrapper is generated from CJS. | High. Preserve spec conversion edge cases and per-realm installation; generated output must never become a second source of truth. |
| src/es/array-to-reversed.cjs, array-to-reversed.mjs; array-to-spliced.*, array-to-sorted.*, array-with.* | compat | CrossJS-owned non-mutating Array method fallbacks and installation/detection APIs. | High for ownership. Each method needs separate Test262/spec coverage for sparse arrays, accessors, coercion, species behavior and generic receivers; do not infer coverage from a sibling. |
| src/es/array-classic.cjs, array-classic.mjs | compat | CrossJS-owned ES2015 Array static/prototype fallback methods, including callback validation and sparse-array iteration behavior. | Medium. Large aggregate module; individual method coverage and exact algorithmic parity need separate audit. |
| src/es/function-bind.cjs, function-bind.mjs | compat | CrossJS-owned Function.prototype.bind fallback with bound arguments and constructor-call handling. | Medium. Validate target function name/length, strict this, constructor subclassing and new.target behavior against spec; comments appropriately limit constructor semantics to “where possible”. |
| src/es/iterator-helpers.cjs, iterator-helpers.mjs | compat | CrossJS-owned synchronous Iterator Helpers subset with iterator closing, helper wrapper and Iterator.from-style behavior. Requires host Symbol.iterator and generator-capable parser. | Medium. It is explicitly synchronous; async iterator helpers are not implied. Verify helper prototype/brand, closing precedence, abrupt completions, callback validation and iterator exhaustion against current ECMAScript/Test262. |
| src/es/map-group-by.cjs, map-group-by.mjs; object-group-by.* | compat | CrossJS-owned Map.groupBy/Object.groupBy implementations with per-realm constructor injection and detection/installation. | Medium. Check exact ToPropertyKey, key ordering, realm intrinsics and iterator-close behavior; implementation details must not leak into public contract. |
| src/es/number-math.cjs, number-math.mjs | compat | CrossJS-owned Number predicates and selected ES2015 Math method fallbacks. | Medium. Numerical accuracy and special values need conformance/reference tests; this is language-standard behavior, not the numerical-domain math API. |
| src/es/object-classic.cjs, object-classic.mjs, object-has-own.* | compat | ECMAScript Object static/prototype fallback implementations and Object.hasOwn compatibility surface. | Medium. Audit descriptor semantics, symbol keys, prototype edge cases and realm behavior per operation. |
| src/es/promise-try.cjs, promise-try.mjs; promise-with-resolvers.* | compat | CrossJS-owned Promise static method fallbacks using the receiver constructor and Promise capability behavior. | Medium. Promise.try currently checks already-returned values against the ambient Promise constructor; verify subclass/cross-realm semantics and thenable assimilation. |
| src/es/string-classic.cjs, string-classic.mjs; string-replace-all.* | compat | CrossJS-owned ES2015 String and replaceAll fallbacks with Unicode code-point handling, RegExp/Symbol.replace behavior and replacement-template processing. | Medium. Unicode whitespace tables, regexp protocol interactions and callback argument semantics require per-method conformance. |
| src/es/core-js.cjs, core-js.bundle.js, core-js.LICENSE | compat internalized third-party compatibility bundle | Wrapper exposes opt-in detect/install and loads the bundled core-js 3.51.0 /es distribution; the bundle carries its upstream copyright notice and MIT license file. It patches only the current globalThis realm. | High for provenance/ownership boundary. This is not a CrossJS-owned implementation and cannot target an arbitrary supplied realm. Confirm exact bundle generation inputs, license inclusion in npm tarball, patch scope and interaction with individually maintained CrossJS polyfills. |
| src/es/examples/01-polyfills.mjs, examples/README.md | example | Demonstrates polyfill use. | High. Examples are not runtime ownership or API contract evidence. |
| src/es/docs/** | documentation | API, guide and README documentation for the ES compatibility namespace. | High. Documentation content is not source implementation; validate generated docs and examples against actual exports. |
| scripts/generate-esm.cjs | build-tooling | Reads each src/es/*.cjs (except core-js wrapper), requires it to discover export names, and generates adjacent ESM wrappers; --check reports stale output. The script also has a separately maintained mapping for Node/Web/util ESM outputs. | High. Build-time script, not runtime layer. Because it executes CJS modules to discover names, ensure polyfill modules are side-effect-free at import time; generator mapping and source file sets need deterministic completeness tests. |

#### ECMAScript compatibility family conclusions

1. **CJS is the source of truth for most src/es polyfills.** The generated ESM wrappers embed the CJS implementation inside a local module object and expose default/named exports. Update the source CJS module, regenerate ESM, and check generated files; do not edit the MJS wrapper independently.
2. **The generation rule is scoped, not universal.** core-js.cjs is excluded from automatic ESM generation; core-js.bundle.js is a bundled third-party distribution. Node/Web generation uses an explicit mapping and some Node/Web modules are deliberately handwritten. Do not extrapolate the ES generator to every CJS/MJS pair in the repository.

#### Per-module consumer, export, host and provenance reconciliation

The 37 executable runtime modules under `src/es/` now have all five deep inventory fields populated and cross-checked against the package export map and generator:

- **18 CommonJS modules and 18 ESM modules:** the 17 ordinary CJS implementations have generated ESM siblings under the exact `scripts/generate-esm.cjs` rule. The `core-js` CJS/ESM wrappers are a separately maintained pair and remain explicitly excluded from that generator.
- **Public exposure and consumers:** the 18 paired compatibility entrypoints resolve through the `./es/*` package export pattern or an explicit `./es/<name>` conditional export. Each CJS/ESM record identifies its matching module-format counterpart. The core-js bundle itself is private and is consumed by the two public wrappers.
- **Host boundary:** ordinary modules are JavaScript compatibility implementations, not OS, browser-native or hardware providers. Their use is scoped to the consumer's ECMAScript realm and each module's explicit API. The core-js bundle remains globalThis-only and realm-limited; no general arbitrary-realm installation or full Test262 parity is claimed.
- **Provenance:** CrossJS-owned modules are covered by the repository MIT license. The separate core-js 3.51.0 bundle is third-party MIT material with its license retained at `src/es/core-js.LICENSE`; the CrossJS wrappers and the bundled source are not conflated.
- **Verification boundary:** this reconciliation closes inventory metadata, not behavioral conformance. Test262 coverage, per-method edge semantics and cross-realm behavior remain governed by their own tests and compatibility evidence.

The five-field deep-evidence count is now **1,003/1,003 runtime modules complete**, with **0/1,003 missing fields**. This measures populated and source-reviewed evidence fields, including explicitly recorded unresolved provenance/provider findings; it is not an acceptance claim that those findings have passed. The 1,003/1,003 provisional owner count remains a separate measure and must not be used as a substitute for dependency-edge, legal, packaging or behavioral conformance gates.

#### Recursive source-baseline refresh and OGC 3D Tiles adapter family

The complete recursive tracked `src/` tree is pinned to source commit `d106b42edf569dcc7730456e7225cc456a924eb9` / root tree `0f994ab2ba74c556d13cfef860a52b7711f0a886`. It contains **1,229 tracked files**: **991 runtime modules** (944 JS/TS and 47 native source/header files) plus **238 supporting artifacts**. The two newly enumerated `src/web/vendor/@webqit/util/str/after.js` and `before.js` files, the type-only URLPattern `.ts` source, the GPU.js notices/upstream pin, and `src/web/api-manifest.js` are supporting artifacts. The API manifest was reclassified from runtime to build/test metadata after confirming its documentation/conformance consumers. No tracked source paths are missing from the inventory.

The five new `src/earth/adapters/ogc-3d-tiles*.cjs` modules are provisionally assigned to `interoperability`, not to the Earth domain's semantic ownership. They implement the OGC 3D Tiles format/protocol bridge: tile descriptor normalization, implicit quadtree/octree addressing, lazy implicit tile-source composition, subtree decoding/availability and feature metadata identity. The geospatial volume mapper and resource-fetch capability are injected, preserving the boundary between format translation, domain spatial semantics and host I/O.

Each module has source, focused test, package-export, host and provenance evidence. The modules are private implementation files: the current package export map and `src/earth/index.cjs` do not expose them as a public adapter API; tests import them directly. This is a source/test-backed first vertical slice, not a claim of full OGC 3D Tiles 1.1 conformance or a production public adapter surface.

#### Package and browser-conditional Node entrypoint evidence

The entrypoint review added three evidence-complete records without converting provisional ownership into final architecture:

- `src/earth/index.cjs` and `src/earth/index.mjs`: no `./earth` package export exists. The CJS scaffold only probes JS/WASM/WebGPU capability and selects a preference; it does not implement a provider. The ESM facade uses Node `createRequire`. The capability/selection boundary is recorded as a provisional split between the domain-facing Earth facade and environment provider responsibility.
- `src/index.cjs`: the public package-root CommonJS composition facade. It loads the feature registry/runtime and orchestrates feature installation across compatibility and provider modules. It is recorded as a layerless composition root, not as the semantic owner of foundation or of the features it composes.

A further Node compatibility pass reconciled all **42 browser-conditional Node API subpaths** and their **84 CommonJS/ESM browser facade modules**. Every exact `package.json` browser condition was checked against its CJS and ESM target, and each module now records its consumer/export condition, host behavior, provenance and CJS/ESM source relationship. The reviewed family distinguishes explicit unavailable APIs (for example child-process, DNS, HTTP(S), TLS, VM, V8 and SQLite) from bounded browser compatibility implementations (for example POSIX path, Node-style streams, worker_threads, URL, OS metadata, console and Web Streams). None of these mappings implies full Node API parity; unsupported behavior remains explicit and browser runtime conformance remains a separate gate.

#### Native provider source, build and provenance evidence

All **47 native source modules** now have module-level consumer, exposure, host, provenance and build-output relationship evidence:

- **Node Canvas (32 native source/header modules):** the internal addon target is built by `src/node/canvas/binding.gyp` and loaded through the private Node adapter behind `./web/canvas`. The source is based on node-canvas 3.2.5 at commit `6a78c3b3b21393cb3c03e9e2350138908a12424b`, with its MIT notice retained. The BMP parser pair has a separate Unlicense dedication. This is a Node-API/Cairo/Pango/FreeType provider with optional image codecs, not the browser or software Canvas implementation.
- **WebRTC (15 native source/header modules):** the pinned webrtc-node/webrtc v1.1.0 source at commit `ddb7a263b5e480dcc7f86f2aacb2689f0c37c535` is licensed MPL-2.0. Its Node-API v8 C++ addon is selected by the bundled provider loader and targets eight declared OS/architecture/libc combinations. The upstream MPL notice and binary integrity manifest remain explicit evidence.

This closes source-level ownership/build/provenance metadata only. It does not claim successful native builds on every target, exact-head binary packaging, runtime fallback qualification or full Canvas/WebRTC conformance.

The remaining Node-side compatibility and provider families have also been reconciled at module level: native Node built-in passthroughs (including I/O, network, crypto, process/runtime diagnostics and Node-only facilities), CrossJS-owned compatibility subsets (EventEmitter, Buffer, assert, process facade, readline, StringDecoder, timers, util, querystring and Punycode), and generated/adapted Deno and almostnode components. The Deno-derived diagnostics-channel and util sources are traced through `scripts/build-node-components.cjs` and `scripts/generate-esm.cjs`, with Deno and almostnode MIT notices retained. These records distinguish host passthrough, compatibility implementation, canonical source and generated output; they do not imply complete Node API parity.

The full `src/util/` runtime family is now evidence-reconciled, including generic utilities, dtype/storage/NDArray/table/series/spatial modules, ML/Tensor/compute aggregators, TensorFlow.js and Transformers.js selected-source bundles, runtime feature registry/loaders, VirtualFS, package installer, persistence, Worker/sandbox adapters, Web Crypto and WebGPU/Dawn resolution. The GPU.js 2.24.2 provenance gap is closed: the internalized bundle matches the exact upstream tag/commit/blob and the full MIT notice is retained. The selected TensorFlow.js/Transformers.js sources have retained Apache-2.0 licenses but still lack immutable upstream source revisions in build metadata. These remaining gaps are recorded, not silently treated as legally complete.

These are evidence-backed provisional boundary decisions. They do not authorize a new public Earth export, a layer change, or source movement.
3. **ECMAScript behavior belongs in compat, not foundation or domain.** Even where polyfills contain generic algorithms (ToLength, iterator closing, numeric coercion), those helpers implement observable language semantics. Only independently reusable helpers that do not encode ECMAScript-specific behavior could be considered for shared.
4. **Per-realm installation is a first-class contract.** Several modules accept a target global and construct realm-specific methods/constructors. The core-js aggregate cannot do this and explicitly rejects custom globals. These are different capabilities, not interchangeable installers.
5. **Compatibility breadth must be evidence-based.** A module named after a standard API may cover only a subset; iterator helpers are synchronous, and some older method aggregates combine many operations. Public claims should follow conformance tests, not module names.

The sample covers all major categories in src/es, but it is not yet a method-by-method conformance audit. Remaining work includes the full object-classic, string-classic, array-classic and iterator-helpers algorithms; Test262 coverage; package export/declaration mapping; core-js bundle provenance/reproducibility; and confirmation that every generated ESM artifact is current.


### Seventh reviewed sample: Web CJS bridge, public API composition and generated polyfill outputs

A targeted follow-up inspected the Web namespace's CJS bridge, ESM composition roots, API manifest and URLPattern generator. This clarifies that the CJS tree is not a second implementation of each Web API: most files under src/web/cjs are asynchronous import bridges to maintained ESM modules.

| Current module(s) | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| src/web/index.mjs, src/web/browser-apis.js | compat public API aggregation | index.mjs re-exports browser-apis.js; browser-apis.js aggregates the Web API modules across storage, IndexedDB, WebRTC, Fetch, streams, WebCrypto, URL, WASM, adapters, DOM, GPU, messaging and installation. | High. This is a barrel, not a semantic owner. Export conflicts, side effects and transitive eager imports must be audited separately from each implementation. |
| src/web/core.js | compat lightweight public entrypoint | Re-exports installation/reporting and a selected set of commonly used pure-JS APIs; comments explicitly exclude platform/Undici and direct users to the main barrel or platform entrypoint for those. | High. Preserve the deliberately narrower dependency/evaluation surface; do not make this a backdoor into Node-only providers. |
| src/web/api-manifest.js | build-tooling/conformance metadata | Lists expected public symbols and intentionally missing features, including full DOM/layout, software graphics engines, media, full WebRTC media and full IndexedDB/WHATWG stream conformance. | High. This is an explicit contract/test inventory, not runtime API implementation. Ensure it remains consistent with actual exports and claims. |
| src/web/install.js | compat installation orchestrator; provider resolution in env | Composes installers and capability reports for DOM, messaging, storage, permissions, Fetch, WebSocket, WASM/WASI, WebGPU, WebCrypto, runtime adapters and more. | Medium. This is a high-level composition root; it must depend on lower-level compat/domain contracts and env capabilities, never become a lower-layer dependency. Installation ordering, partial failure and rollback semantics need explicit contract. |
| src/web/node-adapters.js | env adapter helper, surfaced through compat | Detects Node and creates a frozen Web-like global from host-provided constructors; deliberately does not synchronously load Node WebCrypto. | High. Host detection and global acquisition are env responsibilities; keep browser-facing facade independent of Node builtins and avoid inventing missing globals. |
| src/web/index.cjs | compat CJS entrypoint with async ESM loader | Exposes load() returning import("./index.mjs"), and async installAll/ensurePlatform wrappers that await the ESM namespace. | High. CJS consumers receive a bridge with asynchronous loading, not a synchronous CommonJS export of the Web API namespace. This is an observable package contract and must be preserved or deliberately versioned. |
| src/web/cjs/*.cjs | compat CJS async bridges | Inspected core.cjs, install.cjs, indexeddb.cjs, fetch-http.cjs, node-adapters.cjs, webgpu.cjs, webrtc.cjs and streams.cjs; each assigns module.exports to import('../module.js'). | High for inspected wrappers. These wrappers return promises and defer evaluation; they are not generated duplicate implementations. Remaining CJS wrappers still require a mechanical parity/target audit. |
| src/web/polyfills/urlpattern/*.ts | compat maintained source, with upstream provenance review | TypeScript sources implement URLPattern parsing, component canonicalization, URL path-pattern conversion and typed interfaces. | Medium. Inspect upstream lineage and license, local modifications, and spec conformance; distinguish source TypeScript from generated dist outputs. |
| scripts/build-urlpattern-polyfill.mjs; src/web/polyfills/urlpattern/dist/* | build-tooling and generated-runtime compatibility output | esbuild bundles the maintained TypeScript entry into ESM and CJS minified outputs targeting ES2022 and copies declaration files. | High. Reproducible generation is explicit. Verify generated outputs in npm pack, preserve source/license attribution and test --check or deterministic output equivalence. |
| src/web/webgpu.js; src/web/webgpu/node.mjs; src/util/webgpu.mjs | compat WebGPU facade; env native provider; foundation/device contracts as separately defined | Web facade reports native capability and calls util WebGPU helpers; Node adapter imports node:module/createRequire and local binaries/webgpu binding, then applies a GPUDevice patch. | High for split ownership. Dawn is native C++ provider; do not place binary loading in shared/foundation. Device/buffer semantics must be defined by lower-level contracts, not redefined by the adapter. |
| src/web/webrtc/upstream/**; src/web/webrtc/vendor/dist/**; binaries/webrtc/** | compat API adaptation; env native Node provider; generated-runtime outputs | Pinned upstream TypeScript/C++ source, generated JS bundle and platform-native Node-API binaries form a separate provider pipeline, as documented in the prior provenance sample. | High. Keep source, generator, generated output, native artifact and public facade as distinct inventory records. |

#### Web bridge and composition conclusions

1. **The Web CJS surface is asynchronous by design.** A CommonJS require of a wrapper returns a Promise for the ESM module. It is not equivalent to a synchronous CJS API or to the native Node CJS shims in src/node. Preserve this distinction in declarations, package exports and migration contracts.
2. **Barrels and installers are not semantic owners.** browser-apis.js, core.js, index.mjs and install.js compose exports and behavior; the underlying API contracts remain owned by their respective compat modules, with environment providers behind explicit adapters.
3. **Public omissions are documented.** api-manifest.js names important missing platform features. This should feed capability metadata and compatibility claims rather than be treated as an implementation defect to paper over with stubs.
4. **Generated Web code has multiple pipelines.** URLPattern ESM/CJS bundles are built from TypeScript with esbuild; WebRTC output is built from tracked upstream TypeScript and paired with separately packaged native binaries; many Web CJS files are simple asynchronous import bridges. These outputs need distinct source-role and provenance records.
5. **The package's public surface is a separate ownership axis.** API manifests, barrel exports, CJS bridges, declaration files and platform conditions must be inventoried alongside module semantics. A module's target layer does not by itself determine how consumers reach it.

This pass does not classify every file under src/web/cjs, every polyfill source, all canvas/native sources, or every package condition. It narrows the CJS/ESM ambiguity but leaves the full export/declaration graph and generated-artifact reconciliation open.


### Eighth reviewed sample: Canvas software semantics, optional Cairo provider and native build boundary

This pass inspects the Canvas public facade, dependency-free renderer, generated geometry implementation and Node native addon loader/build. It establishes a clear separation between Canvas compatibility semantics and environment-specific acceleration.

| Current module(s) | Provisional target owner | Evidence from implementation | Confidence / unresolved boundary |
|---|---|---|---|
| src/web/canvas.js | compat facade with env-selected native provider | Exposes Canvas API helpers, prefers host canvas, lazily loads the Node addon through an optional loader, and exports SoftwareCanvas as fallback. | High. Keep host selection and lazy native loading out of lower layers. Clarify capability ordering and whether callers can explicitly select software/native backends. |
| src/web/canvas-2d.js, canvas-color.js, canvas-png.js | compat software Canvas subset; generic raster/byte primitives may be candidates for domain/shared only after contract review | Implements software rasterization, ImageData, paths, fills/strokes, transforms, clipping, pixel data and PNG; explicitly rejects text, images, gradients, patterns, shadows, filters and most compositing. | High. This is a deliberately bounded subset, not a complete Canvas 2D engine. Rasterization/color/PNG semantics may be useful domain capabilities, but the public Canvas behavior remains compat-owned. |
| src/web/canvas/DOMMatrix.js; src/web/geometry.js | compat Geometry API adaptation; generated output | build-canvas.cjs transforms node-canvas DOMMatrix/DOMPoint source into ESM, replaces Node util inspection, patches 3D preservation and changes CommonJS exports. | High. Source includes TODOs about matrixTransform accepting the wrong input shape and incomplete CSS transform parsing; keep those known gaps visible. Preserve upstream MIT notice and generator patch reproducibility. |
| src/web/canvas/node/** | env native Canvas/Cairo provider, with compat adapter surface | Node adapter imports native bindings, wraps Canvas/Image/2D context and image/PDF/PNG/JPEG stream implementations, and exposes node-canvas-compatible factory functions. | High. Requires Node filesystem and native binary loading; must not be eagerly imported in browser bundles. |
| src/node/canvas/src/**, binding.gyp, build.cjs, LICENSE | env native implementation/build inputs | Tracked C++ Node-API addon sources and node-gyp build script compile the Canvas backend; optional --prebuild copies platform/architecture binary into a prebuilds directory. | High. Native provider lifecycle, platform matrix, toolchain prerequisites, license/provenance and artifact checksums/package inclusion need their own contract. |
| src/web/canvas/node/lib/bindings.js | env native binary resolver | Selects a prebuilt platform/architecture canvas.node or local build/Release/canvas.node, then applies DOM tag/string compatibility patches. | High. The path is relative to src/node/canvas; record this cross-directory runtime dependency explicitly and ensure package allowlists include the binary and required dynamic libraries. |
| scripts/build-canvas.cjs | build-tooling | Generates src/web/geometry.js from the tracked upstream DOMMatrix source with checked textual patches and a --check stale-output mode. | High. Build tooling, not runtime; changes to upstream source can break patch application, and generated geometry must be verified in CI. |
| test/native/canvas-cairo.mjs, test/web/canvas.test.mjs, canvas-2d.test.mjs, node-canvas-dom-matrix.test.mjs | test/conformance evidence | Separate native Cairo, Canvas facade/software and DOMMatrix test surfaces exist. | Medium. Presence of tests does not establish full parity; map tests to supported operations and explicit unsupported behavior. |

#### Canvas boundary conclusions

1. **Canvas has three distinct implementations/contracts:** host-native browser Canvas, optional Node/Cairo native addon, and dependency-free software subset. They must not be represented as one interchangeable provider.
2. **The software renderer is a real fallback, but not a full Canvas replacement.** Unsupported methods deliberately throw; preserve capability reporting and unsupported-feature behavior rather than silently pretending to render.
3. **Native code belongs to env.** C++ Node-API sources, node-gyp build inputs and platform-specific .node binaries are environment providers. The public Canvas API and software compatibility subset remain in compat.
4. **Generated geometry is not the native addon.** DOMMatrix/DOMPoint JavaScript output is generated from tracked upstream JS and should be classified separately from C++ native artifacts.
5. **The source tree has cross-root runtime coupling.** src/web/canvas/node/lib/bindings.js resolves native binaries under src/node/canvas. The architecture auditor must model this dependency rather than assuming directory boundaries match layers.

This is a representative Canvas boundary audit, not a complete C++ API/ABI, Cairo dependency, prebuild matrix or npm tarball audit. Remaining work includes inspecting binding.gyp and native dependencies, validating platform artifact hashes and package contents, and reconciling Canvas capability declarations with software/native test coverage.


## Ninth reviewed module sample: WebAssembly, WASI and WebGPU

The WebAssembly/WASI and GPU paths expose several distinct architectural roles; neither namespace should be treated as one implementation layer.

| Module / artifact | Provisional target owner | Evidence and boundary |
|---|---|---|
| `src/web/wasm.js` | `compat` facade over `env` WebAssembly engine; WASI subset is a CrossJS-owned compatibility implementation | `wasmSupport`, `getWebAssembly`, compile/instantiate and streaming helpers delegate to the host `WebAssembly` object. The support report explicitly says `softwareInterpreter: false`. `createWasiContext` supplies a limited WASI Preview 1-shaped import object in JavaScript; it is not a full WASI runtime. |
| `src/web/wasmtime-bridge.js` | `interoperability` adapter / `env` native runtime integration; final ownership split unresolved | Uses host WebAssembly plus the CrossJS WASI context. It does not embed Wasmtime. `tryLoadWasmtime` dynamically probes external `wasmtime` and `@bytecodealliance/wasmtime` packages; this is a policy-sensitive boundary because native Rust runtime dependencies may be permitted, but external JavaScript wrapper code must still be internalized. |
| `src/node/wasi.cjs`, `wasi.mjs` | `compat` Node API passthrough to `env` Node WASI provider | Directly re-export `node:wasi`; this is native host API compatibility, not the CrossJS JavaScript WASI subset. |
| `src/node/wasi-browser.cjs`, `wasi-browser.mjs` | `compat` unavailable-platform surface | Throws `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`; it does not provide a browser WASI runtime. |
| `src/web/wasmtime-bridge.js` → `src/web/wasm.js` | Composition / adapter boundary | `runWasiModule` supplies `wasi_snapshot_preview1` and `wasi_unstable` imports to the host engine, then invokes `_start` or `_initialize`. It is a command-style convenience adapter, not Wasmtime parity. |
| `src/util/webgpu.cjs` | Split: `foundation` capability/device contracts; `env` provider loading | Exposes capability detection and adapter/device requests, and lazily imports the CrossJS Node adapter. It should not own GPU execution semantics or become a generic hardware provider registry without a separate contract. |
| `src/util/webgpu.mjs` | Generated output; same logical owner as CJS source | Generated by `scripts/generate-esm.cjs`; source-of-truth is `src/util/webgpu.cjs`. |
| `src/web/webgpu.js` | `compat` WebGPU facade / provider resolver | Public WebGPU-facing capability and install/resolve API; it selects a native browser provider or the CrossJS-packaged Node Dawn adapter. No pure-JS WebGPU implementation is claimed. |
| `src/web/webgpu/node.mjs` | `env` Node-native provider adapter | Uses `node:module` `createRequire`, loads `binaries/webgpu/index.cjs`, and installs a Dawn `GPUDevice.destroy()` unmap patch. Host-specific native integration. |
| `src/web/webgpu/device-unmap.mjs` | `env` provider-specific workaround | Patches Dawn's native binding prototype; it is not a portable WebGPU semantic contract and should remain isolated behind the provider adapter. |
| `src/web/webgpu/types.d.ts` | `compat` declaration surface | Imports `@webgpu/types` and declares the Dawn adapter exports. Declaration dependency and package availability must be checked against the public package export map. |
| `src/util/gpu.cjs`, `src/util/gpu/vendor.js` | `compat` / `interoperability` integration, provenance-sensitive | CrossJS wraps and isolates the vendored GPU.js 2.24.2 implementation and exposes a deterministic CPU mock. GPU.js itself is vendored JS and therefore must satisfy the no-external-JS-runtime policy through internalization; the upstream license/attribution must remain attached. |
| `src/util/gpu.mjs` | Generated output | Generated ESM wrapper; not an independent implementation. |
| `binaries/webgpu/**` | `env` native artifacts and loader | Node-only platform-specific Dawn artifacts and their JS loader; requires per-platform provenance, ABI, architecture, checksums, license, package inclusion and fallback audit. |
| `src/web/api-manifest.js`, `types/web.d.ts` | API/conformance metadata and declarations | Manifest explicitly lists `resolveWasmEngine`, `createWasiContext`, `runWasiModule`, and `wasmtimeSupport`, while missing-feature metadata disclaims full WASI Preview 1/2, embedded Wasmtime, and embedded Dawn/wgpu binaries. Declaration signatures must be checked against implementation signatures, not assumed accurate. |

### Confirmed gaps and contract risks

1. **The CrossJS WASI implementation is a narrow subset, not a Preview 1 runtime.** The source documents only args, environment, clocks, random, basic stdin/stdout/stderr, and process exit. File descriptors and path operations are stubs or return `BADF`; there is no filesystem/preopen implementation, full polling, sockets, rights model, or WASI Preview 2/component model. The API manifest correctly records full WASI as intentionally missing.
2. **The current `random_get` fallback is not cryptographically secure.** If `crypto.getRandomValues` is absent, it fills WASM memory with `Math.random()` and returns success. That must not be presented as a secure WASI random source; later contract work should either fail with an appropriate WASI errno or require an explicitly injected secure entropy provider. This is a correctness/security issue, not merely a layer-placement question.
3. **WASI memory/start sequencing needs conformance review.** `runWasiModule` calls `instantiateWasm` before assigning the exported memory to the WASI context. A module with a start section that calls WASI imports during instantiation can therefore access the context before `setMemory` is called. The current post-instantiation `_start`/ `_initialize` invocation does not resolve that case.
4. **Clock semantics are simplified.** `clock_time_get` currently returns wall-clock `Date.now()` nanoseconds without dispatching on the WASI clock ID; `clock_res_get` returns a fixed resolution. Monotonic/realtime semantics and invalid IDs need explicit tests.
5. **The public declaration appears inconsistent with the implementation.** `types/web.d.ts` declares `runWasiModule(module, imports?: WebAssembly.Imports)`, while the implementation accepts an options object (including `args` and `env`) and passes its own WASI imports to the engine. This is a concrete API/declaration reconciliation item for ARCH-MIG-004; do not silently change either surface during this inventory milestone.
6. **Optional Wasmtime binding discovery crosses the external-JS boundary.** The optional native Rust runtime can fit the agreed native dependency exception, but its npm package's JavaScript glue cannot remain an unreviewed external runtime dependency. Internalize permissible wrapper JS or define a narrowly scoped, explicit adapter contract around the native executable/library.
7. **Dawn's native boundary is explicit but packaging is not yet qualified.** The Node adapter imports a local CrossJS binary loader, while browser WebGPU uses the host provider. The binary tree must be reconciled with supported OS/architecture/ABI, source availability, licenses and npm tarball contents. The adapter's prototype patch is provider-specific.
8. **GPU.js is a separate compatibility surface from WebGPU.** The vendored GPU.js wrapper and CPU mock should not be conflated with WebGPU device contracts or CrossJS-owned numerical execution semantics. Its bundled JS is subject to the same internalization and provenance requirements as other vendor-derived code.

### Resulting architecture decisions (provisional)

- WebAssembly engine execution is an `env` capability; the WebAssembly API facade belongs in `compat`.
- The limited WASI import object is a CrossJS-owned compatibility/runtime adapter. Its exact owner may be `compat` or `interoperability` depending on whether the project intends API emulation or guest-module format/runtime interoperability; do not assign it to `foundation`.
- Node's `node:wasi` passthrough remains a `compat` surface over the host `env` provider.
- WebGPU semantics and public API facade belong in `compat`; provider loading, native bindings and platform artifacts belong in `env`. Device/resource/execution contracts shared with CrossJS numerical and tensor systems still need a separately documented `foundation` contract and domain-level integration.
- GPU.js remains an independently wrapped compatibility/integration target. It is not evidence that CrossJS has a complete GPU abstraction.
- No WebAssembly interpreter, Wasmtime runtime, WASI filesystem, or pure-JS WebGPU provider should be inferred from these facades.

This sample also identified implementation correctness and declaration mismatches that must be carried into ARCH-MIG-004. No runtime source, public export, declaration, or binary was changed in this inventory pass.


## Tenth reviewed module sample: WebGL and GPU packaging reconciliation

| Module / artifact | Provisional target owner | Evidence and boundary |
|---|---|---|
| `src/web/webgl.js` | `compat` WebGL facade over `env` context providers | Exposes capability hints, context resolution, create/destroy and probing. Browser paths use host canvas/OffscreenCanvas contexts; Node can dynamically load the optional `gl` package (headless-gl). No software WebGL engine is implemented. |
| Browser canvas / WebGL context | `env` native provider | Supplied host canvas and `getContext("webgl"|"webgl2")` are authoritative. Capability hints are not a successful context probe; `probeWebGL` creates and then attempts to destroy a real context. |
| Node `gl` / headless-gl integration | `env` optional native provider, with unresolved external-JS boundary | `loadHeadlessGL` dynamically imports the separately installed `gl` package and calls its JS factory. The root package does not declare `gl` as an optional peer/dependency. Because CrossJS policy disallows external JS runtime code, the native addon may qualify for the optional native dependency exception, but its JS loader/glue must be internalized or explicitly bounded and reviewed. |
| `src/util/gpu.cjs` | Split `foundation` compute-provider selection contract / `env` provider integration; final ownership unresolved | Exposes capability inspection and compute backend resolution, and wraps bundled GPU.js plus a deterministic CPU mock. The backend-selection contract must be reconciled with the separate ComputeRegistry and provider/capability contracts; do not assume the utility is already the canonical execution registry. |
| `src/util/gpu/vendor.js` | Internalized upstream runtime JS, provenance-sensitive | Bundled GPU.js 2.24.2 implementation, byte-identical to the pinned upstream dist bundle. Full MIT notice and machine-readable upstream pin are retained under `src/util/licenses` and `src/util/gpu/UPSTREAM.json`. The obsolete optional root peer declaration has been removed; the wrapper loads only the local bundle. |
| `binaries/webgpu/index.cjs` and `manifest.json` | `env` native loader and artifact manifest | Manifest pins Dawn node-webgpu 0.6.2 and records five target artifacts (macOS universal, Linux x64/arm64, Windows x64/arm64), each with expected byte size and SHA-256. |
| `binaries/webgpu/dist/*.dawn.node` | `env` native binary artifacts | Materialized by `prepack` from the pinned upstream release and checksum/size verified; not present as ordinary source modules in the current repository tree. The README says packed distributions include the artifacts and runtime never downloads or compiles them. |
| `src/web/webgpu/node.mjs` | `env` Node adapter | Loads the local loader and installs the Dawn-specific GPUDevice unmap patch. No browser path should import this Node-only adapter. |
| `types/web.d.ts`, `src/web/api-manifest.js` | Public declaration and conformance metadata | WebGL symbols are enumerated in the API manifest. Their presence does not imply a WebGL software implementation or guaranteed host context. |

### Additional reconciliation findings

1. **WebGL is native-first, not a polyfill.** Browser WebGL is the host implementation; Node headless GL is an optional native-provider path. CrossJS owns the resolver/facade and lifecycle convenience methods, not shader compilation or the WebGL rendering semantics.
2. **The optional Node `gl` loader is not represented in root dependency metadata.** Its dynamic import is an explicit runtime integration point, but there is no declared optional dependency/peer contract in `package.json`. This is a package reproducibility and external-JS policy decision for ARCH-MIG-003/004.
3. **Dawn artifact support is more specific than the generic capability report.** The checked-in manifest pins five OS/architecture targets with byte sizes and SHA-256 values; its README describes prepack-time materialization and no runtime downloads. Actual prepack reproducibility, binary signatures/provenance, license obligations, and npm tarball contents still require execution against the package artifact.
4. **GPU.js's former optional peer declaration is resolved.** Root `peerDependencies` and `peerDependenciesMeta` no longer advertise `gpu.js`; the wrapper loads the exact internalized bundle, whose upstream tag/commit/blob and full MIT notice are retained. Do not reintroduce an external peer unless a separate ecosystem adapter explicitly requires it.
5. **The GPU backend selector is not yet a stable cross-layer contract.** Its current public API should be compared with ComputeRegistry, operation specs, memory-domain semantics, provider capabilities and failure behavior before any move into foundation or env.

No runtime source, public exports, dependency metadata, declarations or native binaries were changed in this inventory pass.


## Ecosystem scope expansion: RAPIDS.ai Node and pvtsutils

Two additional external targets have been added to `conformance/compatibility-targets.json` and `conformance/interoperability-ecosystems.json`. These are ecosystem/behavioral profiles, not commitments to import their full implementation or make their dependencies mandatory.

### RAPIDS.ai Node (`rapidsai/node`)

**Scope role:** broad ecosystem-level GPU data science, analytics and geospatial interoperability target.

The repository README describes `node-rapids` as Node.js native addons for NVIDIA RAPIDS on Linux and WSL2. Its principal packages are:

- `@rapidsai/rmm`: GPU memory management and resource ownership.
- `@rapidsai/cudf`: GPU DataFrame/columnar operations.
- `@rapidsai/cuml`: GPU machine learning.
- `@rapidsai/cugraph`: GPU graph analytics.
- `@rapidsai/cuspatial`: GPU geospatial operations.
- Supporting `@rapidsai/cuda`, `@rapidsai/glfw`, `@rapidsai/webgl` and deck.gl demos.

**Overlap with CrossJS:** arrays and columnar/table semantics, memory/storage ownership, numerical and ML workflows, graph operations, geometry/geospatial processing, GPU execution, device memory and visualization. This is a valuable end-to-end ecosystem target because it exercises several CrossJS domains together rather than one isolated API.

**Implementation and reuse boundary:**

- The repository is TypeScript/JavaScript at its public binding layer, but its central implementations are C++/CUDA native addons using Node-API. It is not a pure-JavaScript GPU implementation.
- The root repository is a private monorepo; its README says pre-packaged builds are currently distributed through public Docker images because native dependency distribution is complex.
- The root repository declares Apache-2.0. Preserve notices and verify each module/subtree's license and provenance independently before porting.
- Selective reuse of TypeScript/JavaScript binding, API-shaping, orchestration, tests, and examples is plausible after dependency and provenance review. C++/CUDA code is a native-provider/reference candidate, not something to describe as directly portable JS.
- `BINDINGS.md` is an explicit coverage matrix and shows that only a subset of upstream cuDF methods is currently bound. Treat that matrix and a pinned source revision as the target surface; do not infer full cuDF/cuML/cuGraph/cuSpatial parity.
- Keep NVIDIA CUDA/RAPIDS optional and isolated in `env`. CrossJS's own array/table/geometry semantics, device/memory contracts and provider-independent operation meanings remain owned by their respective layers. A RAPIDS adapter must not make CUDA a mandatory runtime or redefine those semantics.

**Version baseline:** repository package metadata reports `node-rapids 26.4.0` and RAPIDS `26.04.00`; pin the exact repository commit, CUDA/driver/toolkit versions, supported GPU architectures and OS matrix before conformance work.

### Peculiar Ventures utilities (`PeculiarVentures/pvtsutils`)

**Scope role:** focused cross-cutting primitive/API compatibility and selective source-reuse target.

The repository has evolved from the `pvtsutils` name to the `@peculiar/utils` package (reviewed package version `4.2.0`). Its current modular API covers:

- Byte-sequence search, comparison, concatenation and slicing.
- Base64, base64url, hex, UTF-8, UTF-16 and binary encodings.
- Signed and unsigned integer byte codecs, including BigInt-safe decoding.
- A converter registry with encode/decode/transcode workflows.
- Generic PEM formatting/parsing helpers.
- A legacy compatibility entrypoint for historical `pvtsutils` consumers.

**Implementation and reuse boundary:**

- The source is TypeScript, the package declares no runtime dependencies, and the repository declares MIT. Selective porting is a realistic candidate, provided the copyright/license notice is retained and tests establish behavioral equivalence.
- The current v4 package is ESM-only and declares Node.js `^20.19.0 || >=22.12.0`; CrossJS should not inherit that packaging or engine floor as a project-wide requirement.
- The current README describes the package as stateless byte/encoding/converter/PEM utilities, explicitly not structured binary readers. Do not expand its target scope into ASN.1, PDF or general binary parsing.
- Candidate ownership is deliberately split: byte/text helpers may belong in `shared`; integer and buffer semantics in `foundation`; converter registry/PEM format adapters in `interoperability`; legacy public API compatibility in `compat`. This is a classification hypothesis, not a decision to transplant the package wholesale.
- Browser support and host assumptions should be tested independently; do not infer browser portability solely from TypeScript or ESM packaging.

**Version baseline:** `@peculiar/utils 4.2.0` on the repository's `master` branch at review time; pin an exact commit and package tarball before building fixtures.

### How these targets should influence CrossJS

1. **RAPIDS is a system-level integration target.** Use it to validate that CrossJS contracts can support serious GPU-backed tabular, numerical, ML, graph and geospatial workflows through optional provider adapters. Its breadth makes it useful for finding gaps between currently separate CrossJS domains.
2. **pvtsutils is a primitive-level behavioral target.** Use it to identify reusable low-level helpers and test edge semantics, while independently deciding which layer owns each primitive.
3. **Source reuse is an implementation option, not the architecture.** CrossJS should preserve observable public behavior where compatibility is intended, but maintain independent internal contracts, dependency direction, error semantics and portability.
4. **No code has been imported or copied as part of this scope update.** Both profiles remain candidates with status `not-inventoried`; source-level reuse, license/provenance checks, differential tests and package/runtime audits are future work.

### Source-baseline refresh — 2027-01-02 (GPU.js provenance artifacts)

The canonical inventory is pinned to source commit `d106b42edf569dcc7730456e7225cc456a924eb9` (root tree `0f994ab2ba74c556d13cfef860a52b7711f0a886`). The tracked source tree contains **1,229 files**: **991 runtime modules** (944 JS/TS and 47 native source/header files) plus **238 supporting artifacts**. The API manifest is classified as build/test metadata rather than a production runtime module; 14 runtime files are explicitly marked as layerless composition roots, and 40 retain multi-layer ownership pending incremental decomposition.
