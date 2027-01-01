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
