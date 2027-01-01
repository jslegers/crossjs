# Geospatial compatibility architecture

## Status and intent

This document establishes the architecture baseline for CrossJS geospatial work. It is a design and compatibility roadmap, **not a claim that the listed APIs are implemented**. Existing CrossJS capabilities remain described in the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and the [utility data/math/geometry roadmap](UTIL-DATA-MATH-GEOMETRY-ROADMAP.md).

CrossJS will have a vendor-neutral geospatial core with independent, explicit compatibility facades. **LuciadRIA and CesiumJS are co-primary compatibility targets.** ArcGIS Maps SDK for JavaScript is an additional full GIS target. D3-geo is a focused first-class target for spherical geometry, projections, streaming and geographic path generation.

The machine-readable target/capability matrix is [`conformance/geospatial-compatibility-targets.json`](../conformance/geospatial-compatibility-targets.json).

## Target ecosystems and what they contribute

| Target | Architectural role | Compatibility emphasis |
|---|---|---|
| **LuciadRIA** | Co-primary GIS application framework | Feature/model/store/codec, layers and painters, MVC map/view/controller, raster/elevation/tiles, advanced visualization |
| **CesiumJS** | Co-primary globe and 3D geospatial engine | Ellipsoid/cartographic math, globe and scene, entities/primitives/data sources, terrain/imagery, 3D Tiles, camera and time-dynamic visualization |
| **ArcGIS Maps SDK for JavaScript** | Additional enterprise GIS framework | Map and layer model, MapView/SceneView, FeatureLayer and services, spatial references, query/edit/analysis, raster/vector/OGC/3D layers |
| **D3-geo** | Focused spherical geometry and projection ecosystem | Spherical GeoJSON, projections, adaptive resampling, clipping, streams, geoPath, spherical measurements |
| **LuciadFusion** | Server-side geospatial data management and publication platform | Data catalogues, conversion/ingestion, publication pipelines and service delivery; evaluate client/service adapters before promising API-subset compatibility |
| **LuciadLightspeed** | Java desktop/native GIS SDK and high-performance visualization platform | Desktop map/view lifecycle, layers/models, geometry/CRS, editing and rendering; evaluate a distinct desktop compatibility surface rather than treating it as LuciadRIA |

These are intentionally different targets. Cesium Entity/Primitive/DataSource semantics must not be rewritten as Luciad FeatureLayer semantics; ArcGIS Map is a layer container while MapView/SceneView render and handle interaction; D3-geo is not a map framework at all. The adapters should preserve those distinctions. LuciadFusion is a server-side data-management/publication workflow, while LuciadLightspeed is a Java desktop SDK; neither is a direct equivalent of the browser-oriented LuciadRIA/CesiumJS targets. Their commercial API scope, licensing, host lifecycle and specialist fixtures make them qualification candidates rather than automatic broad-parity commitments.

## Architecture: one core, multiple native facades

```text
                    CrossJS geospatial core
      CRS / datum / ellipsoid / units / transformations
        geodesy / spherical math / geometry / topology
          Feature data / GeoJSON / codecs / stores
       projection / clipping / resampling / geo streams
                          |
             capability-based interoperability
                          |
       +------------------+-------------------+
       |                  |                   |
   LuciadRIA           CesiumJS            ArcGIS Maps SDK
   MVC / Model         Scene / Globe        Map / View
   FeatureLayer        Entity / Primitive   FeatureLayer
   Painter / Controller Terrain / 3D Tiles   Services / Analysis
       |
       +---------------- D3-geo ----------------+
          Projection / Stream / geoPath / Sphere
```

The diagram is conceptual: D3-geo consumes the shared geographic geometry/projection contracts and can also act as an independent rendering/path pipeline. It is not a renderer backend equivalent to Cesium or ArcGIS SceneView.

### Core responsibilities

1. **Coordinate reference and geodesy** — ellipsoids, datums, geographic/geocentric/projected/local references, authority identifiers, WKT, axes, units, vertical references, coordinate epochs, geodetic/geocentric transforms and local tangent frames.
2. **Geometry and topology** — Cartesian 2D/3D and geographic geometry, curves/arcs, robust predicates, intersections, overlay, buffering, validity, triangulation, extrusion and precision policies.
3. **Spherical geometry** — great-circle operations, spherical area/bounds/centroid/containment, interpolation, rotation and explicit sphere-versus-ellipsoid measurement models.
4. **Projection and geographic streams** — forward/inverse projection, projection composition, rotation, adaptive resampling, clipping, antimeridian cutting, streaming transforms and graticules.
5. **Feature/data interoperability** — Feature/FeatureCollection, IDs/properties, stores/cursors/queries, GeoJSON and vendor-format codecs, streaming/paging and OGC service adapters.
6. **Renderer-independent visualization contracts** — optional capabilities for layers, scenes, cameras, picking, styling and time. These contracts must not erase vendor-specific lifecycle or rendering models.
7. **Provider adapters** — terrain/elevation, raster imagery, WMS/WMTS/XYZ, vector tiles/PMTiles, 3D Tiles, point clouds, meshes, LOD, caching and streaming.

Keep implementation under the existing CrossJS utility and host-specific source layout. This architecture does not require a new monolithic GIS package or runtime dependency on any commercial SDK.

## Compatibility rules that matter

### Coordinate systems are data, not assumptions

Every conversion boundary must make the following explicit where relevant: CRS, datum, ellipsoid, axis order, angular/linear units, vertical reference, coordinate epoch and local frame. Never infer a CRS from coordinate magnitude or silently swap latitude/longitude.

Keep ellipsoidal geodesy, spherical geodesy and planar computational geometry distinct. A spherical calculation is not an interchangeable shortcut for an ellipsoidal one; document the selected model and expected error.

### GeoJSON is not one universal geometry convention

At minimum, support separate, named interchange profiles:

- **RFC 7946 GeoJSON** — WGS 84 longitude/latitude coordinates and its defined planar coordinate interpretation and ring conventions.
- **D3-geo spherical GeoJSON semantics** — geographic coordinates interpreted as spherical geometry, with D3's exterior/interior ring winding convention and spherical clipping/projection pipeline.
- **ESRI geometry JSON** — geometry plus SpatialReference metadata such as WKID/WKT and ArcGIS-specific conventions.
- **Vendor-native values** — Luciad shapes/references, Cesium Cartographic/Cartesian3 and ArcGIS geometry/SpatialReference objects.

Do not silently treat these as byte-for-byte or semantic equivalents. D3 documentation explicitly warns that its spherical winding convention differs from RFC 7946; conversion must be deliberate and tested.

### D3-geo compatibility is a core geospatial requirement

The compatibility surface must account for the major D3-geo families, not merely point projection:

- Projections and factories, including forward/inverse behavior, rotation, clipping, precision and adaptive resampling.
- Spherical geometry: area, bounds, centroid, distance, length, interpolation and containment.
- Geographic shapes: circles and graticules.
- Streaming: geoStream and projection stream transforms, preserving polygon/ring/line ordering and state.
- Paths: geoPath output to SVG path strings or Canvas contexts, plus path area, bounds and centroid.
- Projection composition and custom projection extension points.

Preserve public coordinate units and stream contracts exactly as documented for each D3 API. In particular, do not conflate degrees at the public projection API with radians used by specific low-level stream contracts.

## Capability mapping and implementation policy

The JSON matrix maps each capability domain to canonical CrossJS modules and target ecosystems. Its status values distinguish existing foundations from planned compatibility work. A domain being shared by several targets does not imply a common vendor API or completed parity.

Implementation order should be dependency-driven:

1. Coordinate references, ellipsoids, units, WKT/authority handling and reference-aware transformations.
2. Geodesic and spherical primitives, robust geometry predicates and topology.
3. Projection engine, D3-geo stream semantics, clipping, adaptive resampling and path generation.
4. Feature/FeatureCollection, GeoJSON profiles, codecs, stores and query contracts.
5. CesiumJS and LuciadRIA core compatibility facades in parallel where the core supports both.
6. ArcGIS geometry/spatial-reference/data facade and service interoperability.
7. Renderer/provider-specific terrain, imagery, tiles, 3D, interaction and styling adapters.

This order makes the foundational geometry useful to all targets before framework-specific rendering APIs expand. It also avoids making D3-geo's spherical model or either primary framework's object model the canonical CrossJS representation.

## Symbol inventory expansion

The existing LuciadRIA 2026.1.05 seed is the first vendor-specific inventory, not the whole GIS roadmap. The next audit pass should add a CesiumJS symbol inventory at the same level of detail, then ArcGIS Maps SDK for JavaScript, and a focused D3-geo inventory. For each target, capture exact exported names, signatures/overloads, lifecycle and inheritance, runtime requirements, CrossJS facade mappings, behavioral differences and focused tests. Keep each inventory independently versioned; do not compare raw symbol counts as a measure of equivalent capability.

For the implementation sequence, build shared CRS/geodesy/geometry first, then D3-compatible projection and stream primitives, while developing the CesiumJS and LuciadRIA facades in parallel wherever they consume the same core. Add ArcGIS service and view semantics as a separate facade rather than forcing them into either primary framework's model.

## Test and conformance strategy

Use shared numeric/property tests plus ecosystem-specific golden fixtures and facade tests. The fixture corpus must include RFC 7946, D3 spherical polygons and streams, ESRI JSON/WKID/WKT, Cesium Cartographic/Cartesian3/Ellipsoid, and Luciad CoordinateReference/Shape/Feature cases.

Prioritize antimeridian and polar geometries, ring winding and holes, multipolygons, degenerate/near-collinear predicates, sphere-versus-ellipsoid deltas, axis/unit conversions, vertical coordinates, local tangent frames, projection clipping/resampling and stream event ordering.

Node.js ESM/CJS tests cover renderer-independent functionality. Browser and real graphics-context tests are reserved for browser APIs, rendering, terrain/tiles and interaction. Core geometry must remain usable without DOM, WebGL or WebGPU.

Do not mark a compatibility symbol implemented until its signature, behavior, runtime requirements, declarations and focused tests are linked in the traceability inventory.

## Official references

- [LuciadRIA API reference](https://dev.luciad.com/portal/productDocumentation/LuciadRIA/docs/reference/LuciadRIA/index.html)
- [CesiumJS API reference](https://cesium.com/learn/cesiumjs/ref-doc/)
- [ArcGIS Maps SDK for JavaScript API reference](https://developers.arcgis.com/javascript/latest/api-reference/)
- [D3-geo documentation](https://d3js.org/d3-geo)
- [D3-geo projections](https://d3js.org/d3-geo/projection)
- [D3-geo streams](https://d3js.org/d3-geo/stream)
- [D3-geo paths](https://d3js.org/d3-geo/path)
- [D3-geo spherical math](https://d3js.org/d3-geo/math)
