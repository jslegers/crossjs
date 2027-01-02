# Earth roadmap

**Status:** Architecture established; implementation underway. This roadmap separates architectural ownership, contract design, implementation, independent conformance, ecosystem evidence and production qualification. A result in one dimension does not close another.

Earth is a modular geospatial domain engine within CrossJS, not a monolithic GIS package. Its public contracts describe observable behaviour and data exchange independently of internal algorithms and execution backends.

## CrossJS layer ownership

Earth follows the accepted six-layer logical architecture:

| CrossJS layer | Earth responsibility |
|---|---|
| L5 — ecosystems | External ecosystem profiles and compatibility adapters |
| L4 — interoperability | OGC formats, protocols, data translation and interchange, including OGC 3D Tiles |
| L3 — domain | Earth geospatial semantics and independently usable geospatial capabilities |
| L2 — foundation | Shared memory, storage, numeric primitives, types and lifecycle facilities consumed by Earth |
| L1 — compat | Language and platform compatibility surfaces used by providers and adapters |
| L0 — env | Runtime, hardware and native providers |
| Layerless shared | Small host-independent primitives with no layer dependencies |

Earth's geospatial engine belongs principally in L3. It consumes L2 facilities rather than creating competing storage, numerical or memory abstractions. OGC 3D Tiles belongs at the L4 interoperability boundary. Ecosystem-specific adapters belong at L5 and must depend on portable Earth contracts; Earth core must not depend on ecosystem SDKs.

These are logical ownership assignments. They do not imply that the physical source tree has completed its migration or that every component is implemented.

## Product and backend policy

- Product name: **earth**.
- Pure JavaScript is the required correctness baseline.
- WebAssembly may be added as an optional CPU accelerator.
- WebGPU may be added as an optional rendering/compute provider.
- No native C++ runtime or source is part of the package.
- Runtime feature detection alone does not establish that an Earth provider is implemented or available.
- Provider capability is the conjunction of host support, a registered implementation and operation-specific support.
- Explicit provider requests fail clearly when unavailable; no silent backend switching is permitted.
- Optional providers must pass the same applicable contract tests as the JavaScript baseline.

## Memory, execution and resource semantics

Earth contracts must preserve the CrossJS distinctions between:

- Storage location and execution target.
- Ownership, borrowing and sharing.
- Copy, transfer and zero-copy.
- CPU buffers and device resources.
- Resource lifetime and provider lifecycle.

GPU resources are not ordinary typed arrays. An accelerated provider must not silently introduce copies, transfers, readbacks or fallback. Any such behaviour must be explicit in the operation contract. Resource disposal, cancellation, synchronization and provider loss must have deterministic semantics.

## Milestone assessment

The work registry remains the canonical source for status, dependencies, ownership and leases. The assessments below summarize the current evidence and do not silently promote registry statuses.

| Milestone | Current assessment | Remaining exit evidence |
|---|---|---|
| EARTH-000 — Contract and package foundation | Partial | Registered provider truthfulness, operation-specific capability resolution, explicit unavailable-provider behaviour, package entry-point consistency and runtime tests |
| EARTH-001 — Core and geodesy | Contract draft | Pure-JavaScript implementation, numerical fixtures, round-trip/domain tests and independent numerical conformance |
| EARTH-002 — Geometry and discretization | Contract draft | Geometry algorithms, topology behaviour and independently generated conformance fixtures |
| EARTH-003 — Tessellation and spatial | Contract draft | Baseline triangulation, spatial predicates/index behaviour and independently testable edge cases |
| EARTH-010 — Scene model | Contract draft | Resolve remaining camera-frame, surface-intersection and temporal/scale-range semantics; implement and test the pure-JavaScript scene model |
| EARTH-020 — Rendering contracts | Not started | Backend-neutral render commands, resource ownership/lifecycle, provider registration and deterministic unavailable-provider behaviour |
| EARTH-030 — Terrain and IO | Contract draft | Terrain sampling, availability and LOD semantics; pure-JavaScript sampling; independently testable format adapters |
| EARTH-040 — Ecosystem compatibility profiles | Profile/evidence framework drafted | Version pinning, provenance, independent observations and explicit evidence-stage tracking |
| EARTH-ECO-001 — OGC 3D Tiles implementation and conformance | Implementation in progress | Finish internal correctness and exact-head validation; add independent fixtures/observations and close documented gaps before any conformance claim |
| EARTH-ECO-002 — Additional ecosystem capabilities | Proposed follow-on | Start only after the shared adapter/conformance process is established and the relevant capability has a scoped evidence plan |

### Registry work-item distinctions

The following registry work items provide more specific slices and must remain distinct from the broader roadmap milestones:

- **EARTH-DISC-001:** contract drafted; strict compiler integration is recorded, but exact-head validation and implementation conformance remain separate gates.
- **EARTH-SCENE-001:** scene/terrain contracts and typed fixtures drafted; pure-JavaScript runtime behaviour and conformance remain outstanding.
- **EARTH-ECO-001:** substantial OGC 3D Tiles implementation exists; independent ecosystem evidence and conformance remain outstanding.

EARTH-040 is the parent profile/evidence framework for the adapter work represented by EARTH-ECO-001. EARTH-ECO-001 is not a synonym for EARTH-040 and must not be used to mark the broader profile/evidence milestone complete.

No milestone is complete merely because its declarations compile, its architecture is accepted, or internally authored regression tests exist. Exact-head test and CI outcomes must be recorded separately from design and implementation progress.

## OGC 3D Tiles implementation and conformance

The first OGC 3D Tiles 1.1 adapter slice is a substantive pure-JavaScript implementation, not just a contract proposal. Current implementation work includes:

- Root and child tile normalization and lazy hierarchy discovery.
- Refinement inheritance and multiple content resources.
- Cancellable content retrieval and response metadata handling.
- Bounding-volume conversion through explicit coordinate mappings.
- Tile transform composition and world-transform propagation.
- Viewer request-volume mapping and evaluation.
- Implicit quadtree/octree tiling, URI templates, Morton indexing and availability.
- JSON and binary subtree parsing, external buffers and buffer-view validation.
- Metadata references and stable feature identity normalization.
- Subtree-aware implicit tile traversal and focused regression tests.

This implementation maturity does not establish independent ecosystem conformance. The remaining evidence gaps include independent fixtures and black-box observations, version-pinned compatibility evidence, binary property-table and supported-content feature extraction, camera-aware scheduling integration, renderer integration and a renderer-neutral view-dependent screen-space-error policy. Exact-head strict TypeScript and full-CI success must be confirmed before treating the implementation as qualified.

### Conformance package

The ten conformance cases remain the next major evidence package. The recommended sequence starts with deterministic structural behaviour and then moves to more integration-dependent cases.

| Priority | Case | Evidence objective |
|---:|---|---|
| 1 | 3DTILES-TEST-001 | Hierarchy and lazy discovery |
| 2 | 3DTILES-TEST-002 | Geometric-error units |
| 3 | 3DTILES-TEST-003 | Refinement semantics |
| 4 | 3DTILES-TEST-004 | Bounding-volume conversion |
| 5 | 3DTILES-TEST-005 | Multiple content resources |
| 6 | 3DTILES-TEST-006 | Transform composition |
| 7 | 3DTILES-TEST-008 | Implicit tiling and availability |
| 8 | 3DTILES-TEST-007 | Viewer request volumes |
| 9 | 3DTILES-TEST-009 | Metadata and feature identity |
| 10 | 3DTILES-TEST-010 | View-dependent refinement |

Every case must record these evidence classes independently:

1. Normative public specification requirement.
2. Version-pinned ecosystem documentation.
3. Independent black-box observation.
4. CrossJS implementation result.
5. Conformance test result and exact tested revision.
6. Known limitation or unsupported behaviour.

Documentation mapping alone is not observed compatibility. Internal regression tests alone are not independent ecosystem evidence. A compatibility claim requires the relevant independent observations, pinned versions, conformance fixtures and passing results.

## Cross-cutting workstreams proposed for registry reconciliation

These workstreams apply accepted CrossJS architecture rules to Earth; they do not duplicate or replace the architecture migration work:

- **EARTH-ARCH-001 — Six-layer integration and architecture traceability:** map every Earth component, adapter, contract, test and provider to its CrossJS layer, dependency rules, public status and evidence.
- **EARTH-PROVIDER-001 — Provider and resource lifecycle qualification:** qualify the JavaScript baseline and optional WASM/WebGPU provider contracts against capability resolution, ownership, memory domains, resource lifetime, synchronization, transfer and failure semantics.

These IDs are proposed roadmap workstreams until they are explicitly represented in the canonical work registry with dependencies, file scopes and acceptance criteria.

## Definition of done

A milestone is complete only when its own acceptance criteria are met and evidence is recorded at the correct maturity level:

- Architecture and ownership are explicit and traceable to the CrossJS layers.
- Public contracts specify units, CRS, precision, ownership, errors, cancellation and resource lifecycle where applicable.
- Runtime declarations match implemented providers, not merely host APIs.
- The pure-JavaScript baseline works independently of optional providers.
- Focused tests cover observable behaviour, edge cases and failure modes.
- Independent conformance evidence is distinguished from internally authored regression tests.
- Ecosystem compatibility claims are version-pinned and supported by independent observations and conformance results.
- Production qualification includes exact-head CI, packaging, provider availability and lifecycle evidence appropriate to the milestone.
- Documentation distinguishes proposed, contracted, implemented, independently observed, conformance-tested and production-qualified functionality.
- Work registry ownership and parallel file-scope leases are respected.
