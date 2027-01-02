# Earth ecosystem adapter compatibility profiles

**Status:** Draft · evidence-led mapping only · 2027-01-02

## Purpose

These profiles map documented ecosystem capabilities onto the neutral Earth contracts. They are planning and test-design artifacts, not compatibility claims and not implementations.

The initial profiles cover CesiumJS, LuciadRIA, LuciadLightspeed and LuciadFusion. The priority is capabilities that can be shared across at least two client ecosystems. Fusion is intentionally scoped to client-consumable data, catalogue and service delivery; it does not drive camera, view or scene-composition design.

## Evidence stages

1. **Public documentation** — a product's public documentation describes a capability.
2. **Black-box observation** — a permitted implementation is exercised through public interfaces and observable outputs.
3. **Contract mapping** — an independently authored Earth contract captures the observed semantics.
4. **Conformance tested** — fixtures verify the adapter's observable mapping.
5. **Implemented** — an independently implemented adapter passes its declared conformance suite.

All entries currently stop at stage 1. No adapter compatibility is claimed.

## Initial priority

| Shared capability | CesiumJS | LuciadRIA | LuciadLightspeed | LuciadFusion |
|---|---|---|---|---|
| CRS and transformations | Candidate | Candidate | Candidate | Indirect data semantics |
| Geometry and features | Candidate | Candidate | Candidate | Candidate service source |
| Raster and imagery | Candidate | Candidate | Candidate | Candidate service source |
| Elevation and terrain | Candidate | Candidate | Candidate | Candidate service source |
| Tile matrices and LOD | Candidate | Candidate | Candidate | Candidate service source |
| Scene tiles and 3D content | Candidate | Candidate | Candidate | Candidate delivery source |
| Point clouds | Candidate | Candidate | Candidate | Candidate delivery source |
| Camera and view | Candidate | Candidate | Candidate | Out of scope |
| Scene and layer composition | Candidate | Candidate | Candidate | Out of scope |
| Metadata and catalogues | Secondary | Secondary | Secondary | Candidate |
| Service discovery | Secondary | Secondary | Secondary | Candidate |

“Candidate” means public documentation indicates relevant functionality; it does not assert equivalent semantics or complete API coverage.

## First shared standards profile: OGC 3D Tiles 1.1

The first cross-ecosystem mapping is the open OGC 3D Tiles 1.1 standard (22-025r4). It covers hierarchical 3D content and point clouds and is documented across CesiumJS, LuciadRIA, LuciadLightspeed and LuciadFusion. The standard defines content delivery and tile hierarchy, not a mandatory visualization algorithm; Earth therefore maps the data contract without inheriting a vendor renderer or internal tile-selection implementation. [OGC 3D Tiles standard](https://www.ogc.org/standards/3DTiles/).

The neutral scene-tile surface is now represented by `EarthSceneTileDescriptor`, `EarthSceneTileContentDescriptor`, `EarthSceneTilePayload` and `EarthSceneTileSource` in `conformance/earth/scene-terrain-contracts.d.ts`. Spatial bounds use the discriminated `EarthSpatialVolume` union. The typed fixture exercises root discovery, child traversal and per-content retrieval. This remains a neutral contract draft; the separate pure-JavaScript OGC adapter helpers are implementation work, not a cross-ecosystem conformance pass.

Initial mappings:

- Tile hierarchy and lazy child loading → `EarthSceneTileDescriptor` and `EarthSceneTileSource.getChildren`.
- Implicit quadtree/octree roots → `EarthImplicitTilingDescriptor` and `EarthImplicitTileSource`; `EarthSubtreeDescriptor` preserves tile/content/child-subtree availability and metadata references. `getChildren` only returns available descendants, including across subtree boundaries.
- Non-negative geometric error in metres → `geometricError` plus explicit `geometricErrorUnit: 'metre'`. Screen-space error remains a view-dependent selection concern.
- `ADD` / `REPLACE` refinement → neutral `add` / `replace`, preserving inherited refinement when omitted.
- Region / oriented box / sphere → CRS-bound `EarthSpatialVolume` variants. Region coordinates require explicit WGS 84, radian and vertical-unit conversion; never treat them as degree-valued coordinates.
- Per-content bounding volumes → `EarthSceneTileContentDescriptor.bounds`, separate from the tile-wide enclosing volume.
- Multiple content resources → separate URI-bearing descriptors and independently retrieved opaque payloads; media type is taken from the response when available, otherwise from declared content metadata.

The OGC specification defines geometric error in metres, additive and replacement refinement, and region, box and sphere bounding volumes. It also defines implicit quadtree/octree tiling and subtree availability. [3D Tiles 1.1 specification](https://docs.ogc.org/cs/22-025r4/22-025r4.html).

**Planned cross-ecosystem observations (not yet executed):**

- Tile hierarchy and lazy child discovery.
- Geometric-error units and separation from screen-space error.
- ADD / REPLACE refinement and inherited child values.
- Region, box and sphere conversion, including CRS, axis order and units.
- Multiple content resources and content-specific bounds.
- Tile transform composition and viewer request volumes.
- Implicit tiling, subtree boundaries and availability.
- Metadata classes, property tables and feature identity.
- View-dependent refinement inputs and outcomes.

The machine-readable profile assigns these cases `3DTILES-TEST-001` through `3DTILES-TEST-010`; each remains `planned` until evidence is collected. Run the same applicable cases against all four ecosystems and keep unsupported behaviours explicit.

### First executable adapter slice

A small pure-JavaScript node normalizer now lives at `src/earth/adapters/ogc-3d-tiles.cjs`. It maps root/child identity, non-negative metre-valued geometric error, ADD/REPLACE refinement inheritance and multiple URI-addressed contents into the neutral scene-tile descriptors. Bounding-volume conversion is an explicit injected function; the adapter does not guess CRS, axis order or units.

The focused adapter tests now cover root/child normalization, inherited refinement, multiple contents, cancellable payload retrieval, response metadata, fixture-based region conversion, delegated sphere/box conversion, world-transform propagation, viewer request-volume mapping/evaluation, metadata entities and feature identity. Implicit subtree JSON and binary parsing now resolves external buffers relative to the subtree resource, validates buffer views and availability, and feeds an availability-aware source for tile discovery, child traversal and content retrieval. These are implementation slices with focused fixtures; no cross-ecosystem compatibility claim is made until the tests execute and independent ecosystem observations are recorded.

The expanded implementation is split by responsibility: `src/earth/adapters/ogc-3d-tiles-subtree.cjs` parses subtree JSON/binary containers; `ogc-3d-tiles-implicit-source.cjs` integrates availability into traversal; and `ogc-3d-tiles-metadata.cjs` normalizes stable content-local feature identities. Focused fixtures live in `test/earth/ogc-3d-tiles-subtree.test.cjs`, `ogc-3d-tiles-implicit-source.test.cjs` and `ogc-3d-tiles-metadata.test.cjs`.

### Content retrieval boundary and spatial-volume fixtures

The adapter now exposes `getContent(tileId, contentId, { signal })`. It resolves relative content URIs against an optional tileset base URL (or a caller-supplied resolver), delegates network access to an injected fetch implementation, forwards cancellation, and returns an opaque `ArrayBuffer` payload with normalized media type, optional content bounds and ETag. HTTP, fetch, body-read, cancellation and missing-media-type failures have distinct error codes. Unknown tile/content identities return `undefined`.

Fixture tests now cover relative URI resolution, content bytes and metadata, response-derived media types, cancellation forwarding, unknown content and failed HTTP responses. The first volume mapper converts OGC region tuples from radians/metres into a supplied three-axis geographic CRS, preserving axis order and anti-meridian wrapping. Sphere and box conversion remains delegated to an explicit Cartesian mapper because their coordinate frame depends on tile transforms and the declared Cartesian CRS. Fixtures cover axis-order conversion, wrapped longitude intervals, and sphere/box mapper delegation. These tests are present in the suite but have not yet been observed passing in CI.

**Remaining gaps before a conformant adapter can be claimed:**

1. Apply composed world transforms to tile/content/viewer volumes and renderer-facing coordinates; matrix-chain propagation is implemented.
2. Integrate viewer request-volume evaluation into a camera-aware request scheduler; the neutral volume and predicate boundary are implemented.
3. Decode binary property-table values and subtree tile/content metadata, beyond preserving their table references.
4. Extract feature-ID sets and per-feature metadata from supported content formats; stable content-local feature identity contracts are in place.
5. Define and test a renderer-neutral view-dependent screen-space-error policy.

These gaps are recorded as `3DTILES-GAP-001` through `3DTILES-GAP-005` in the machine-readable profile. They are intentionally not hidden behind lossy conversions. This mapping is documentation evidence only; black-box observations, version-pinned fixtures and conformance tests are still required for each ecosystem.

## Ecosystem profiles

### CesiumJS

**Reference baseline:** CesiumJS 1.148.1, released 2026-12-02. The official quickstart and API documentation describe camera/view setup, terrain, imagery, vectors and 3D Tiles. CesiumJS implementation and source may be consulted or reused only within the applicable project and third-party license terms. Audit licenses independently for ion services, sample data, assets and transitive dependencies.

First mapping targets:
- CRS, ellipsoid and coordinate conversion semantics.
- Terrain and imagery source boundaries.
- 3D Tiles hierarchy, refinement, bounding volumes and content lifecycle.
- Camera/view state and scene/layer composition.
- Feature selection and metadata access where they map cleanly to Earth feature contracts.

### LuciadRIA

**Reference baseline:** public API reference and product documentation 2026.1.05.

Use only public documentation and black-box observation of public interfaces. Do not use, copy, translate, adapt or import Luciad implementation code, samples or proprietary assets. Do not mechanically mirror Java or TypeScript vendor class hierarchies. Extract observable contracts and express them through independently designed TypeScript interfaces.

First mapping targets:
- Coordinate reference and transformation semantics.
- Feature, raster and elevation models.
- Tile and 3D scene content loading.
- Point-cloud and mesh streaming.
- Camera, map navigation, layer lifecycle and interaction outcomes.

### LuciadLightspeed

**Reference baseline:** public documentation stream 2026.1. The public Java API reference is available; its exact patch/build version must be confirmed before a version-pinned conformance profile is declared.

Use only public API documentation and black-box observations. Do not use, copy, adapt, translate or import its implementation code, samples or proprietary assets. Java API types are evidence about capability and observable behaviour, not a class-by-class TypeScript conversion target.

First mapping targets:
- CRS, geodesy and geometry behaviour.
- Feature and raster model semantics.
- Terrain, tiled content and 3D data.
- Layer/model lifecycle, view and camera semantics.
- Point-cloud and reality-mesh data access.

### LuciadFusion

**Reference baseline:** public documentation stream 2026.1. Its Studio REST API is documented as being exposed by a running server at its local API documentation endpoint; therefore the concrete REST schema/version is instance-specific and must be captured from a declared test server before pinning an adapter.

Fusion is a first-class ecosystem candidate for data delivery and service interoperability, but server-specific functionality is lower priority. Prioritize:
- OGC feature, coverage, map-image and tile services.
- Terrain/elevation and raster/imagery delivery.
- OGC 3D Tiles, I3S, point-cloud and mesh content.
- Resource metadata, catalogue discovery, attribution and availability.
- Protocol and format capability negotiation.

Keep camera, client scene composition, server deployment, Studio administration, authentication, user/role management, monitoring and service orchestration out of the initial Earth adapter profile. LTS, HSPC, ECWP and panoramic services are optional product-specific adapters; they must not dictate Earth core.

## Clean-room and license boundaries

- LuciadRIA, LuciadLightspeed and LuciadFusion: public documentation and black-box observations only. No source, samples, implementation code, proprietary assets or mechanical translations.
- CesiumJS: implementation reference and code reuse are permitted only within applicable licenses. Record exact package/source version and preserve all required notices. Do not assume every Cesium-associated service, asset or dependency has the same license.
- Keep source evidence, observed behaviour, inferred contract, Earth contract, compatibility profile and implementation as separate provenance stages.
- Mark unsupported, ambiguous and lossy mappings explicitly. Never silently coerce CRS, axis order, vertical reference, units, ownership, cancellation or error semantics.

## TypeScript and machine-readable artifacts

- Profile types: `conformance/earth/ecosystem-adapter-profiles.d.ts`
- Typed fixture: `conformance/earth/ecosystem-adapter-profiles.mts`
- Machine-readable profiles: `conformance/earth/ecosystem-adapter-profiles.json`
- Compatibility contracts: `conformance/earth/ecosystem-interoperability-contracts.d.ts` and `conformance/earth/scene-terrain-contracts.d.ts`

These files are design artifacts only. They do not add vendor dependencies or published package exports.
