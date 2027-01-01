# Six-layer ownership and boundary contracts

**Status:** first draft. This document turns the normative six-layer architecture into testable ownership and boundary contracts. It is not a source-relocation approval.

**Machine-readable contract record:** [conformance/layer-ownership-contracts.json](../conformance/layer-ownership-contracts.json)

**Normative basis:** [Core architecture](CORE-ARCHITECTURE.md), [machine-readable core architecture](../conformance/core-architecture.json), [DEC-ARCH-001](DECISION-LOG.md), and the [contract design procedure](CONTRACT-DESIGN-PROCEDURE.md).

## 1. Purpose and authority

The six logical layers are:

1. **env** — environment and execution providers.
2. **compat** — language and platform compatibility.
3. **foundation** — shared technical foundations.
4. **domain** — CrossJS-owned semantic engines.
5. **interoperability** — formats and integration bridges.
6. **ecosystems** — ecosystem-facing compatibility.

The separate **shared** root is layerless. Every layer may depend on it; it may not depend on any layer.

The layer order and dependency policy are normative under DEC-ARCH-001. The detailed ownership descriptions and boundary contracts below are first-draft proposals. Where bottom-up evidence is incomplete or conflicts with the proposed ownership, the item is explicitly left open for reconciliation.

Logical layers do not imply separate npm packages. Preserve current public exports and subpaths while moving implementation incrementally.

## 2. Dependency direction

A layer may depend on the same or a lower layer, never a higher layer:

| Consumer | Allowed layer dependencies |
|---|---|
| env | none |
| compat | env |
| foundation | env, compat |
| domain | env, compat, foundation |
| interoperability | env, compat, foundation, domain |
| ecosystems | env, compat, foundation, domain, interoperability |
| shared | none |

Same-layer dependencies require explicit ownership and an acyclic graph. Same-layer and cross-layer dependency cycles are prohibited. Any layer may depend on shared, but shared may not import a layer.

This is a logical dependency rule, not a requirement that every consumer import every lower layer. Prefer the narrowest direct contract necessary.

## 3. Layer contracts

### 3.1 env — environment and execution providers

**Owns**

- Runtime, OS, architecture, ABI and hardware capability detection.
- CPU/GPU and hardware-specific implementations.
- Native binaries, bindings and platform-specific artifacts.
- Provider discovery, loading, dispatch, lifecycle and resource acquisition.

**Does not own**

- Canonical domain operation semantics.
- Public ecosystem API behavior.
- General language/standard-library compatibility.
- Format encoding and serialization rules.

**Required behavior**

- A provider reports its identity, version, runtime/platform support, capabilities, dtype/shape/precision limits, storage locations, execution targets, lifecycle, provenance, licence and security status.
- Capability checks happen before dispatch.
- Provider absence or incompatibility is explicit.
- A selected provider's failure is propagated; do not silently retry another provider.
- Provider selection considers workload, shape, dtype, precision, data residency, transfer/dispatch/startup cost, hardware, runtime, OS, memory pressure and measured performance.
- Performance accelerators require a complete pure-JavaScript fallback. A capability impossible in JavaScript may be an optional provider with explicit absence.

**Examples:** Linux/Windows/macOS/Android host providers, CPU-SIMD, CUDA, WebGPU and native platform providers.

### 3.2 compat — language and platform compatibility

**Owns**

- Native language components from any programming language.
- Language builtins and standard-library compatibility.
- Runtime and platform APIs and conventions.
- Observable language/runtime behavior, coercions, errors and version-specific quirks.

**Does not own**

- CrossJS numerical, table, geometry or ML domain semantics.
- Public compatibility facades for third-party ecosystem libraries.
- Ownership of hardware-specific binaries.
- Format translation semantics.

**Required behavior**

- Compatibility targets are specified by public observable behavior, not private implementation details.
- Target versions, supported symbols, coercions, errors and host requirements are explicit.
- Native code or binaries used by a compatibility component are supplied through env contracts.
- JavaScript production dependencies are internalized; vendor staging is not imported at runtime.

**Examples:** ECMAScript, Node, Web APIs, Python, PHP, Clojure, C++ and Rust language/runtime compatibility surfaces.

### 3.3 foundation — shared technical foundations

**Owns**

- Canonical types and errors.
- Dtype metadata and value semantics.
- Memory, storage, ownership, aliasing and lifecycle abstractions.
- Collections and reusable low-level value/storage descriptors.
- Capability descriptors and generic registry contracts.

**Does not own**

- GIS, ML or tabular domain algorithms.
- Ecosystem-specific API policy.
- Hardware provider implementations.
- Format-specific serialization policy.

**Required behavior**

- Logical dtype is distinct from physical storage.
- Null, missing and valid NaN remain distinct unless a named lossy projection is explicitly selected.
- BigInt range, overflow, conversion and promotion behavior are explicit.
- Storage location is separate from execution target:
  - storage location: host, shared, device;
  - execution target: CPU, WebGPU, CUDA or named provider.
- Copy, borrow, transfer, materialization, readonly and lifetime behavior are explicit.
- Collections document equality, ordering and duplicate-label semantics.

**Examples:** DType, NumericStorage, generic nullable/missing mask and buffer primitives (if split out), generic collections, errors, lifecycle and capability descriptors.

### 3.4 domain — CrossJS-owned semantic engines

**Owns**

- Canonical domain models and operation semantics.
- Numerical and array operations.
- Table/Series and tensor semantics.
- Geometry, CRS, geodesy and spatial algorithms.
- Visualization and other CrossJS-owned domain engines.

**Does not own**

- OS/hardware provider implementation details.
- Wire-format encoding rules.
- Private implementation details of upstream libraries.
- Implicit data-loss, transfer or fallback policy.

**Required behavior**

- Operation meaning is provider-independent.
- Every operation defines inputs, outputs, dtype and shape rules, precision, units/CRS, null/missing/NaN behavior, ordering, mutability, side effects, errors, determinism and capability requirements.
- Provider results are validated against operation contracts.
- No silent cast, materialization, transfer, readback or provider retry.
- Planar and geodesic metrics are named separately; CRS is never inferred silently.
- Eager and lazy execution models are not conflated.

**Examples:** NDArray operations, Column/ValueColumn, Table/Series, Tensor, CRS/coordinate operations, geometry, spatial indexes and visualization semantics.

### 3.5 interoperability — formats and integration bridges

**Owns**

- Format adapters, parsers, serializers and protocol bridges.
- External runtime and service bridges.
- Translation to and from canonical CrossJS contracts.
- Versioned schema and protocol compatibility.

**Does not own**

- Canonical domain semantics.
- Hardware provider dispatch.
- Ecosystem API policy beyond format/bridge behavior.

**Required behavior**

- Each adapter identifies source/target contract, format and schema version, supported/unsupported features, encoding, errors and provenance.
- Lossy conversions are explicit and named.
- Never silently collapse null/missing, truncate BigInt, infer CRS or lose row labels.
- Parsers do not redefine canonical domain semantics.
- Generated type declarations do not imply runtime conformance.

**Examples:** Arrow, ONNX, GeoJSON, WKB/WKT, Parquet, CSV, glTF/GLB and external service protocols.

### 3.6 ecosystems — ecosystem-facing compatibility

**Owns**

- Selected upstream public APIs and observable developer workflows.
- Versioned compatibility profiles.
- Explicit ecosystem-specific facades and adapters.

**Does not own**

- Private upstream implementation copying.
- Hardware provider internals.
- Canonical lower-layer storage or domain semantics.
- Untracked semantic differences.

**Required behavior**

- Compatibility is versioned and evidence-backed.
- The target is public observable behavior and developer experience, not private architecture.
- Distinct ecosystems remain distinct even when they share lower-layer engines.
- No broad parity claim without operation-level conformance evidence.
- Known differences, unsupported operations and version boundaries are published.

**Examples:** NumPy, pandas, bounded SciPy submodules, PyTorch, TensorFlow/Keras, JAX, Transformers.js, CesiumJS, LuciadRIA, LuciadFusion, LuciadLightspeed, ArcGIS, OpenLayers, MapLibre, deck.gl, Polars, DuckDB, GeoPandas, Shapely, Rasterio and xarray.

### 3.7 shared — layerless independent root

**Owns**

- Small public general-purpose utilities.
- Private generic helpers used by multiple layers.

**Does not own**

- Layer imports or runtime-specific assumptions.
- Domain or ecosystem types.
- Provider selection.
- Anything that belongs in a layer but is placed here to bypass dependency rules.

**Required behavior**

- No imports from any layer.
- No runtime-specific assumptions.
- Small, stable, independently testable surface.

**Examples:** generic currying/composition, assertions, iteration and primitive helpers.

## 4. Cross-layer boundary contracts

The machine-readable record defines twelve first-draft boundary contracts. The most important seams are:

| Boundary | Contract owner | What crosses the boundary |
|---|---|---|
| env → compat and higher consumers | env | Provider identity, capability, platform/ABI, lifecycle and explicit acquisition/errors |
| compat → foundation and higher consumers | compat | Versioned language/runtime behavior, values, coercions and errors |
| foundation → domain | foundation | Dtypes, storage, shape/layout, collections, ownership and capability descriptors |
| foundation capability → domain and higher consumers | foundation | Normalized operation capability requirements mapped from env provider descriptors; env must not import foundation |
| foundation lifecycle → domain and higher consumers | foundation | Ownership, borrowing, release, transfer and shared-resource lifecycle semantics |
| domain → interoperability | domain | Canonical values/operations plus explicit conversion preconditions |
| interoperability → ecosystems | interoperability | Versioned format/schema adapters and loss policies |
| domain/interoperability → ecosystems | ecosystems | Public API/workflow facade behavior mapped to lower-layer contracts |
| all layers → shared | shared | Small pure utilities with no layer-specific types |

### 4.1 Storage versus execution

This is a mandatory cross-layer distinction:

- Foundation describes **where data lives** and its ownership/lifetime: host, shared or device.
- Env describes **where an operation executes**: CPU, WebGPU, CUDA or a named provider.
- Domain describes what the operation means, independently of provider.
- Ecosystem facades preserve the target library's public behavior while using these lower-level contracts.

The current ComputeRegistry uses a capability field named memoryDomains with values such as cpu/webgpu. The ML-001 audit identifies this as an unresolved vocabulary/ownership issue: these values currently behave like execution targets, not storage locations.

### 4.2 Domain semantics versus format translation

A WKT parser belongs to interoperability; CRS identity, datum, projection and coordinate-operation semantics belong to domain. Arrow/CSV/glTF adapters translate representations; they do not silently redefine Table, Tensor, geometry or CRS semantics.

### 4.3 Language compatibility versus ecosystem compatibility

Compat reproduces language/runtime/platform behavior (Node, Web, ECMAScript, Python language components, etc.). Ecosystems reproduces selected library/framework APIs and workflows (NumPy, pandas, PyTorch, CesiumJS, Luciad, etc.). A language runtime is not an ecosystem facade, and an ecosystem facade is not a new domain engine.

## 5. Global invariants

1. No external JavaScript production dependencies. JavaScript code is internalized before production runtime use.
2. vendor/ is development-only staging and is forbidden from production imports, runtime dependency graphs, bundles and published artifacts.
3. Non-JavaScript dependencies are optional and allowed only for capabilities impossible in JavaScript or for significant measured acceleration with a complete JavaScript fallback.
4. Native binaries and hardware/OS/runtime-specific providers belong in env; native language/library compatibility surfaces belong in compat.
5. Storage location and execution target are separate contracts.
6. No silent casts, materialization, transfers, readbacks, lossy conversions, CRS inference or fallback after selected provider failure.
7. Public exports/subpaths remain stable during logical layer migration unless a breaking change is explicitly approved.
8. Security, licensing, provenance and platform support are recorded for every native/provider dependency.
9. First-draft-complete and production-ready are separate states; production-ready requires evidence, independent review and explicit human agreement.

## 6. Bottom-up evidence and current risks

The following first-draft audits now provide concrete evidence for the top-down contracts:

- **GIS-001:** geodesy/projection semantics are domain candidates; WKT and glTF parsing are interoperability candidates; spatial indexes are 2D planar algorithms; the Cesium helper surface is not full CesiumJS.
- **DF-001:** Column/ValueColumn and label-axis primitives are foundation candidates; Table/Series alignment and joins are domain semantics; Arrow/CSV/JSON are interoperability projections.
- **SCI-001:** dtype/storage/shape/stride primitives are foundation candidates; NDArray operations are domain semantics; hardware execution providers are not integrated in that surface.
- **ML-001:** Tensor is CPU-only; ComputeRegistry is standalone; the memoryDomains vocabulary needs reconciliation; provider result validation is missing.

The latest report-only architecture artifact (workflow run 53177710322, artifact 18416654007) inventories 904 runtime/native files: 494 provisionally classified and 406 unclassified, with 629 dependency edges involving unclassified modules. It reports seven vendor-only cycles, 101 unresolved loader sites and one manually confirmed computed Undici-to-vendor boundary. The report is non-enforcing; its zero upward/shared violations apply only to the classified graph and are not a full compliance claim. Two optional peer candidates (gpu.js and indexeddb) remain review-required rather than confirmed runtime imports.

The package-content audit exposes a concrete policy gap: the non-publishing npm pack dry-run included 328 files under vendor/ and 83 files under src/util/io/gltf/upstream/ in a 1,602-file package set. This is package inclusion evidence, not proof that every file is loaded at runtime. However, the normative policy forbids vendor staging in published artifacts. The public glTF declarations currently reference types inside the upstream subtree, so that subtree cannot simply be excluded before its type surface is relocated or preserved.

A separate manually reviewed loader observation identifies a computed import from src/web/http-adapters.js into vendor/node_modules/undici/index.js. This is a runtime-boundary candidate, not merely a package-size concern. It must be removed or internalized and tested before production qualification.

## 7. Middle-layer reconciliation questions

These are deliberately open. The proposed resolutions below are starting hypotheses, not decisions.

| ID | Open question | Candidate resolution |
|---|---|---|
| MID-001 | Is TableIndex foundation or domain? | Keep generic ordered-label/equality/serialization primitives in foundation; keep alignment and relational semantics in domain. |
| MID-002 | Where does ComputeRegistry live, and how should memoryDomains be split? | Foundation owns capability/result types; env owns provider discovery/selection/lifecycle; domain owns operation semantics. Use executionTargets separately from storage memoryLocation. |
| MID-003 | Where does Tensor live relative to NDArray and ecosystems? | Foundation owns storage/view primitives; domain owns tensor semantics; ecosystem adapters own PyTorch/Transformers.js/TensorFlow public facade behavior. |
| MID-004 | How should glTF/3D Tiles schemas and Cesium helper behavior split? | Interoperability owns glTF/GLB schemas and format translation; ecosystems owns the explicit Cesium-compatible facade; env owns future renderer/GPU providers. |
| MID-005 | Where do CRS descriptors and WKT parsing belong? | Domain owns CRS and coordinate-operation semantics; interoperability owns WKT syntax/format conversion; foundation owns only generic coordinate/unit primitives where reuse is demonstrated. |
| MID-006 | How should mixed src/util/array.cjs responsibilities split? | Shared owns pure generic helpers; compat owns ECMAScript Array proposal algorithms; domain owns numerical/statistical/XY helpers; preserve util/array as a public facade. |
| MID-007 | Should Column be foundation or domain, given that it composes NDArray and implements nullable/missing-aware behavior? | Foundation owns NumericStorage/dtype and low-level masks/buffers; domain owns Column/ValueColumn semantic objects. |

### 7.1 Alternatives and trade-offs

These are deliberately competing designs. The provisional recommendation is option C in each case; none is a human-approved final decision.

**MID-001 — TableIndex**

- **A: all in foundation.** Reusable across domains, but risks placing table-specific alignment semantics in a lower layer.
- **B: all in domain.** Keeps pandas-like behavior near Table/Series, but may duplicate generic ordered-label primitives.
- **C: split.** Foundation owns generic ordered-label/equality/serialization primitives; domain owns TableIndex alignment, duplicate joins and loc semantics. This is the current recommendation because it preserves reuse without leaking table semantics downward.

**MID-002 — ComputeRegistry**

- **A: all in env.** Provider selection and lifecycle are colocated, but generic operation contracts become host-specific.
- **B: all in foundation.** Reusable registry semantics are centralized, but host/provider selection details leak into a host-neutral layer.
- **C: split.** Foundation owns capability/result contract types; env owns provider discovery, selection and lifecycle; domain owns operation semantics. Rename or supplement memoryDomains with executionTargets while storage memoryLocation remains separate.

**MID-003 — Tensor**

- **A: all in foundation.** Reusable tensor types are available everywhere, but foundation risks absorbing ML semantics.
- **B: all in ecosystems.** Framework facades stay close to PyTorch/Transformers.js, but cross-framework tensor semantics fragment.
- **C: split.** Foundation owns storage/view primitives; domain owns CrossJS Tensor semantics; ecosystem adapters own PyTorch/Transformers.js/TensorFlow public behavior. This is the current recommendation.

**MID-004 — glTF and 3D Tiles**

- **A: all in interoperability.** Format ownership is centralized, but Cesium API behavior and renderer lifecycle become awkward.
- **B: all in ecosystems.** Cesium compatibility is visible, but non-Cesium consumers would duplicate format adapters.
- **C: split.** Interoperability owns glTF/GLB schemas and parsing; ecosystems owns the explicit Cesium-compatible helper facade; env owns future renderer/GPU providers. This also makes upstream type staging and package inclusion a separate migration concern.

**MID-005 — CRS and WKT**

- **A: all in foundation.** A shared CRS type is available everywhere, but datum/projection semantics and WKT grammar are not generic foundations.
- **B: all in domain.** Geospatial meaning stays together, but format syntax/versioning becomes coupled to the domain model.
- **C: split.** Foundation owns generic coordinate/unit primitives; domain owns CRS and coordinate-operation semantics; interoperability owns WKT syntax and translation. This is the current recommendation.

**MID-006 — Mixed array utility module**

- **A: keep the entire module in shared.** This is simple and preserves reuse, but it puts statistical and XY domain semantics into the layerless root.
- **B: keep the entire module in domain.** This keeps numerical helpers together, but ECMAScript compatibility installers would depend upward on domain and generic array helpers would not be layerless.
- **C: split shared, compat and domain implementations behind the existing public util/array subpath.** This matches the actual responsibilities and keeps the public entrypoint stable, but requires careful export/declaration preservation and a temporary facade. This is the current recommendation.

**MID-007 — Column and ValueColumn ownership**

- **A: complete Column in foundation.** This centralizes nullable storage and reuse, but the current Column imports NDArray, which is proposed as domain-owned; keeping that import would violate dependency direction.
- **B: complete Column in domain.** This matches current imports and keeps table behavior near Table/Series, but reusable mask/buffer primitives may be duplicated.
- **C: split low-level storage/mask primitives into foundation and keep Column/ValueColumn semantic objects in domain.** This preserves reusable storage contracts without making foundation depend on NDArray. It is the current recommendation, with the public Column API preserved through a narrow structural contract.

## 8. Required contract record

Every concrete contract should record:

- Stable contract ID, version, status and owning layer.
- Consumer layers and dependency direction.
- Public symbols and observable behavior.
- Inputs, outputs, dtype/shape/unit/CRS and ordering rules.
- Null/missing/NaN, precision, overflow and error behavior.
- Mutability, ownership, aliasing, lifecycle and side effects.
- Capability requirements, provider selection and fallback policy.
- Interchange versions, schema and loss policy where applicable.
- Security, licensing, provenance and supported platforms.
- Source evidence, differential fixtures, tests and benchmarks.
- Migration/public-export impact and residual risks.

## 9. Maturity and migration gates

Use these separate states:

1. **Proposed:** candidate only.
2. **First draft:** initial contract and implementation/evidence draft exists; human review is appropriate.
3. **Implemented:** implementation exists but conformance is incomplete.
4. **Conformance-tested:** declared behavior is covered by targeted conformance and interoperability tests.
5. **Production-ready:** security, licensing, performance, platform coverage, independent review and explicit human agreement are complete.

No source relocation begins until:

- Every module has an agreed owner layer and contract.
- The dependency graph and package/runtime reachability are classified with known false positives understood.
- Public exports, declarations, tests and package inclusion consequences are mapped.
- MID-001 through MID-007 are resolved or explicitly deferred with non-overlapping interfaces.
- A reversible file-by-file migration plan and gradual CI ratchet are approved.

This contract draft is ready for human–AI dialogue. It does not authorize wholesale source movement, a new package split, a breaking API change, merge or release.
