# Earth roadmap

Agent-owned implementation track on the shared development lane. Production integration remains subject to the repository's normal review process.

## Product and backend policy

- Product name: **earth**.
- Pure JavaScript is the required correctness baseline.
- WebAssembly may be added as an optional CPU accelerator.
- WebGPU may be added as an optional rendering/compute provider.
- No native C++ runtime or source is part of the package.
- Runtime feature detection alone does not establish that an Earth provider is implemented or available.

## Ecosystem and licensing policy

- CesiumJS, LuciadRIA, LuciadLightspeed and LuciadFusion are first-class compatibility candidates.
- CesiumJS implementation references may be used only within the applicable licenses and notices.
- LuciadRIA, LuciadLightspeed and LuciadFusion are public-documentation and black-box clean-room references only. Do not copy, adapt, translate or import their implementation code, samples or proprietary assets.
- Prioritize capabilities shared by CesiumJS, LuciadRIA and/or LuciadLightspeed. Treat LuciadFusion primarily as a client-consumable data-delivery, catalogue and service source; server administration, deployment and orchestration are lower priority.
- Keep adapters outside Earth core. Adapters depend on portable Earth contracts; core contracts never depend on vendor SDKs.
- Public documentation is candidate evidence only. Compatibility requires independently observed semantics and version-pinned conformance tests.

## Milestones

### EARTH-000 — Contract and package foundation
- [ ] Component architecture draft reviewed for internal consistency.
- [ ] TypeScript contracts cover core, geodesy, geometry, discretization, tessellation, spatial, scene, rendering, terrain, IO and runtime.
- [ ] Runtime capability reporting distinguishes host support from registered providers.
- [ ] CJS and ESM entry points expose matching implemented functionality.
- [ ] Focused contract and runtime tests.

### EARTH-001 — Core and geodesy
- [ ] Core coordinate, bounds, precision and error primitives.
- [ ] Ellipsoid and CRS contracts.
- [ ] Geodetic/cartesian conversion with explicit units and axis conventions.
- [ ] Initial projection set selected from concrete use cases.
- [ ] Round-trip, domain and numerical-tolerance tests.

### EARTH-002 — Geometry and discretization
- [ ] Geometry model and validity contracts.
- [ ] Curve and ring interpolation contracts.
- [ ] Error-bounded subdivision.
- [ ] Anti-meridian and projection-domain discontinuity handling.
- [ ] Independently generated test fixtures.

### EARTH-003 — Tessellation and spatial
- [ ] Polygon triangulation contract and baseline implementation.
- [ ] Hole, winding and degenerate-input policies.
- [ ] Bounds and intersection predicates.
- [ ] Spatial-index query and update contracts.

### EARTH-010 — Scene model
- [x] Draft camera, view, projection and map/screen transformation contracts.
- [x] Draft layer descriptors, layer presentation state and feature/layer lifecycle boundaries.
- [x] Draft atomic scene operations and versioned snapshots.
- [x] Add strict TypeScript usage fixtures for host-neutral scene contracts.
- [ ] Resolve remaining camera-frame, surface-intersection and temporal/scale-range semantics through focused examples.
- [ ] Implement the pure-JavaScript scene model and observable-behaviour tests independently of graphics APIs.

### EARTH-040 — Ecosystem compatibility profiles
- [x] Define neutral, versioned profile types and machine-readable profiles for CesiumJS, LuciadRIA, LuciadLightspeed and LuciadFusion.
- [x] Record the distinct CesiumJS license-permitted and Luciad clean-room policies.
- [x] Map OGC 3D Tiles 1.1 hierarchy, geometric error, refinement, bounding volumes and content payloads across the four ecosystems.
- [x] Record explicit gaps for tile transforms, viewer request volumes, implicit-tile availability, feature metadata and view-dependent refinement.
- [ ] Perform permitted black-box observations and pin exact API/product versions for each mapping.
- [ ] Add independent conformance fixtures for shared capabilities before implementing vendor adapters.
- [ ] Implement the highest-value shared client adapters first; keep Fusion server-only operations deferred.

### EARTH-020 — Rendering contracts
- [ ] Backend-neutral render data and resource ownership.
- [ ] Provider registration and capability resolution.
- [ ] JavaScript fallback and deterministic unavailable-provider behaviour.
- [ ] WebGPU provider only after the backend-neutral contract is stable.

### EARTH-030 — Terrain and IO
- [x] Draft terrain source and height-grid contracts with explicit CRS, vertical units, no-data and sample order.
- [x] Reuse shared tile addressing and tile-matrix contracts.
- [x] Include cancellation and host-neutral streaming boundaries in source contracts.
- [ ] Define terrain sampling, tile availability and view-dependent selection semantics.
- [ ] Implement pure-JavaScript terrain sampling and independently testable format adapters.

## Definition of done

- Public contracts are explicit about units, CRS, precision, ownership, errors and cancellation.
- Runtime declarations match implemented providers, not merely host APIs.
- Focused tests cover observable behaviour and edge cases.
- Optional backends pass the same applicable contract tests as the JavaScript baseline.
- Documentation distinguishes proposed, implemented and verified functionality.
- Work registry and parallel file-scope rules are respected.
