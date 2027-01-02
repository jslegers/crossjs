# Earth component architecture

**Status:** Draft · TypeScript contract design · 2027-01-01

Earth is a modular geospatial engine for JavaScript environments. Its public contracts describe observable behaviour and data exchange independently of internal algorithms or execution backends.

This document is a design baseline, not a claim that the listed components are implemented. The component architecture record in `conformance/earth/component-architecture.json` is the machine-readable architecture companion. Focused TypeScript declarations, typed fixtures and decision records are maintained per contract under `conformance/earth/`.

## Design goals

1. Define stable, composable contracts before committing to internal implementations.
2. Keep a complete pure-JavaScript execution path as the correctness baseline.
3. Permit optional WebAssembly and WebGPU implementations behind backend-neutral contracts.
4. Make coordinate reference systems, units, ownership, precision and failure modes explicit.
5. Keep geometry, geodesy, spatial queries, scene composition, rendering and data access independently usable.
6. Make asynchronous work cancellable and resource ownership deterministic.
7. Keep browser-only capabilities optional; core data and numerical operations must remain usable in Node.js and other JavaScript hosts.

## Component model

| Component | Responsibility | Contract boundary |
|---|---|---|
| `core` | Shared numeric, coordinate, bounds, resource and error primitives | Value semantics, units, ownership and validation |
| `geodesy` | Ellipsoids, coordinate reference systems, transforms and projections | Explicit source/target CRS and transformation failure |
| `geometry` | Geometry models, topology and geometry operations | Coordinate dimensions, CRS, validity and immutable/mutable behaviour |
| `discretize` | Curve and boundary approximation under error constraints | Tolerance, subdivision limits and discontinuity handling |
| `tessellate` | Convert supported geometry into renderable mesh data | Winding, holes, indices, attributes and degeneracy policy |
| `spatial` | Bounds, intersection, nearest and spatial-index queries | Query semantics, stable result ordering and update behaviour |
| `scene` | Cameras, views, layers, features and scene state | Update lifecycle, visibility and coordinate-space boundaries |
| `render` | Render graph, draw data, resource lifecycle and backend dispatch | Backend-neutral commands and explicit resource ownership |
| `terrain` | Elevation models, terrain surfaces and tile selection | Sampling, vertical reference, availability and level of detail |
| `io` | Readers, writers, codecs and data-source adapters | Format capability, streaming, cancellation and errors |
| `runtime` | Backend discovery, provider registration and capability resolution | Runtime support distinguished from installed implementation |

The component model is intentionally not a mandatory dependency chain. For example, geodesy and geometry must be usable without creating a scene or renderer.

## Dependency direction

- `core` has no dependency on other Earth components.
- `geodesy` depends on `core`.
- `geometry` depends on `core`, and may use `geodesy` where a transformation is explicitly requested.
- `discretize` depends on `core`, `geometry` and `geodesy`.
- `tessellate` depends on `core` and `geometry`.
- `spatial` depends on `core` and `geometry`.
- `scene` composes geometry, spatial and data-facing contracts without owning their algorithms.
- `render` consumes scene and mesh contracts; it must not redefine geospatial semantics.
- `terrain` composes geodesy, geometry, spatial and IO contracts.
- `io` depends on core data contracts and optional format-specific providers.
- `runtime` resolves providers but must not silently report a host API as an implemented Earth backend.

Cross-component dependencies must be acyclic. Optional acceleration is an implementation detail behind the same observable contract.

## Contract principles

### Coordinates and units

- Angular values use radians internally unless a field explicitly names another unit.
- Linear values carry a declared unit or inherit one from an explicit reference system.
- Coordinate tuples state their dimension and axis order through their CRS or an explicitly named type.
- Geographic longitude wrapping and latitude validity are separate concerns.
- A coordinate without a known CRS must not be silently interpreted as geographic or Cartesian.

### Precision and tolerance

- APIs accepting tolerances document the unit and the space in which the tolerance is measured.
- Algorithms document whether error bounds are absolute, relative or angular.
- Floating-point comparisons use explicit tolerances; exact equality is reserved for identity and discrete metadata.
- CPU reference behaviour defines the acceptance contract for optional accelerated implementations.

### Ownership and mutation

- Inputs are read-only unless mutation is explicitly part of the method contract.
- Results document whether buffers are newly allocated, shared views or transferred resources.
- GPU resources expose deterministic disposal and must not be confused with ordinary typed arrays.
- Reuse and zero-copy are opt-in where aliasing could surprise callers.

### Errors and cancellation

- Invalid input, unsupported operations, unavailable data and backend failures are distinguishable.
- Long-running or asynchronous operations accept an `AbortSignal` where cancellation is meaningful.
- Cancellation is not reported as successful completion.
- Fallback behaviour is explicit; an explicit backend request must not silently change backend unless the method documents that policy.

### Backend neutrality

- Public geometry, geodesy and scene contracts do not expose WebGPU-specific objects.
- Backend capability is the conjunction of host runtime support and a registered Earth provider.
- The JavaScript provider is always the required baseline.
- Accelerated providers must pass the same contract tests and numerical acceptance criteria.

## Draft component boundaries

### Core
Owns common value types, validation, typed buffer views, bounds, colors, identifiers and structured errors. It must not become a dumping ground for domain-specific algorithms.

### Geodesy
Owns ellipsoid definitions, CRS metadata, coordinate transformations, projection forward/inverse operations, and transformation pipelines. Transformations must report unsupported domains rather than manufacturing coordinates.

### Geometry
Owns point, line, ring, polygon and collection models plus geometry-level validation and operations. It distinguishes structural validity from topological validity.

### Discretization
Owns approximation of continuous curves and boundaries into finite coordinate sequences. Its contract makes error tolerance, maximum segment length, recursion/iteration limits and discontinuity policy explicit.

### Tessellation
Owns conversion from supported polygonal or path geometry into indexed mesh data. It reports unsupported or invalid inputs and documents hole, winding and degeneracy handling.

### Spatial
Owns bounding volumes, intersection predicates, spatial indexes and query result semantics. Indexes state whether they are static, incrementally mutable or rebuilt from snapshots.

### Scene
Owns scene composition, camera/view state, layers and feature visibility. It does not own file decoding or backend-specific GPU resources.

### Rendering
Owns backend-neutral render descriptions, render scheduling, resource lifetime and provider dispatch. WebGPU is a provider, not a required dependency of the scene model.

### Terrain
Owns elevation sampling, terrain surface representation, tile addressing and level-of-detail selection. Vertical datum and no-data behaviour must be explicit.

### IO
Owns streaming data sources, parsers, serializers and format capability negotiation. Format support is registered and testable independently.

## Component contract drafts

The first focused contracts are maintained separately so they can be refined without treating the entire architecture as frozen:

- [Core and geodesy contracts](EARTH-CORE-GEODESY-CONTRACTS.md) — CRS-bound coordinates, axis and unit semantics, ellipsoids, transformations and projections.
- [Geometry contracts](EARTH-GEOMETRY-CONTRACTS.md) — geometry models, structural/topological validity, ring semantics, measurements and transformations.
- [Discretization contracts](EARTH-DISCRETIZATION-CONTRACTS.md) — explicit error budgets, segment constraints, discontinuity handling and incomplete-result semantics.
- [Tessellation contracts](EARTH-TESSELLATION-CONTRACTS.md) — polygon fill, winding, typed mesh layout, precision, degeneracy and atomic failure.
- [Spatial contracts](EARTH-SPATIAL-CONTRACTS.md) — conservative bounds, broad-/narrow-phase queries, index snapshots, ordering and completeness.

Their TypeScript declarations and machine-readable decision records live under `conformance/earth/`. These are design artifacts only; they are not exported by the package and are not yet supported public API.

## Scene, terrain and ecosystem boundaries

Scene and terrain are composed from portable contracts rather than vendor-specific object models. The scene contract owns camera/view state, layer lifecycle, visibility and snapshots; terrain contracts own tile and height-grid descriptions, explicit horizontal and vertical references, sample ordering and no-data semantics. Data-provider and feature/raster/elevation abstractions are defined separately from scene composition. These are design contracts, not implemented runtime APIs.

Ecosystem adapters sit outside the Earth core. An adapter may depend on portable Earth contracts and translate an ecosystem's observable public behaviour at the boundary; Earth core components must never depend on an ecosystem SDK. Adapter-specific state, resource handles and lifecycle remain inside the adapter. Compatibility requirements, CrossJS extensions and independent implementation choices must be recorded separately.

Current first-class compatibility candidates are CesiumJS, LuciadRIA, LuciadLightspeed and LuciadFusion. CesiumJS implementation references may be used within their applicable licenses. For Luciad products, compatibility work is limited to public API documentation and black-box observation; implementation code, samples and proprietary assets are not implementation inputs. No compatibility claim follows from documentation alone. LuciadFusion work prioritizes shared, client-consumable data delivery, catalogue and service semantics; server administration, deployment and orchestration are lower priority and must not shape the portable core.

The first shared interchange profile is OGC 3D Tiles 1.1. The current draft maps hierarchy, geometric error, refinement, bounding volumes and multiple content resources into neutral scene-tile contracts. The first pure-JavaScript adapter slice includes injected cancellable content retrieval, fixture-based region conversion, retained local transforms and retained implicit-tiling root metadata. Parent-world × local transform composition is implemented as a pure tested primitive, while automatic ancestor-chain propagation, implicit URI expansion, Morton/level availability indexing and LSB-first bit access are implemented, while subtree JSON/binary parsing and traversal integration remain incomplete; viewer request volumes, metadata/feature identity and renderer-neutral view-dependent refinement remain explicit gaps. The ten planned conformance cases remain planned; no black-box or conformance-tested status is claimed. See [ecosystem adapter profiles](EARTH-ECOSYSTEM-ADAPTER-PROFILES.md), [scene and terrain contracts](EARTH-SCENE-TERRAIN-CONTRACTS.md), and [ecosystem compatibility contracts](EARTH-ECOSYSTEM-COMPATIBILITY.md). The separate transform and implicit-tiling type extensions are in `conformance/earth/scene-tile-transform-contracts.d.ts` and `conformance/earth/implicit-tiling-contracts.d.ts`.

## Implementation sequence

1. Finalise the shared core and geodesy contracts.
2. Implement and test the pure-JavaScript geodesy and geometry baseline.
3. Add discretization, tessellation and spatial contracts.
4. Implement the pure-JavaScript tessellation and spatial baselines against those contracts.
5. Compose scene and terrain models.
6. Define backend-neutral rendering contracts and only then implement optional GPU providers.
7. Add format-specific IO providers as independent milestones.

The order is a dependency-aware starting point, not a requirement to build the entire engine before useful components can ship.

## Open design questions

- Which CRS metadata subset is required for the first stable release?
- Which geometry mutability model offers the clearest ownership guarantees?
- Should coordinate arrays be represented by tuples, typed views, or both?
- Which projection families are required by the first real workflows?
- What are the initial topology validity and repair guarantees?
- Which terrain addressing and vertical-reference model should be the first supported baseline?
- Which render resources are owned by Earth versus supplied by the host application?

These questions should be resolved through small contract drafts and executable tests, not by prematurely freezing implementation details.
