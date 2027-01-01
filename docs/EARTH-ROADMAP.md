# Earth roadmap

Agent-owned implementation track on the shared development lane. Production integration remains subject to the repository's normal review process.

## Product and backend policy

- Product name: **earth**.
- Pure JavaScript is the required correctness baseline.
- WebAssembly may be added as an optional CPU accelerator.
- WebGPU may be added as an optional rendering/compute provider.
- No native C++ runtime or source is part of the package.
- Runtime feature detection alone does not establish that an Earth provider is implemented or available.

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
- [ ] Camera and view contracts.
- [ ] Layer and feature lifecycle.
- [ ] Visibility and coordinate-space semantics.
- [ ] Scene composition tests independent of graphics APIs.

### EARTH-020 — Rendering contracts
- [ ] Backend-neutral render data and resource ownership.
- [ ] Provider registration and capability resolution.
- [ ] JavaScript fallback and deterministic unavailable-provider behaviour.
- [ ] WebGPU provider only after the backend-neutral contract is stable.

### EARTH-030 — Terrain and IO
- [ ] Elevation sample and vertical-reference contracts.
- [ ] Tile addressing and level-of-detail contracts.
- [ ] Streaming source and cancellation contracts.
- [ ] Initial independently testable format adapters.

## Definition of done

- Public contracts are explicit about units, CRS, precision, ownership, errors and cancellation.
- Runtime declarations match implemented providers, not merely host APIs.
- Focused tests cover observable behaviour and edge cases.
- Optional backends pass the same applicable contract tests as the JavaScript baseline.
- Documentation distinguishes proposed, implemented and verified functionality.
- Work registry and parallel file-scope rules are respected.
