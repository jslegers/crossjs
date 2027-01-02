# CrossJS foundational architecture: unified multi-domain platform

**Status:** Detailed architectural proposal for normative integration; preserve the existing six-layer core invariants. This document is not evidence that proposed contracts or components are implemented. Any change to core invariants, dependency policy or public guarantees remains subject to maintainer approval and the architecture evolution protocol.
**Audience:** Maintainer, contributors, domain architects, implementation teams, reviewers and AI coding/research agents.
**Scope:** Foundational architecture for all CrossJS domains, including scientific computing, RAPIDS/cuDF-inspired compatibility, geospatial/EARTH, visualization, physics and future domains.

## 1. Executive architecture statement

CrossJS is a **multi-domain, contract-first, portable computing platform**. It owns canonical domain semantics and provides a common technical foundation, execution-provider model, interoperability system and evidence-based ecosystem compatibility framework.

CrossJS is not a collection of ports whose internal architecture is dictated by upstream libraries. External libraries, frameworks, languages, standards, formats and services are compatibility targets or interoperability partners. Their observable public behavior may be reproduced where explicitly scoped and verified; their private implementation details do not define CrossJS internals.

The platform has one logical architecture:

- L0 `env`: host, operating-system, hardware and execution providers.
- L1 `compat`: language and platform-native compatibility.
- L2 `foundation`: domain-neutral technical primitives and resource contracts.
- L3 `domain`: CrossJS-owned semantic models and engines.
- L4 `interoperability`: explicit translation to/from external formats, protocols, runtimes and services.
- L5 `ecosystems`: versioned public API and workflow compatibility facades.
- `shared`: a deliberately narrow, layerless dependency root that imports from no layer.

RAPIDS/cuDF-inspired scientific/data capabilities and EARTH geospatial capabilities are **peer domain families** within L3. They share foundation contracts and common governance. Neither is subordinate to the other. Neither is permitted to absorb the other's semantics merely to simplify integration.

The unifying design principle is:

> Share infrastructure and contract governance; keep domain meaning explicit; isolate providers and external systems behind stable boundaries.

This is the target architecture. It does not imply that every listed domain, contract, provider or compatibility target is implemented, stable, performant or conformant today.

## 2. Architectural objectives and non-goals

### 2.1 Objectives

The architecture must:

1. Preserve existing public exports, runtime conditions and observable behavior during migration unless an approved compatibility change explicitly says otherwise.
2. Provide a complete portable JavaScript correctness path for features that are required to work without optional non-JavaScript providers.
3. Allow WebAssembly, WebGPU, CUDA and native implementations where they meet the dependency and provider policy.
4. Give each semantic contract one authoritative owner.
5. Separate logical types and domain meaning from physical storage and execution location.
6. Make ownership, aliasing, mutation, lifetime, copying, transfer, synchronization, cancellation, errors and resource limits explicit.
7. Support independent use of domains and composition across domains without circular dependencies.
8. Make external compatibility claims precise, versioned, platform-scoped and evidence-backed.
9. Keep data-format and service interoperability independent from ecosystem facade semantics.
10. Support deterministic, testable architecture governance and AI-assisted engineering without lowering review, security or evidence standards.

### 2.2 Non-goals

This architecture does not require:

- Six separate npm packages or six physically separate source roots immediately.
- One universal data model, tensor, geometry, resource or execution abstraction for every domain.
- Arrow, ONNX, GeoJSON, OGC or any external standard to become the canonical internal model.
- CUDA, NVIDIA hardware, WebGPU, WebAssembly or native binaries to be installed for the base CrossJS experience.
- Every API from RAPIDS, cuDF, CesiumJS, Luciad, NumPy, pandas, PyTorch or any other ecosystem to be reproduced.
- One monolithic engine for scientific computing, GIS, physics, rendering or simulation.
- Automatic zero-copy behavior where memory ownership, representation or execution domains do not permit it.
- Automatic fallback that changes semantics, precision, errors or side effects.
- Physical source relocation before bottom-up ownership and dependency evidence supports it.

## 3. Logical layer architecture

### 3.1 L0 — env: environment and execution providers

**Responsibility:** expose concrete host and execution capabilities and provide the platform-specific mechanisms that implement lower-level provider interfaces.

Owns:
- Runtime, OS, architecture and host capability detection.
- CPU scalar and SIMD implementations.
- WebAssembly runtime/module loading and ABI integration.
- WebGPU adapter, device, queue, buffer and command execution mechanics.
- CUDA and other native device providers.
- Native binaries, bindings, dynamic loading and platform-specific integration.
- Provider discovery, registration, availability, dispatch and provider lifecycle.
- Host-specific filesystem, networking, workers, clocks and scheduling primitives where those are concrete environment capabilities.

Must not own:
- Array, table, tensor, geometry, CRS, terrain, physical or simulation semantics.
- Ecosystem compatibility rules.
- Generic format semantics.
- A claim that a host API's presence means a CrossJS provider is installed or functional.

An environment capability and an implemented provider are different facts. For example, browser exposure of WebGPU does not prove that CrossJS has a qualified WebGPU provider for a particular operation. Capability discovery must distinguish runtime support, provider installation, provider registration, current availability and operation-specific support.

### 3.2 L1 — compat: language and platform compatibility

**Responsibility:** reproduce selected language-native and platform-native APIs or conventions.

Examples include ECMAScript, Node.js, Web APIs and selected built-in or standard-library conventions from other languages.

Language compatibility is distinct from library compatibility. Python builtins compatibility is not NumPy compatibility; ECMAScript compatibility is not compatibility with a JavaScript data library.

Compat components may use lower layers and env capabilities but must not import domain engines, interoperability adapters or ecosystem facades. They must not become an alternative home for domain logic merely because an upstream implementation was written in that language.

### 3.3 L2 — foundation: shared technical foundations

**Responsibility:** provide stable, domain-neutral primitives used by multiple domain families.

The foundation is expected to include contract families for:

- Primitive and composite type metadata.
- Dtype descriptors and logical/physical type distinction.
- Numeric primitives, precision metadata and common validation.
- Unit and dimension primitives only to the extent they are domain-neutral.
- Buffers, storage, views and allocation descriptors.
- Ownership, borrowing/aliasing, mutability and lifetime.
- Resource allocation, pools, quotas and accounting.
- Collections and generic indexing primitives.
- Errors, diagnostics and structured failure metadata.
- Cancellation, asynchronous lifecycle and completion.
- Provider capability descriptors and generic dispatch support.
- Concurrency and synchronization primitives where they are genuinely reusable.
- Generic streaming and resource handles.

Foundation is not a dumping ground for every reusable-looking domain type. It owns a concept only when the concept has stable meaning across multiple domains and can be defined without importing domain semantics.

**Logical type is not physical storage.** A logical dtype describes values and operations; a storage descriptor describes representation, layout, residency and ownership. An execution target describes where an operation runs. These are separate axes and must not be collapsed into a single “backend type”.

**Storage location is not execution target.** Host/shared/device/external describe where data resides. CPU/WASM/WebGPU/CUDA/provider describe where work executes. A host-resident buffer may be processed by a CPU or transferred to a device provider. A device-resident buffer may be inaccessible to a provider despite both being “GPU” related.

### 3.4 L3 — domain: CrossJS-owned semantic engines

**Responsibility:** define canonical domain meaning, data models, operations, invariants and domain algorithms.

The initial domain families include:

- Scientific and numerical computing.
- Arrays, columns, tables, tensors and data structures.
- Machine learning and inference.
- Image and multidimensional data processing.
- Geometry, topology and geodesy.
- Spatial indexing, spatial analysis and geospatial data.
- Scene, terrain, visualization and rendering descriptions.
- Physics and simulation.
- Other future domains admitted through the architecture evolution process.

Domain families are peers. They may compose through documented same-layer contracts, but same-layer dependencies must be explicit, acyclic and justified. A domain must not become a prerequisite of another merely because a pilot workflow uses both.

A domain contract defines what an operation means. A provider implements that contract. An ecosystem facade exposes a target's public surface. These are different roles.

### 3.5 L4 — interoperability: formats, protocols and bridges

**Responsibility:** translate between CrossJS-owned contracts and external data formats, protocols, runtimes, services and SDK boundaries.

Examples include Arrow, GeoArrow, Parquet, ONNX, GeoJSON, WKB/WKT, OGC 3D Tiles, raster formats, point-cloud formats, service protocols and explicit external-runtime bridges.

An adapter must:
- Identify source and destination contract/format versions.
- State supported representations and unsupported cases.
- Preserve semantics where possible.
- Report loss, approximation, coercion or rejection explicitly.
- Define ownership, copies, buffer lifetime and transfer behavior.
- Define streaming, paging, cancellation and error behavior.
- Avoid silently assigning missing CRS, units, dtype, axis order or other semantic metadata.
- Avoid making a format's limitations the canonical limitations of the CrossJS domain.

An interchange format is not automatically an internal storage engine or domain authority.

### 3.6 L5 — ecosystems: ecosystem-facing compatibility

**Responsibility:** expose selected public APIs, behavior and workflows from external libraries and frameworks.

Examples include scoped cuDF, NumPy, pandas, PyTorch, Transformers.js, CesiumJS, Luciad and other approved targets.

Every compatibility surface must be bounded by exact ecosystem, version, platform/runtime, API scope and evidence. A profile must distinguish:
- Required matching behavior.
- Documented intentional differences.
- CrossJS extensions.
- Unsupported behavior.
- Unverified behavior.

A package name or a broad project-level claim never proves parity. Compatibility facades map onto CrossJS-owned domain contracts; they do not own those contracts.

### 3.7 Layerless shared root

`shared` is a narrow independent root that may be imported by any layer and imports from no layer. It contains only generic utilities and helpers without host, provider, language, domain or ecosystem semantics. It is not a mechanism for bypassing dependency rules.

## 4. Domain architecture: peer domains, not product silos

### 4.1 Scientific computing and RAPIDS/cuDF-inspired capabilities

Scientific computing is a CrossJS domain family, not a RAPIDS implementation layer.

Its semantic areas may include:
- Dense and sparse arrays.
- Columns, Series and tables.
- Tensors and tensor operations.
- Numeric and statistical operations.
- Linear algebra, FFT and numerical transforms.
- ML preprocessing and inference.
- Image and multidimensional array operations.
- Batch, streaming and chunked processing.
- Domain-specific scientific algorithms.

RAPIDS/cuDF research informs selected compatibility targets, provider and memory patterns, conformance methodology and engineering practices. It does not make RAPIDS or CUDA the architectural authority.

RMM is a useful reference for resource allocation, pools, ownership, alignment, lifetimes and stream ordering. CrossJS should adopt provider-neutral resource concepts where they are justified. CUDA streams, CUDA handles and CUDA memory guarantees remain provider-specific.

nvForest can inform a bounded tree-inference study. cuCIM can inform image-processing and image-I/O studies. Dask-CUDA can inform orchestration and worker/device affinity. None of these references implies wholesale porting or parity.

### 4.2 EARTH/geospatial capabilities

Geospatial computing is a CrossJS domain family with independent semantic ownership.

Its semantic areas may include:
- CRS, datums, ellipsoids, coordinate axes and units.
- Coordinate values and coordinate transformations.
- Projections and geodetic/geocentric conversion.
- Geometry models, topology, validity and measurements.
- Spatial bounds, predicates, indexes and queries.
- Curves, discretization, tessellation and mesh generation.
- Features, feature collections and spatial data models.
- Scene, camera, view, layer and visualization semantics.
- Terrain, elevation, tiles, implicit tiling and scene-tile models.
- Point clouds, raster and multidimensional spatial data.

EARTH's existing contract family is a design baseline whose detailed semantics should be retained and reconciled with this architecture. Its current declaration status must not be mistaken for runtime implementation or upstream conformance.

The existing EARTH component names may remain useful as domain modules. Their canonical layer ownership must nevertheless follow the six-layer model:
- CRS/geodesy, geometry, spatial, discretization, tessellation, scene, terrain and backend-neutral render semantics belong in domain.
- Neutral formats, protocols, resource translation and service adapters belong in interoperability.
- Vendor-facing CesiumJS/Luciad or other API facades belong in ecosystems.
- Host, graphics, native, device and execution providers belong in env.
- Generic storage, ownership, lifecycle and errors belong in foundation.

EARTH's `runtime` concept must not create a second provider architecture. Its provider mechanics should use the common env contracts. Its `io` concept must be decomposed by generic resource, format/protocol translation, host I/O and domain-source semantics. Backend-neutral rendering descriptions must be distinguished from actual rendering providers.

### 4.3 Other domains

Physics is an independent domain. It owns physical quantities, dimensions, frames, simulation time, state, forces, fields, integration, constraints, contacts and solver semantics. It must not be reduced to GIS, geometry, animation or rendering.

Visualization is a domain with renderer-neutral scene and presentation semantics; concrete renderer and device execution remains in env. Machine learning is a domain of model and operation semantics; external model formats and framework facades are interoperability/ecosystem concerns.

Future domains must be admitted by demonstrating a coherent semantic boundary, foundation reuse, dependency legality, implementation strategy and testable contracts.

## 5. Foundation contract families

### 5.1 Types and dtypes

A dtype contract must distinguish:
- Logical value type.
- Physical representation.
- Bit width and alignment where applicable.
- Signedness and numeric range.
- Precision and rounding behavior.
- Nullability and missing-value representation.
- NaN and infinity behavior.
- Endianness where representation crosses boundaries.
- Supported operations and promotion/casting rules.
- Provider support and limitations.

Dtype registration does not imply that every storage provider, operation or ecosystem supports that dtype. Logical BigInt, Date, categorical, geometry, decimal, nested and extension types require explicit semantics and support matrices.

Promotion must be specified per operation family where universal promotion would be misleading. Overflow, truncation, saturation, precision loss and invalid casts must be explicit. A domain may define a specialized logical type while reusing foundation representation primitives.

### 5.2 Units and dimensions

Foundation may supply generic dimension/unit descriptors, conversion arithmetic and validation. Domain owns the meaning and admissibility of units in its models.

Examples:
- Earth owns coordinate-axis interpretation, angular/linear coordinate units, vertical reference and CRS rules.
- Physics owns physical dimensions, quantities and unit-aware equations.
- Numerical arrays own numeric representation and arithmetic but do not assume that a bare number is a physical quantity or coordinate.

A value without declared or contractually inherited units must not be silently assigned a domain-specific unit.

### 5.3 Storage and memory resources

The storage contract must cover:
- Storage identity and provider identity.
- Location/residency: host, shared, device, external or another explicitly defined class.
- Byte length, logical length, capacity and alignment.
- Element type, layout, strides and offsets where relevant.
- Ownership, borrowing, aliasing and mutability.
- Allocation and release.
- Views, slices and subranges.
- Copy, clone, transfer and materialization.
- Mapping/unmapping and host visibility.
- Synchronization and completion.
- Resource limits, quotas and allocation failure.
- Detachment, invalidation and use-after-release behavior.

Zero-copy is a property of a specific path under specific conditions, not a universal promise. An adapter must state whether it preserves a view, shares ownership, copies, transfers or materializes.

A resource must have one clear release authority. Shared or borrowed access must not imply shared release ownership. A resource's lifetime must outlive every operation and view that depends on it, or invalidation must be observable and defined.

### 5.4 Lifecycle, cancellation and concurrency

Asynchronous operations must specify:
- When work starts and when it is considered complete.
- Whether submission is synchronous or asynchronous.
- Cancellation request and cancellation completion semantics.
- Whether partial outputs are possible.
- Whether cancellation releases temporary resources.
- Whether cancellation is cooperative or provider-dependent.
- Whether concurrent operations may share buffers.
- Read/write hazards and synchronization requirements.
- Ordering guarantees and visibility boundaries.
- Whether operations are reentrant and thread/worker safe.

A cancelled operation must not leave ownership ambiguous. A provider must not report successful completion before its promised writes are visible according to the contract.

### 5.5 Errors and diagnostics

Foundation should provide structured error primitives, not flatten every domain failure into a generic string.

Errors should distinguish invalid arguments, unsupported operation, unavailable provider, resource exhaustion, cancellation, malformed input, conversion loss, numerical failure, I/O failure, device loss and internal provider failure where applicable.

Domain layers own domain-specific validation and error meaning. Interoperability layers preserve or map external errors transparently. Ecosystem facades may translate error classes to target-compatible forms while retaining diagnosable cause information.

### 5.6 Capability descriptors

A capability descriptor should identify:
- Provider and provider version.
- Runtime/OS/architecture/device constraints.
- Operation and dtype/shape/layout support.
- Precision and determinism properties.
- Memory locations and transfer paths.
- Resource limits.
- Unsupported features and known restrictions.
- Required extensions or optional components.
- Evidence and qualification state.

Capability availability must be evaluated for the requested operation and inputs, not inferred from a broad provider label.

## 6. Provider and execution architecture

### 6.1 Semantic contract versus provider implementation

Every accelerated or alternative implementation must implement a domain-owned operation contract. Providers do not redefine semantics.

The required portable JavaScript implementation is the correctness baseline for features promised to work without optional providers. Additional providers may include WASM, WebGPU, CUDA or native platform implementations.

The provider interface is not the public domain API by default. It is an implementation boundary owned by env and foundation as appropriate. Domain dispatch may request execution capabilities through documented contracts, but domain semantics remain in domain.

### 6.2 Provider resolution

Provider selection should be a transparent, testable process:

1. Validate the domain operation and inputs.
2. Determine required semantic and representation capabilities.
3. Discover providers and their current state.
4. Filter providers that cannot satisfy the contract.
5. Estimate cost where reliable data exists.
6. Select a provider according to explicit policy.
7. Perform only declared transfers, conversions and synchronizations.
8. Execute and validate completion/error state.
9. Return output with explicit ownership and provenance.
10. Release temporary resources deterministically.

Selection may consider workload size, shape, dtype, layout, precision, data residency, transfer cost, dispatch cost, startup, hardware, runtime, memory pressure, concurrency, synchronization and measured performance.

Do not assume GPU is faster. Small or branch-heavy workloads may be faster on CPU. Include setup, compilation, upload, readback and synchronization in benchmark comparisons.

### 6.3 Fallback

Fallback is a semantic contract, not an invisible convenience.

- A provider may be selected only if it can meet the operation's promised semantics.
- Unsupported operations must fail clearly or use an explicitly permitted alternative.
- A failed explicit provider request must not silently switch provider unless policy permits it and the behavior is observable.
- A fallback must not silently change precision, ordering, null handling, mutation, errors or side effects.
- A provider-specific extension must be explicitly named and must not masquerade as portable behavior.
- Missing optional providers must not break baseline package loading or unrelated functionality.

### 6.4 Numerical equivalence

Different providers may produce different floating-point results because of precision, instruction selection, reduction order, fused operations or solver algorithms.

Each operation family must define:
- Exact or approximate equivalence.
- Absolute/relative/ULP tolerance as appropriate.
- NaN and signed-zero behavior.
- Determinism guarantees.
- Reduction and ordering behavior.
- Reproducibility expectations across devices and versions.

A single global tolerance is not acceptable. Geometric error, coordinate transform accuracy, table equality, ML score tolerance and solver stability require distinct comparison policies.

## 7. Data and interoperability architecture

### 7.1 Cross-domain data flow

Scientific and geospatial domains must be able to compose through CrossJS contracts without direct dependency on each other's internals.

Example: an Earth-observation workflow may ingest raster data, interpret CRS, select geometries, produce a table, run numerical/ML inference and visualize results. Each stage remains attributable to its domain contract. The workflow is composition, not a new monolithic domain engine.

Cross-domain composition must explicitly preserve:
- Stable feature and row identity.
- Ordering and indexing.
- CRS, coordinate frame, axis order and units.
- Dtype, precision and null/missing/NaN distinctions.
- Array shape, strides and layout.
- Ownership, views and copies.
- Streaming, chunking and cancellation.
- Numerical tolerance and result provenance.

### 7.2 Arrow and columnar interchange

Arrow is a key interoperability target for arrays, columns, tables and geometry columns. It is not the universal internal representation.

The generic Arrow adapter owns Arrow schema, buffers, offsets, validity bitmaps, dictionaries, chunks, record batches and relevant IPC/interface translation. The CrossJS table domain owns table semantics. A geospatial extension mapping such as GeoArrow must preserve geometry metadata, CRS and geometry meaning explicitly.

Do not claim zero-copy unless buffer layout, alignment, ownership and memory location genuinely permit it. State when conversion copies, reorders, casts, normalizes or loses metadata.

### 7.3 Geospatial interchange

GeoJSON, WKB/WKT, GeoArrow, raster formats, vector tiles, OGC services and 3D Tiles are separate interoperability targets. Their differing coordinate, ring, CRS, metadata, tiling and resource conventions must be explicit.

OGC 3D Tiles should map to neutral scene-tile, transform, implicit-tiling and payload contracts. It must not import Cesium renderer policy into the domain. Vendor renderer adapters belong above those neutral contracts.

### 7.4 Model and scientific interchange

ONNX and other model formats map into ML domain contracts through interoperability adapters. Parquet and other columnar persistence formats map to CrossJS table/array contracts. Specialized image codecs and whole-slide formats are distinct from image-processing algorithms: algorithm semantics belong in domain; codecs, file access and format metadata belong in interoperability and env.

## 8. Ecosystem compatibility and evidence governance

### 8.1 Canonical CrossJS contracts

Every canonical contract should have a stable identifier independent of TypeScript symbol names or file paths. It should record version, owner layer, owner component, dependencies, semantic rules, maturity, implementation state, conformance state, tests and evidence.

Identifiers in examples are illustrative only; the repository must define its canonical naming and versioning policy before relying on them.

### 8.2 Ecosystem profiles

A profile maps a specific external target surface to canonical CrossJS contract identifiers. It must include:
- Target project, exact version/revision and platform/runtime.
- Public API/workflow scope and explicit exclusions.
- Mapping kind: direct, adapter, composition, format bridge or unsupported.
- Claim classification: must match, documented difference, CrossJS extension, unsupported or unverified.
- Evidence references and conformance case IDs.
- Conversion, ownership, lifecycle, error and precision rules.
- Implementation provenance and licensing status where source is reused.
- Profile maturity and verification state.

Do not merge domain schemas into a giant ecosystem schema. Generic profiles reference domain contract IDs and versions; they do not duplicate Earth or scientific-computing types.

### 8.3 Evidence classes and status dimensions

Keep independent:
- Contract maturity: draft, experimental, stable, deprecated.
- Runtime implementation: absent, partial, implemented, provider-specific.
- Upstream conformance: not tested, observed, tested, differentially verified, blocked or not applicable.
- Evidence class: official documentation, public source review, black-box observation, reference fixture, CrossJS test, differential test, benchmark, license review or design decision.

TypeScript declaration checks prove type-level properties only. They do not prove runtime behavior or upstream compatibility. Documentation evidence proves what the documentation states, not undocumented runtime behavior. Source review proves what inspected source contains, not necessarily what a built release executes.

### 8.4 Observable behavior

Compatibility and domain conformance should consider more than returned values:
- Validation and accepted input shapes.
- Errors and warnings.
- Ordering and stability.
- Mutation and aliasing.
- Allocation, copies and transfer.
- Resource lifecycle and cancellation.
- Lazy/eager behavior and materialization.
- Streaming and paging.
- Precision and numerical edge cases.
- I/O, network and host effects.
- Concurrency and determinism.

Claims must be limited to tested versions, platforms, operations and fixtures.

## 9. Contract ownership and dependency governance

### 9.1 One semantic owner

Every contract has exactly one canonical semantic owner. Other contracts may reference, compose, constrain or re-export it, but must not create competing definitions.

A duplicate structural TypeScript shape is not automatically a shared contract. Stable identity, semantic ownership and versioning must be explicit.

### 9.2 Dependency rules

- Dependencies flow downward across layers.
- Same-layer domain dependencies must be explicit, acyclic and justified.
- No domain depends on an ecosystem facade or provider implementation.
- No foundation contract imports domain types.
- No interoperability adapter becomes a dependency of the canonical domain contract it translates.
- No provider-specific handle leaks into a portable domain contract unless it is explicitly an opaque, optional capability boundary with lifecycle rules.
- `shared` imports no layer.
- Cross-domain composition uses documented public domain contracts and must not introduce cycles.

### 9.3 Type-level dependency hygiene

Type declarations are architectural dependencies too. Type-only imports can create cycles and couple ownership even when runtime imports do not exist.

Split low-level shared resource/source contracts from higher-level domain-specific source contracts when necessary. Use narrow interfaces and canonical re-exports rather than duplicating structures. Static architecture tooling should inspect type-only imports as well as runtime imports.

### 9.4 Contract evolution

A contract change must state:
- Whether it is additive, compatible, behavior-changing or breaking.
- Which dependants and profiles are affected.
- Version and deprecation strategy.
- Migration path and compatibility facade requirements.
- Test and evidence changes.
- Whether old behavior remains available.

Do not use source file movement or renaming as a substitute for semantic ownership decisions.

## 10. Cross-domain composition rules

A composed workflow is not permission to blur domain boundaries.

For each cross-domain edge, document:
- Source and destination contract IDs.
- Conversion or adapter involved.
- Units, CRS, frame and time semantics as applicable.
- Dtype, shape, layout and precision.
- Identity and ordering preservation.
- Ownership, copy/transfer and lifetime.
- Error and cancellation propagation.
- Numerical comparison policy.
- Provider constraints and fallback behavior.

Example compositions:

**Geospatial data to scientific inference**
- Earth geometry/CRS and feature identity are resolved by geospatial domain contracts.
- Geometry/feature data is encoded through a defined Arrow/GeoArrow or other interchange mapping.
- Scientific table/tensor contracts define dtype, shape, missingness and ordering.
- ML inference contracts define model input/output and numerical tolerance.
- Results are joined back using stable identifiers, not accidental row positions.
- Visualization consumes the resulting domain data through scene contracts.

**Terrain to physics**
- Earth supplies terrain geometry/elevation with explicit CRS and vertical reference.
- Physics defines its own coordinate frame, units and simulation time.
- The composition adapter declares coordinate transforms, vertical datum handling, sampling and temporal interpolation.
- Physics owns simulation state; terrain does not own the solver clock.

**Scientific arrays to rendering**
- Numerical domain owns array semantics.
- Visualization owns scene/render-description semantics.
- Interoperability or a domain composition adapter defines texture/mesh/attribute layout.
- Env owns GPU buffer and command execution lifecycle.
- Readback and synchronization are explicit and measured.

## 11. Security, licensing and supply chain

All providers, adapters, format parsers, codecs and external sources must be reviewed according to their risk.

- No external JavaScript production dependencies; internalize permitted JS source or independently implement behavior.
- Non-JavaScript providers must meet the approved impossible-capability or significant-performance-accelerator category and remain optional.
- Record exact source, revision, license, notices, provenance, build process, binary integrity, supported platforms and dependency tree.
- Review native loading, FFI, filesystem, network, subprocess and device access.
- Do not download and execute unverified binaries at runtime.
- Treat malformed files, hostile metadata, decompression bombs, oversized allocations and parser resource exhaustion as security cases.
- Define resource quotas and failure behavior for untrusted or large inputs.
- Keep secrets and privileged credentials out of untrusted workflows and provider processes.
- Do not infer source reuse rights from package-level license labels alone.

## 12. Performance and benchmark architecture

Performance claims must compare complete workflows, not isolated kernel times where overhead dominates.

Benchmarks should identify:
- Hardware, OS, runtime, driver, provider and versions.
- Input shape, size, dtype, layout and data residency.
- Warm-up, compilation and initialization.
- Allocation and memory-pool behavior.
- Dispatch and scheduling.
- Host/device transfers and readbacks.
- Synchronization and completion.
- Throughput, latency, peak memory and variability.
- Correctness/conformance checks performed.
- Baseline and comparison implementation.

The CPU JavaScript baseline remains the correctness anchor. WASM, WebGPU and CUDA are evaluated on realistic workloads. A faster kernel does not prove a faster end-to-end operation. A provider is not qualified merely because it compiles or returns a result.

## 13. Testing and conformance architecture

Use layered evidence:

1. **Contract tests:** validate CrossJS-owned semantics independent of provider.
2. **Foundation tests:** dtype, storage, ownership, lifecycle, cancellation, errors and capabilities.
3. **Provider conformance:** run the same eligible operation cases against each provider.
4. **Domain tests:** validate domain-specific invariants and algorithms.
5. **Interoperability tests:** round trips, conversions, loss detection, malformed input and resource lifecycle.
6. **Ecosystem differential tests:** compare scoped observable behavior against pinned upstream targets.
7. **Cross-domain composition tests:** verify conversion, identity, ordering, units, CRS, missingness, precision and error propagation.
8. **Platform/package tests:** CJS/ESM, Node/browser/worker, optional-provider absence, packaging and production artifact isolation.
9. **Performance qualification:** end-to-end benchmark evidence with reproducible environment metadata.
10. **Security and provenance checks:** dependency, license, artifact and hostile-input review.

Fixtures should be versioned and content-addressed where appropriate. Tests must state their platform and scope. A skipped provider test is not a pass. A passing typecheck is not runtime conformance.

## 14. Migration and adoption sequence

The architecture is adopted through evidence-backed incremental work. The current migration plan remains the authority for source ownership and migration sequencing.

Recommended order:

1. Complete bottom-up module ownership and dependency/provenance inventories.
2. Reconcile module ownership with canonical contract ownership and the six-layer model.
3. Define the common foundation contracts: types/dtypes, storage, ownership, lifecycle, errors and capabilities.
4. Reconcile domain contract families, including scientific computing and EARTH, against those foundation contracts.
5. Remove type-level cycles and duplicate semantic definitions; establish canonical contract IDs and references.
6. Define the common ecosystem profile/evidence schema without merging domain schemas.
7. Qualify initial independent vertical slices: CPU-side cuDF/Arrow and an Earth/OGC 3D Tiles slice.
8. Add cross-domain compositions only after constituent contracts and conversion boundaries are independently verified.
9. Qualify optional WASM/WebGPU/CUDA providers against the same contracts.
10. Ratchet architecture enforcement only when ownership and dependency analysis is sufficiently reliable.
11. Complete production qualification, packaging, security, licensing, platform, documentation and independent review.

No step authorizes wholesale source relocation, new public exports, new production dependencies or broad compatibility claims without its own acceptance evidence and approval.

## 15. Decision rules and unresolved design work

The following are architectural directions; detailed schemas and implementations remain work items:

- Define stable contract ID syntax, version compatibility and deprecation policy.
- Define the canonical dtype registry and separate logical dtype from provider representation.
- Define generic buffer/storage/resource interfaces and clarify host/shared/device/external location semantics.
- Define capability descriptor and provider lifecycle state machine.
- Define operation-level determinism and numerical tolerance vocabulary.
- Define canonical Arrow and GeoArrow mapping contracts, including metadata preservation and zero-copy eligibility.
- Define the boundary between domain render descriptions, rendering providers and scene/terrain source adapters.
- Reconcile EARTH type-level cycles and duplicated scene-tile definitions.
- Define domain-to-domain composition metadata and conformance cases.
- Define profile schema references to stable domain contract IDs and versions.
- Define machine-readable evidence provenance and test fixture integrity.
- Decide which domain families and public ecosystem surfaces are in scope for each release.

These must be decided through the architecture evolution protocol and recorded in synchronized human-readable and machine-readable artifacts. This document does not silently settle unresolved semantics.

## 16. Relationship to authoritative repository documents

This document elaborates the target unified platform architecture and must be read with:

- [Core architecture](CORE-ARCHITECTURE.md) — normative six-layer invariants and dependency policy.
- [Architecture evolution protocol](ARCHITECTURE-EVOLUTION-PROTOCOL.md) — approval and evolution procedure.
- [Architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md) — source ownership and staged migration.
- [Compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) — current data, memory and compute foundations.
- [Geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md) — geospatial semantic and ecosystem scope.
- [EARTH port architecture](EARTH-PORT-ARCHITECTURE.md) and EARTH contract documents — detailed Earth domain design, subject to six-layer reconciliation.
- [RAPIDS portability and engineering research](RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md) — research inputs, not implementation approval.
- [Ecosystem compatibility contract](ECOSYSTEM-COMPATIBILITY-CONTRACT.md) — common compatibility claim and evidence governance.
- [Human–AI iterative delivery protocol](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md) — evidence-producing delivery process.

Where this proposal and an existing normative document differ, the existing normative core architecture and approved decision records take precedence until the architecture evolution process formally adopts the change. Domain documents remain authoritative for domain-specific semantics only where they do not violate layer ownership, dependency direction or shared foundation contracts.

## 17. Formal foundational-architecture adoption review

**Adoption status: proposed; not yet approved.** This document is the integrated baseline proposal for the next formal foundational-architecture adoption review. It is not normative merely because other documents link to it. Until an explicit maintainer decision is recorded under the architecture evolution protocol, the existing core architecture, approved decision records and current migration plan remain authoritative wherever they differ.

### 17.1 Review objective and scope

The review must decide whether this proposal is a coherent, governable foundation for the post-migration CrossJS platform, including scientific computing and RAPIDS/cuDF-inspired capabilities, EARTH/geospatial capabilities, physics and future domains. The review concerns architectural invariants, ownership, contract boundaries and migration direction—not a claim that the proposed systems already exist.

Maintainers should explicitly assess:

1. **Six-layer coherence:** whether env, compat, foundation, domain, interoperability and ecosystems, plus the layerless shared root, have non-overlapping responsibilities and enforceable dependency direction.
2. **Domain independence:** whether scientific computing and EARTH/geospatial are peer L3 domains, with no accidental dependency or semantic subordination, and whether physics and future domains can follow the same admission rules.
3. **Foundation minimality:** whether types/dtypes, generic units, storage, ownership, lifecycle, errors, cancellation, capabilities and dispatch are truly domain-neutral; domain-specific meanings must remain in their owning domains.
4. **Provider neutrality:** whether storage location, execution target, provider availability, operation support, transfer, synchronization, fallback and numerical equivalence are separate and sufficiently specified.
5. **Interoperability boundaries:** whether formats, protocols and service bridges translate to/from CrossJS contracts without becoming canonical domain authorities.
6. **Ecosystem compatibility governance:** whether versioned facades and profiles reference stable domain contract identities and carry bounded claims, evidence, platform scope and explicit unsupported/different/unverified states.
7. **Contract governance:** whether stable IDs, versions, owners, dependencies, maturity, implementation status and conformance status are independently represented and traceable.
8. **Migration feasibility:** whether the architecture can be adopted incrementally against the actual module inventory, dependency graph, exports, runtime conditions, providers and existing contract drafts without a flag-day rewrite.
9. **Security and supply chain:** whether dependency, licensing, provenance, provider optionality, untrusted input and artifact integrity constraints are adequate.
10. **Verification:** whether proposed architecture invariants can be tested and enforced progressively without treating unknown classifications or skipped checks as passes.

### 17.2 Required review outcomes

The maintainer decision must be one of:

- **Approved:** the proposal is adopted as the foundational architecture baseline, with the exact approved commit/revision identified.
- **Approved with conditions:** adoption is authorized only after enumerated amendments or conditions are satisfied; the decision must say whether conditional approval is effective immediately or only after closure evidence is accepted.
- **Deferred:** no adoption; list the evidence, design questions or owner decisions required to return to review.
- **Rejected:** no adoption; record the rationale and any replacement direction.

Silence, informal agreement, a merged documentation-only change, successful typechecking or links from other documents do not constitute approval. Unresolved material questions must be listed with owners and disposition. The decision must identify which existing normative rules are preserved, amended or superseded.

### 17.3 Mandatory review record

Record the decision through the architecture evolution protocol in synchronized docs/DECISION-LOG.md and docs/DECISION-LOG.json. The record must include a stable decision ID, status, exact proposal commit and content hash, reviewers/maintainer authority, date, scope, alternatives, rationale, conditions, unresolved questions, affected invariants, consequences, revisit triggers and links to evidence. The decision must state the effective approved revision; later edits to this proposal do not silently inherit approval.

### 17.4 Post-approval reconciliation gate

Only after an effective approval decision may the repository be reconciled against the approved revision. The work must be separately tracked and coordinated through the shared work registry. At minimum it must:

- Reconcile the canonical contract catalogue and contract IDs/versions/owners/dependencies against the approved architecture; retain domain-specific schemas and reference them rather than collapsing them into one universal schema.
- Reconcile agent instructions so agents receive the approved rules and explicit authority boundaries, not proposal-only language.
- Reconcile conformance/core-architecture.json and related machine-readable architecture/contract registries with the exact approved revision, including status and traceability metadata.
- Reconcile human and machine decision records, preserving prior decisions and explicitly superseding or amending them rather than silently rewriting history.
- Reconcile the architecture migration plan and relevant domain/ecosystem roadmaps, with dependency-ordered milestones, file scopes, owners, acceptance criteria, evidence requirements and rollback/compatibility safeguards.
- Validate consistency across all artifacts and identify any implementation, public API, dependency, source relocation or compatibility work that requires its own approval.

The reconciliation must not be represented as implementation completion. Each contract, provider, domain and ecosystem capability retains independent maturity, implementation and conformance status. No source relocation, public export, production dependency or compatibility claim is authorized solely by adoption of the architecture document.

### 17.5 Review exit criteria

The adoption review is ready to close only when the maintainers have either made one of the explicit decisions above or recorded a deferral/rejection with actionable reasons; all material findings have dispositions; the exact reviewed proposal revision is pinned; and the decision record is synchronized in Markdown and JSON. Post-approval reconciliation is a subsequent gate with its own acceptance evidence and must not be conflated with the review decision.
