# CrossJS contract design procedure

## Status and purpose

This document defines a repeatable method for discovering, designing, implementing and validating contracts across CrossJS. It is a process and first-draft taxonomy; it does not declare every proposed behavior implemented. The first top-down boundary specification is in [Library Boundary Contracts](LIBRARY-BOUNDARY-CONTRACTS.md). The package/module/runtime-entry contract is specified in [Package and Runtime Entry Contracts](PACKAGE-RUNTIME-CONTRACTS.md).

The goal is to make contracts coherent from the user-visible package boundary down to low-level storage, runtime and provider interfaces. Each higher-level contract must rely on guarantees established below it, and must not silently redefine those guarantees.

It applies to all four CrossJS components:

1. **ECMAScript standards** — native-first behavior, polyfills, compatibility installers and standards subsets.
2. **Node.js standards** — native passthrough, compatible fallbacks, runtime-specific APIs and host resources.
3. **Web-platform standards** — browser-native behavior, polyfills, browser capability boundaries and host resources.
4. **Cross-platform utilities** — data structures, I/O, numerical compute, ML, geometry, geospatial, visualization and adapters.

For data, numerical compute and interoperability, this procedure is subordinate to the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md), which remains canonical for dtype, memory, backend and execution semantics. Geospatial contracts additionally follow the [geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md). This document supplies the common method; it must not become a competing source of domain semantics.

## Strategy relationship: ecosystem compatibility and implementation independence

The [ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md) governs target research, upstream compatibility profiles, historical/current/future relevance assessment, target prioritization, 1.0.0 scope selection, compatibility scorecards and the multi-agent research-to-implementation lifecycle.

For contracts derived from external libraries, standards or frameworks, the upstream public interface and observable behavior are the compatibility specification—not its private implementation. CrossJS must reproduce the declared observable contract while independently designing its internal representations, algorithms, memory layouts and execution model. Implementation independence is a positive requirement: copying private structures or internal architecture is discouraged unless an observable compatibility requirement demonstrably necessitates it.

Each target contract must distinguish required parity, documented differences, CrossJS extensions, unsupported behavior and unverified behavior. TypeScript signatures are one part of the contract; runtime, semantic, interoperability and platform evidence are also required. Compatibility claims must be versioned and bounded to the tested subset.

The strategy does not replace the hierarchy below. It determines which external behaviors need contracts and how targets are prioritized; this procedure defines how those contracts are specified and verified; domain architecture documents remain authoritative for CrossJS-owned semantics.

## 1. What a contract is

A contract is a version-conscious, testable statement of externally observable behavior or an internal guarantee on which another layer may rely.

A contract is not merely a TypeScript interface, an export list, documentation prose, an implementation comment, a test file, or a claim of compatibility based on similar naming.

A complete contract connects **intent → semantics → representation → implementation → evidence**. It states what is guaranteed, what is deliberately not guaranteed, and how consumers distinguish success, failure and unsupported behavior.

### Contract categories

| Category | Questions answered | Typical examples |
|---|---|---|
| Public API | What may a consumer import, call, configure and observe? | exports, signatures, return values, errors |
| Semantic | What does an abstraction or operation mean? | index alignment, broadcasting, null handling, CRS axis order |
| Representation | How is information represented? | dtype, schema, shape, strides, byte order, serialization |
| Resource/lifecycle | Who owns resources and for how long? | borrow/share/copy, disposal, transfer, detachment |
| Runtime/platform | Where and under what host assumptions does it work? | Node, browser, worker, native-first fallback |
| Provider/execution | How is work selected and executed? | backend capabilities, synchronization, fallback, determinism |
| Compatibility/evolution | Which behaviors remain stable across versions and ecosystems? | standards subset, adapter maturity, migration |
| Evidence | What proves the stated guarantee? | unit, type, browser, differential, interoperability and benchmark tests |

## 2. Contract hierarchy: high-level to low-level

These are conceptual levels, not new package boundaries.

### Level 0 — Library promises and component boundaries

Define what CrossJS promises as a whole and what each of the four components owns.

Specify whether behavior is native passthrough, a standards-compatible fallback, a CrossJS-native utility or an adapter to another ecosystem; which environments are in scope; what side-effect-free import means; and which compatibility guarantees and non-goals apply.

Deliverables: component responsibility map, supported-runtime policy, cross-component dependency rules, and maturity vocabulary.

A component must not claim ownership of semantics already owned elsewhere. A GIS facade must not invent a second dtype or memory model.

### Level 1 — Package, module and runtime-entry contracts

Specify how consumers reach a capability and what happens under each module/runtime condition.

Cover package export keys and conditional targets; CommonJS/ESM behavior; browser, Node and worker resolution; named/default exports; native-first selection; fallback and installation semantics; import-time side effects; lazy loading; optional dependencies; and unsupported-host behavior.

A package export contract is distinct from the semantic contract of the exported API. Both are required.

### Level 2 — Domain and abstraction contracts

Define the meaning and invariants of each public abstraction before specifying individual methods.

Examples include NumericStorage, NDArray, Tensor, Column, Series, Table and TableIndex; streams and serialization objects; geometry, CRS and spatial indexes; model/session/tensor adapters; and compatibility shims/installers.

For each abstraction, identify identity/equality, valid states, mutability/aliasing, ordering/indexing, null/missing/invalid states, lifecycle/ownership, composition, serialization and interchange behavior.

Do not start by copying an upstream class surface. First state the CrossJS semantic model, then map external conventions at adapter boundaries.

### Level 3 — Operation contracts

Specify each operation in terms of inputs, outputs, effects and failure behavior.

Record accepted types, shapes, ranks, dtypes, schemas and options; preconditions and validation order; output shape/dtype/schema/index/order; mutation, aliasing and allocation; numerical accuracy/tolerance/determinism; null, missing, NaN, infinity and empty-input behavior; sync/async behavior; errors and unsupported cases; and complexity/performance only when intentional and measurable.

Operations must compose consistently. Slicing must preserve the abstraction's index and ownership rules; an adapter must not silently normalize missing values differently from the core.

### Level 4 — Representation and interchange contracts

Specify logical and physical representations consumed or produced by operations.

Cover canonical dtype identifiers and casting/promotion; shape/rank/strides/offset/contiguity; column schemas and validity; coordinate order, units, datum and CRS; byte order, alignment and variable-width buffers; serialization versions; chunking and lazy/materialized state.

Keep logical semantics separate from physical layout. Two representations may carry the same logical values with different strides, offsets or storage providers. A format adapter must say when conversion is lossless, lossy, rejected or materialized.

### Level 5 — Storage, resource and memory contracts

Define the lowest shared guarantees on which data abstractions and providers rely.

At minimum: allocation/capacity; ownership (owned, borrowed, shared or provider-owned); mutability/readonly enforcement; view and alias lifetime; copy/clone/transfer/detach; disposal/invalidation; memory domains; synchronization/concurrency; and observability of copies, transfers and readbacks.

A descriptor must not promise more than the runtime can enforce. A readonly wrapper does not make an externally aliased JavaScript buffer immutable; a WebGPU buffer is not synchronously indexable CPU memory; a WASM view may need refreshing after memory growth.

### Level 6 — Provider, host and ABI contracts

Specify how concrete runtimes and providers satisfy lower-level contracts.

Examples: JavaScript reference implementation, WebAssembly/SIMD, WebGPU, WebGL/GPU.js, Node native providers, browser/Node host bindings, worker transfer, and optional Transformers.js, ONNX Runtime or Arrow adapters.

Each provider declares supported operations/dtypes, accepted and produced memory domains, limits/alignment/features, execution and synchronization model, ownership/disposal, fallback/failure behavior, ABI/version compatibility, and known numerical or semantic differences.

Provider availability is not sufficient for selection. It must satisfy the operation contract, and transfer/synchronization cost must be explicit. The JavaScript reference path remains the correctness baseline where one exists.

## 3. Cross-cutting dimensions

Every level must be reviewed against the following dimensions. Each applicable dimension needs an explicit answer.

1. Platform: Node versions, browsers, workers, WASM and native availability.
2. Module system: CJS, ESM, conditional exports and import-time effects.
3. Types: runtime values, TypeScript signatures, generics, overloads and invalid-call behavior.
4. Errors: error classes, stable messages, validation order, partial failure and cleanup.
5. Data semantics: ordering, equality, null/missing/NaN, precision, units and encoding.
6. Mutation: readonly, in-place operations, aliasing and observable side effects.
7. Resources: ownership, lifetime, disposal, transfer and synchronization.
8. Compatibility: standards/upstream versions, supported subset and known differences.
9. Security: untrusted input, resource exhaustion, prototype pollution, code execution and permission boundaries.
10. Performance: allocation, copying, transfer, complexity and benchmark scope.
11. Evolution: versioning, deprecation, migration and existing-import compatibility.
12. Evidence: exact tests and audits establishing each guarantee.

## 4. Standard contract specification template

Use this template for every public abstraction, operation family, adapter boundary or foundational internal interface. Keep small contracts concise; split large contracts into linked specifications rather than leaving fields vague.

### Metadata
- **ID:** stable identifier, e.g. DATA-NDARRAY-001.
- **Name and owner:** module responsible for semantic changes.
- **Status:** proposed, implemented, verified, deprecated or superseded.
- **Scope and level:** hierarchy level and affected component.
- **Dependencies:** lower-level contract IDs.
- **References:** normative CrossJS architecture and external specifications.

### Intent and boundary
- Problem solved and intended consumer.
- Included capabilities and explicit non-goals.
- Compatibility target, distinguishing inspiration from claimed parity.
- Public versus internal guarantees.

### Normative semantics
- Terms and definitions.
- Preconditions, valid states and invariants.
- Operation behavior and observable outputs.
- Ordering, equality, precision and missing-value rules.
- Mutation, aliasing, ownership and lifecycle.
- Error and unsupported-case behavior.

Use **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT** and **MAY** consistently. A MUST-level requirement needs a test or a documented reason why it cannot be automated.

### Platform and type surface
- Supported runtimes and versions.
- CJS/ESM and package export paths.
- TypeScript signatures and compile-time constraints.
- Host capabilities and optional dependencies.
- Sync/async and concurrency behavior.

### Compatibility and evolution
- Existing behavior preserved.
- External behavior intentionally matched or intentionally different.
- Versioning and migration rules.
- Deprecation/removal policy.
- Unknowns and decisions requiring maintainer approval.

### Verification
- Positive, negative and boundary cases.
- CJS/ESM and platform counterparts.
- Type-level positive and negative fixtures.
- Differential/reference fixtures where appropriate.
- Serialization and round-trip tests.
- Ownership, aliasing and lifecycle tests where applicable.
- Performance tests only for explicit performance claims.
- Exact commands, CI jobs, evidence scope and untested cases.

## 5. Design workflow

Follow this sequence for each contract family. Do not implement first and retrofit semantics after a bug appears, except for narrowly scoped emergency fixes followed by contract updates.

1. **Inventory the surface.** Collect public exports/conditional targets, runtime implementations and CJS/ESM counterparts, declarations, dependencies and host imports, tests/fixtures/benchmarks/CI, documentation and known limitations. Start with the implementation inventory, API traceability matrix, audit catalog and package export map. Inspect actual source and tests; names and declarations alone are not proof.
2. **Establish current behavior.** Classify each behavior as implemented and tested; implemented but insufficiently tested; declared but missing/divergent at runtime; inferred but not intentionally specified; or planned/unsupported. Record observed behavior before changing it. Preserve valid behavior unless a deliberate compatibility decision authorizes change.
3. **Assign semantic ownership.** Give each invariant one canonical owner and draw the dependency chain from public abstraction to storage/provider guarantees. For example, Series owns label alignment; Column owns value/null/missing representation; NumericStorage owns typed backing memory. A GIS facade owns vendor API mapping; geometry/CRS owns coordinate semantics; storage owns buffer lifetime.
4. **Write invariants before methods.** State rules that must remain true under every operation, with edge cases and counterexamples. Examples: valid NaN is neither null nor missing; view shape/strides do not imply contiguous storage; borrowed-buffer lifetime cannot be controlled by CrossJS; a right-only full-join row retains the right source label under the CrossJS provenance policy.
5. **Specify operations and state transitions.** Define mutation, view/materialization, transfer/borrow, invalid input, failure and cleanup. Avoid “copy when needed” unless the trigger and observable result are defined.
6. **Map types and representations.** Design runtime and TypeScript contracts together. Map external dtypes, schemas, coordinate systems and tensor layouts explicitly. Reject lossy mappings unless the caller opts into a named conversion policy.
7. **Define evidence.** Turn every normative invariant into observable assertions. Use unit/property tests for local semantics; CJS/ESM tests for module contracts; real Node/browser/worker tests for host contracts; independent fixtures or optional real runtimes for interoperability; differential tests for matched upstream semantics; benchmarks for scoped performance claims.
8. **Review composition and dependency direction.** Ensure higher layers rely only on guarantees lower layers actually make; adapters translate differences explicitly; providers expose limits rather than silently coercing; optional providers do not contaminate the reference path; and host-specific resources stay out of shared modules.
9. **Implement vertical slices.** Implement a complete thin path through the hierarchy rather than disconnected interfaces. Include a useful public operation, semantic implementation, representation behavior, provider path, declarations, tests and documentation. For foundational changes start at the lowest affected contract; for user-facing changes start with the observable behavior and trace required lower-level guarantees.
10. **Record status and traceability.** Link each contract to implementation, public export/declaration, tests/fixtures, audit/CI evidence, documentation/maturity metadata and limitations. A contract is verified only when required evidence passes on the exact commit. Implemented means code exists, not that evidence is complete.

## 6. Two-pass contract convergence

For foundational contracts, use two complementary design passes and deliberately converge before specifying shared middle layers.

### Top-down pass: requirements from consumers

The top-down pass starts with library promises, package/runtime boundaries, public abstractions, domain use cases and operations. For every middle-layer concept it records:
- externally observable behavior required by consumers;
- invariants that must hold across implementations and providers;
- hard requirements, acceptable explicit conversions and unsupported behavior;
- lifecycle, ordering, indexing, error and interoperability expectations;
- evidence required to prove the consumer-visible promise.

The top-down pass must not dictate a physical representation merely because it is convenient for one abstraction.

### Bottom-up pass: guarantees from implementation foundations

The bottom-up pass starts with host/runtime capabilities, memory, dtype/value primitives, layouts and providers. For every proposed guarantee it records:
- current implementation and source locations;
- observed behavior and edge cases;
- what can be enforced versus what is advisory metadata;
- lifetime, aliasing, copy, transfer and synchronization limitations;
- current tests and unverified assumptions.

The bottom-up pass must not promote an implementation detail into a public semantic requirement without a consumer need.

### Joint convergence matrix

For each concept where the two passes meet, create one shared decision record:

| Field | Required content |
|---|---|
| Consumer requirement | Observable promise and motivating use cases |
| Lower-layer guarantee | Source-backed capability and limitation |
| Semantic owner | Exactly one canonical contract owner |
| Smallest intermediate contract | Minimum reusable abstraction satisfying both sides |
| Representation options | Alternatives, trade-offs and optional capabilities |
| Conversion policy | Lossless, lossy-with-opt-in, materializing, or unsupported |
| Failure behavior | Explicit rejection, fallback or error semantics |
| Evidence | Tests proving both the lower guarantee and upper-layer composition |
| Decision | Accepted, rejected, or unresolved, with rationale |

The joint design should prefer a structural contract over a new concrete class when multiple existing representations can satisfy the same behavior. Introduce a new runtime abstraction only when a structural contract cannot express or enforce the required invariant.

### Boundary rules for the middle layers

1. **Logical values are not physical storage.** Dtype/value meaning, null/missing/NaN state and casting rules must not be inferred solely from the backing buffer type.
2. **Storage is not a domain abstraction.** Allocation, ownership and aliasing do not own table labels, Series alignment, tensor semantics or geometry policy.
3. **Logical layout is not physical allocation.** Shape/index semantics and stride/offset representation must be related by explicit invariants, not collapsed into one descriptor.
4. **Operations own observable effects.** An operation specifies whether it mutates, returns a view, materializes, casts, transfers or completes asynchronously. Storage/provider contracts explain how those effects are implemented and constrained.
5. **Providers do not own operation meaning.** A provider declares supported operations and admissible dtype/layout/memory combinations; it must return results satisfying the same operation contract.
6. **Keep orthogonal dimensions orthogonal.** For example, storage location (host/shared/device) and execution target (CPU/WebGPU/provider) are distinct unless an explicit mapping contract proves otherwise.
7. **Adapters expose differences.** A conversion is explicitly lossless, lossy with opt-in, materializing or unsupported. Never silently collapse null/missing, truncate precision, reinterpret memory or hide transfers.
8. **Do not over-generalize from one implementation.** A numeric typed column and a heterogeneous value column may implement one logical-column protocol without sharing the same physical layout or copy behavior.

### Agreement and change control

- Either pass may publish evidence and proposals independently within its registered file scope.
- Neither pass may unilaterally mark a disputed middle-layer proposal normative.
- Before editing a shared middle-layer specification or runtime implementation, record the convergence matrix and resolve semantic ownership, conversions and failure behavior.
- If agreement is not reached, preserve the lower-level guarantee and the upper-level requirement separately, record the conflict and design an explicit adapter boundary or unsupported case. Do not invent a lowest-common-denominator behavior that loses either contract.
- Acceptance requires tests in both directions: lower-level tests prove the primitive guarantee; composition tests prove the higher abstraction or operation preserves it.

## 7. Decomposition and acceptance rules

- Split when an abstraction has independently versioned semantics, lifecycle, provider behavior or compatibility targets.
- Keep methods together when they share an invariant and lifecycle.
- Separate a format contract from the in-memory model contract.
- Separate provider ABI from operation semantics.
- Separate native passthrough from fallback when host guarantees differ.
- Do not create a contract for every trivial helper; group helpers by coherent semantic family and document exceptions.
- Do not claim broad NumPy, Node or GIS compatibility where only a bounded subset exists. Enumerate the subset and known differences.

A contract is ready for implementation when its semantic owner and dependencies are known; normative behavior and non-goals are unambiguous; observable acceptance criteria exist; compatibility/platform impact is understood; evidence is proportionate to risk; and no unresolved decision would force a consequential public API or architecture choice.

A contract is verified when implementation matches the specification; required positive/negative/boundary tests pass; CJS/ESM, type and platform checks pass where applicable; lifecycle/failure paths are covered where applicable; metadata and docs match the tested subset; and evidence is tied to the exact commit SHA.

## 8. Recommended first contract-design campaign

Do not specify the entire library in one pass. Start with a dependency-ordered pilot that exercises the method and creates reusable patterns.

### Campaign A — Public library and runtime boundary
1. Four-component responsibility and dependency contract.
2. Package export and conditional-resolution contract.
3. CJS/ESM parity and import-side-effect contract.
4. Native-first, fallback and optional-dependency contract.
5. Runtime support and test-evidence contract.

### Campaign B — Shared data and memory foundation
1. Canonical dtype and casting/promotion.
2. NumericStorage allocation, ownership, readonly, lifetime and transfer.
3. NDArray shape/stride/offset, views, broadcasting, mutation and materialization.
4. Column null/missing/NaN and validity-mask semantics.
5. TableIndex, Series alignment and Table join/index semantics.
6. Tensor facade and interchange descriptors.

This is the most valuable first deep vertical slice because data, compute, ML, GIS and visualization depend on it. Reuse the canonical architecture and data-memory contract rather than duplicating them.

### Campaign C — Compute and provider boundary
1. Operation semantics independent of providers.
2. ComputeRegistry capability descriptor and deterministic matching.
3. JavaScript reference-kernel behavior.
4. WASM/WebGPU provider ABI, memory domains, synchronization and fallback.
5. Cost/transfer accounting before adaptive planning.

### Campaign D — Domain and ecosystem adapters
1. Geometry primitives and CRS/coordinate-operation semantics.
2. Spatial-index query and mutation semantics.
3. Tabular and Arrow interchange.
4. Transformers.js, PyTorch/NumPy and ONNX Runtime tensor boundaries.
5. GIS engine facades (LuciadRIA, CesiumJS, ArcGIS) and D3-geo.
6. Visualization and 3D resource/lifecycle boundaries.

### Campaign E — Standards and compatibility shims
Apply the same procedure to ECMAScript, Node and Web APIs:
1. Identify the normative upstream specification and supported version.
2. Classify native passthrough, polyfill/fallback and unsupported-host cases.
3. Define observable API and error behavior.
4. Specify installation, feature detection and import side effects.
5. Build positive/negative runtime and type contracts.
6. Test real target runtimes and maintain explicit subset metadata.

The order within campaigns may change based on dependency findings, but shared lower-level contracts must be settled before higher-level work depends on them.

## 9. Suggested traceability model

Initially, keep human-readable contracts in relevant architecture/domain files and add a compact machine-readable index only after the taxonomy stabilizes. Avoid duplicating normative prose into JSON.

A future index can map:

**contract ID → owner → dependencies → public exports → source → declarations → tests → fixtures → audits → CI jobs → status**

Suggested stable ID prefixes:
- LIB — library/component boundary;
- PKG — package/module/runtime entry;
- API — public API;
- DATA — data model and representation;
- MEM — storage and memory;
- OPS — operation semantics;
- CMP — compute/provider execution;
- ADP — adapters and interchange;
- GEO — geometry/geospatial;
- STD — standards compatibility;
- SEC — security/resource boundary.

The index should link to the authoritative specification rather than copy it. Status must be derived from evidence, not manually upgraded because a milestone was merged.

## 10. Definition of done for contract work

Every contract milestone must state problem, scope, non-goals and acceptance criteria; identify affected hierarchy levels and semantic owners; document dependencies and compatibility differences; update runtime and declarations together when public behavior changes; add positive, negative and boundary tests; include CJS/ESM and real platform checks where applicable; test copy/borrow/share, lifetime, transfer and synchronization where applicable; update ecosystem/feature metadata and API traceability; regenerate generated docs through owning scripts; report exact evidence and unrun checks accurately; and pass independent review for semantic conflicts, boundary gaps and unsupported compatibility claims.

This procedure complements the [audit and testing strategy](AUDIT-AND-TESTING-STRATEGY.md), [implementation inventory](IMPLEMENTATION-INVENTORY.md) and [AI development Definition of Done](AI-DEVELOPMENT.md). It does not replace them.

## Six-layer ownership matrix

The normative layer order and dependency direction are defined by [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md) and [conformance/core-architecture.json](../conformance/core-architecture.json). The current top-down first draft of per-layer responsibilities, boundary contracts and unresolved middle-layer ownership questions is [LAYER-OWNERSHIP-CONTRACTS.md](LAYER-OWNERSHIP-CONTRACTS.md), with its machine-readable companion at [conformance/layer-ownership-contracts.json](../conformance/layer-ownership-contracts.json).

Use that matrix as the working contract map while the bottom-up module inventories are completed. It is intentionally not normative yet: proposed ownership must be reconciled against actual source behavior, public declarations, dependency edges and conformance evidence. In particular, keep the env/compat, compat/foundation, foundation/domain, domain/interoperability and interoperability/ecosystems seams explicit. Resolve or formally defer the recorded middle-layer questions before source relocation.

The six logical layers do not imply six npm packages. Preserve current public exports and subpaths during incremental migration. A first-draft contract is not production-ready until the required evidence, independent review and explicit human agreement are complete.

