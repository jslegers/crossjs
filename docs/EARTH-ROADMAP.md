# Earth roadmap (development lane)

Agent-owned implementation track. Humans approve scope and production merge.

## Naming

- Internal / public product name: **earth**
- Do not export `photon` or `luciad` identifiers

## Backend policy

1. Pure JavaScript reference (required)
2. WebAssembly optional accelerator (same tests)
3. WebGPU optional paint/compute (feature-detected)

No C++ runtime in CrossJS packages.

## Milestones

### EARTH-000 — Scaffold
- [ ] `src/earth` CJS+ESM entry
- [ ] Capability probe
- [ ] Types stub
- [ ] Smoke test
- [ ] Docs linked from research index if required by doc ownership rules

### EARTH-001 — Geodesy core
- [ ] Ellipsoid parameters + geodetic/geocentric helpers aligned with CrossJS util where possible
- [ ] Projection interface + initial set (Mercator, eqcylindrical, azimuthal equidistant, … as needed by discretizer tests)
- [ ] Tests for round-trip tolerances and domain rejection

### EARTH-002 — Discretize
- [ ] Interpolator contract
- [ ] Anti-meridian split
- [ ] Projection border binary search
- [ ] Discontinuity ratio detection
- [ ] Pure-JS tests with generated fixtures

### EARTH-003 — Tessellate
- [ ] Policy matrix (closed / extruded / line / fill)
- [ ] Polygon triangulation reference
- [ ] Extrude helper

### EARTH-010..012 — WebGPU paint
- [ ] Device/adapter bootstrap
- [ ] Line technique
- [ ] Area/mesh/icon techniques
- [ ] Skip-when-no-GPU CI pattern

### EARTH-020+ — Map / terrain / IO
- [ ] Camera and layer order
- [ ] Terrain/tiles as optional
- [ ] IO adapters via CrossJS bytes/image paths

## Definition of done (per milestone)

- Observable acceptance tests on the shared branch
- No weakened tests
- Explicit non-claims (no LuciadRIA compatibility)
- Registry/lease hygiene when working in parallel
