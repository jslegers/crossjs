# LuciadRIA API compatibility

> **Target:** complete LuciadRIA JavaScript/TypeScript public API compatibility, initially baselined against the **2026.1** documentation.
>
> **Planned.** No Luciad-specific implementation is currently shipped by CrossJS. Shared geodesy, spatial indexes, geometry helpers and glTF utilities are foundations, not Luciad API compatibility.

## Scope and compatibility policy

The target is the complete public LuciadRIA API, not merely a small adapter around RIAMap. The inventory includes public modules, classes, interfaces, functions, enums, constructors, overloads, events, factories, model/view/controller contracts, data connectors, visualization capabilities and TypeScript declarations.

Implementation will be clean-room: use the public Luciad documentation and observable API contracts as specifications. Do not copy proprietary source code or make the commercial Luciad runtime a mandatory CrossJS dependency.

CrossJS will keep three layers separate:

1. **CrossJS native geospatial API** — backend-independent features, shapes, coordinate references, layers, views, interaction contracts and rendering abstractions.
2. **LuciadRIA compatibility facade** — recognizable LuciadRIA module paths, names, signatures, lifecycle and behavior, implemented against the native layer.
3. **Backend adapters** — optional Cesium, Three.js, D3, Canvas, WebGL/WebGPU and other renderers. Luciad-compatible API semantics must not be coupled to one rendering backend.

A CrossJS Feature is not automatically a Luciad Feature; a CrossJS layer is not automatically a Luciad Layer; and a geographic shape is not a renderer-specific scene object. Adapters must preserve those semantic boundaries.

## Inventory status

The machine-readable source is [conformance/luciad-api-inventory.json](../conformance/luciad-api-inventory.json). It currently contains a domain-level inventory, not yet a symbol-complete reference scrape. Every row is deliberately **Planned** until its public symbols, signatures, runtime requirements, implementation and focused tests have been mapped.

The next inventory task is to enumerate the complete 2026.1 reference by module and symbol, including inherited members and overloads. Each symbol should eventually link to the official reference page and version, CrossJS compatibility module and exported symbol, implementation status and known behavioral differences, TypeScript declaration, focused unit/parity/runtime tests, browser/Node/device requirements, and upstream version/deprecation notes.

## Capability domains

1. **Core architecture** (luciad.core.mvc) — Model-view-controller contracts, lifecycle, model descriptors, view state, controllers, event and error contracts.
2. **Feature data models** (luciad.model.feature) — FeatureModel, Store, Feature, properties, metadata, querying, filtering, CRUD, observation and streaming.
3. **Raster models** (luciad.model.raster) — RasterImageModel, RasterTileSetModel, raster structures, tile addressing, image decoding and raster metadata.
4. **Elevation and terrain** (luciad.model.elevation) — Elevation models, terrain sampling, tiled elevation, vertical references and terrain integration.
5. **Vector and raster tiles** (luciad.model.tiles) — VectorTileSetModel, RasterTileSetModel, tile structures, LOD, tile caches and model lifecycle.
6. **Geometry and shapes** (luciad.geometry.shapes) — Point, bounds, polyline, polygon, circles, ellipses, arcs, buffers, compound geometries and shape utilities.
7. **Geometry operations** (luciad.geometry.operations) — Intersection, union, difference, containment, distance, simplification and topology operations exposed by LuciadRIA and its geometry package.
8. **Coordinate references and geodesy** (luciad.spatial.references) — CoordinateReference, geodetic and Cartesian references, datums, topocentric references, transformations, projections, units and coordinate formatting.
9. **Map and view** (luciad.view.map) — RIAMap, 2D/3D views, Cartesian/vertical/profile/timeline views, view state, bounds, scale and viewport behavior.
10. **Navigation and camera** (luciad.view.navigation) — MapNavigator, camera configuration, fit/zoom/pan/rotate/tilt, animation and view synchronization.
11. **Layers and layer trees** (luciad.view.layers) — Layer, FeatureLayer, raster/vector/tileset layers, layer groups, visibility, ordering, scale ranges and layer-tree events.
12. **Painting and styling** (luciad.visualization.painters) — FeaturePainter, paint representations, styles, icons, meshes, line/fill styles, PBR materials, labels, decluttering and SLD/SE mapping.
13. **Interaction and controllers** (luciad.interaction.controllers) — Navigation, selection, editing, creation, measurement, snapping, gestures, keyboard/pointer/touch interaction and custom controllers.
14. **Visual analytics** (luciad.visualization.analytics) — Clustering, heat maps, filtering, track/trajectory rendering, temporal simulation, swipe/flicker comparison and dynamic styling.
15. **Vector formats and services** (luciad.formats.vector) — GeoJSON, GML, KML, WFS, OGC filters, custom feature decoders, encoders and stores.
16. **Raster formats and services** (luciad.formats.raster) — WMS, WMTS, georeferenced raster images, GeoTIFF integration, Azure Maps, Bing, HERE, OpenStreetMap and custom raster models.
17. **3D tiles, meshes and point clouds** (luciad.visualization.3d) — 3D Tiles, tiled meshes, point clouds, LAS/LAZ integrations, reality meshes, Draco/WebP/CRN/KTX2 decoding, PBR, shadows and large-scale metadata.
18. **Panoramas and video** (luciad.visualization.panorama) — 360-degree panoramas, panoramic video, terrain integration, measurement and multi-dataset workflows.
19. **Gaussian splatting** (luciad.visualization.gaussian-splatting) — Gaussian splat data models, loading, rendering, styling and integration with map views (2026.1 documentation scope).
20. **Symbology and tactical graphics** (luciad.symbology) — SLD/SE and supported defense symbology, symbol styling, graphics stroking, MGRS grids and NVG exchange where part of the selected LuciadRIA product tier.
21. **TypeScript and module integration** (luciad.integration.typescript) — Public declarations, generic types, module paths, package entry points, build integration and documented API version compatibility.
22. **Events, errors and lifecycle** (luciad.lifecycle.events) — Public event names, event ordering, readiness promises, disposal, cancellation, error types and asynchronous lifecycle behavior.

## Runtime and provider requirements

LuciadRIA is a browser-oriented JavaScript/TypeScript API. Requirements vary by capability: DOM and graphics contexts for interactive views, GPU and driver support for accelerated visualization, network access for remote services, and optional codecs for compressed raster/mesh/point-cloud content. CrossJS should model these as declared capabilities, not assume every renderer or runtime can provide every operation.

LuciadRIA Toolbox and LuciadFusion server APIs are separate product surfaces. They are tracked separately in the machine-readable inventory and must not be silently counted as LuciadRIA core compatibility.

## Relationship to existing CrossJS APIs

| Existing CrossJS foundation | Reuse direction | What it does not establish |
|---|---|---|
| NDArray, NumericStorage, Tensor, Table | Numeric, raster, feature-property and columnar storage | Luciad model/store or Feature API parity |
| geodesy, CRS, projections and transform pipelines | Coordinate-reference and transformation primitives | Full Luciad CoordinateReference, datum and projection semantics |
| Quadtree, RTree, PackedRTree | Spatial query acceleration | Luciad Store/query contracts or geodesic index behavior |
| Geometry and glTF utilities | Shape/mesh conversion and asset I/O | Full Luciad shape, 3D Tiles or painter API |
| WebGPU/WebGL and GPU adapters | Optional rendering/compute providers | Luciad rendering engine or full renderer parity |

## Acceptance gates

- Every public LuciadRIA reference symbol is inventoried and assigned a status.
- Public module paths, names, overloads, constructor behavior, events and TypeScript declarations are mapped.
- Each implemented symbol has focused behavioral tests and relevant runtime/provider coverage.
- Compatibility tests compare documented observable behavior, not proprietary implementation internals.
- Unsupported and version-specific behavior is explicit; no broad Luciad-compatible claim is made from a partial implementation.
- Cross-backend tests prove that the same canonical data can be used through Luciad-compatible, Cesium-compatible, D3 and Three.js surfaces where capabilities overlap.

## Official documentation

- [LuciadRIA documentation](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/documentation.html)
- [LuciadRIA API reference](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/reference/LuciadRIA/)
- [LuciadRIA documentation components](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/components.html)
- [MVC architecture](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/articles/tutorial/architecture/architecture.html)
- [Models introduction](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/articles/tutorial/models/model_introduction.html)
- [Layer introduction](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/articles/tutorial/view/layer_introduction.html)
