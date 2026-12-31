# LuciadRIA symbol inventory (2026.1.05)

> **Status: seeded inventory, not complete API parity.** LuciadRIA is one of two co-primary framework targets; see the [multi-engine geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md) for the corresponding CesiumJS, ArcGIS and D3-geo strategy. This first pass records 400 public symbol names across 14 module paths from the official LuciadRIA 2026.1.05 module tree. It does not claim that signatures, overloads, inherited members, or every alphabetical reference entry have been reconciled.

## Source and version pin

- API reference index: https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/reference/LuciadRIA/index.html
- Module tree: https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/reference/LuciadRIA/tree.html
- Release notes: https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/releasenotes.html
- Baseline: **LuciadRIA 2026.1.05**, observed in the official API reference and release notes on 2026-12-31.

The machine-readable inventory is [conformance/luciad-api-symbol-inventory.json](../conformance/luciad-api-symbol-inventory.json). It is the working symbol-level source of truth for this audit. The existing domain inventory remains the high-level capability map.

## First-pass coverage

| Measure | Current value |
|---|---:|
| Module paths enumerated | 14 |
| Symbol names recorded | 400 |
| Signature/overload extraction | 0% |
| CrossJS implementation mappings | 0 |
| Focused parity-test mappings | 0 |

The initial tranche emphasizes foundations for the compatibility facade: geodesy, geometry and topology, codecs, feature/store models, coordinate references and transformations, controllers, map/layer APIs, feature painters, tile layers and styling.

## Module coverage

- **@luciad/ria/geodesy** — 8 names; Geodesy and geodesy factories.
- **@luciad/ria/geometry/mesh** — 4 names; 3D mesh construction.
- **@luciad/ria/geometry** — 6 names; Topology primitives and intersections.
- **@luciad/ria/model/codec** — 10 names; Feature codecs and encoding contracts.
- **@luciad/ria/model/feature** — 8 names; Feature values, models and property access.
- **@luciad/ria/model/store** — 25 names; Cursors, stores, queries, WFS and transactions.
- **@luciad/ria/reference** — 21 names; Coordinate references, axes and reference factories.
- **@luciad/ria/shape** — 52 names; Shapes, shape types and shape factories.
- **@luciad/ria/transformation** — 21 names; Affine and reference-aware coordinate transformations.
- **@luciad/ria/view/controller** — 49 names; Map controllers and interaction lifecycle.
- **@luciad/ria/view/feature** — 26 names; Feature layers, painters and feature transformations.
- **@luciad/ria/view/tileset** — 22 names; Raster and 3D tile layers, tile loading and attribution.
- **@luciad/ria/view/style** — 89 names; Style primitives, labels, PBR and complex line patterns.
- **@luciad/ria/view** — 59 names; Map, RIAMap, camera/navigation and layer tree contracts.

## Required next passes

1. Reconcile this seed against the complete official alphabetical list and module tree, including remaining raster, elevation, vector-tile, point-cloud, panorama, Gaussian-splatting, OGC, symbology and utility modules.
2. Open each symbol reference page and extract kind, exact signature, constructors, accessors, methods, overloads, events, Since, deprecation and inheritance metadata.
3. Map each symbol to a CrossJS-native primitive or a Luciad compatibility facade export. Keep the renderer backend as a separate adapter.
4. Link focused unit tests, TypeScript declaration tests, Node import tests and browser/device tests as applicable.
5. Record known behavioral differences and host/provider requirements. A symbol stays Planned until implementation and focused evidence exist.

## Version-sensitive notes

LuciadRIA 2026.1 changes the Store contract: Store is an abstract class; operation methods are declared consistently and capability is queried with isOperationSupported(operation); query is always supported. The 2026.1 release also adds WFS-T support, GML feature encoding, Mapbox Vector Tiles (TileJSON/PMTiles) and a map-wide point budget through RIAMap.performanceHints.maxPointCount. The 2026.1.05 patch adds paged WFS queries. These are explicit inventory requirements, not assumptions inferred from older references.

## Scope boundaries

- LuciadRIA Toolbox is a separate product surface.
- LuciadFusion server APIs are separate from the browser-side LuciadRIA API.
- Third-party ria-geometry and ria-milsym packages are external product surfaces; their complete internals are not included in this first-pass module set.
- Shared CrossJS geodesy, spatial indexes, geometry utilities and glTF support are foundations only. They do not establish Luciad symbol compatibility.
