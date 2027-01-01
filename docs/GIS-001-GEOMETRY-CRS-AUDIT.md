# GIS-001: Geometry, CRS and spatial capability audit

**Status:** evidence-backed first draft. This is an inventory of the current public surface, not a production-readiness assessment or a claim of GIS ecosystem parity.

**Machine-readable record:** [conformance/gis-001-geometry-crs-audit.json](../conformance/gis-001-geometry-crs-audit.json)

## Executive finding

CrossJS already has useful **geodesy and coordinate-conversion primitives**, three distinct **two-dimensional spatial-index implementations**, and an internalized **glTF parsing/transformation subset**. Those are meaningful foundations, but they do not yet amount to a general GIS geometry engine, CRS transformation engine, raster stack, desktop/server GIS platform or browser globe framework.

The important architecture boundary is that these capabilities have different semantics:

- Geodesy and projection mathematics are domain behavior.
- WKT and glTF parsing/schema interchange are interoperability behavior.
- The small Cesium-compatible glTF/core helper surface is an ecosystem compatibility facade.
- The spatial indexes are generic planar algorithms; they do not know which CRS or units their coordinates represent.

Do not merge these into one generic “GIS” layer or claim that the presence of a spatial index establishes GeoPandas, Shapely, Luciad or Cesium compatibility.

## 1. Existing implementation

### 1.1 Geodesy and CRS metadata

Public entry point: `crossjs/util/geodesy` (CommonJS and ESM), declared in [types/util-geodesy.d.ts](../types/util-geodesy.d.ts).

Implemented surface:

- Ellipsoids: WGS84, GRS80 and Airy 1830, plus custom ellipsoid definitions with derived flattening and eccentricity values.
- CRS descriptors: geographic and geocentric types, authority/code, datum, ellipsoid, angular or linear units, and axis-order metadata.
- Geodetic/geocentric conversion in both directions, including degree/radian handling.
- Generic WKT syntax-tree parsing and serialization. Current tests exercise representative WKT1 `GEOGCS` and WKT2 `GEOGCRS` structures.
- Mercator, equirectangular and ellipsoidal Transverse Mercator projection functions, with forward/inverse and project/unproject methods.
- UTM projection construction for zones 1–60 and north/south hemispheres.
- Composable forward/inverse transform pipelines.

The built-in CRS constants are WGS84 geographic 2D (EPSG:4326), WGS84 geographic 3D (EPSG:4979) and WGS84 geocentric (EPSG:4978).

**Important boundary:** `transformCoordinates` currently supports identity and geographic↔geocentric conversion. It does not provide general projected-CRS transformation, datum shifts or grid-based operations. The CRS type union contains only geographic and geocentric definitions; a projection object is not yet a full ProjectedCRS definition.

### 1.2 Spatial indexes

Public entry points: `crossjs/util/quadtree`, `crossjs/util/rtree` and `crossjs/util/packed-rtree`, all with CommonJS and ESM exports and shared declarations in [types/util-spatial.d.ts](../types/util-spatial.d.ts).

| Structure | Current behavior | Lifecycle and constraints |
|---|---|---|
| `Quadtree` | Fixed-extent 2D point insertion, removal, rectangular query, nearest-point search and traversal | Mutable; root extent is fixed; finite planar coordinates |
| `RTree` | Dynamic 2D axis-aligned bounding boxes; insert, iterative load, remove, search, collision, nearest and k-nearest | Mutable; removal uses exact entry handles; Euclidean point-to-bounds distance |
| `PackedRTree` | Hilbert-packed static 2D bounding boxes; search, collision, nearest and k-nearest | Immutable after construction; supports degenerate boxes |

These are useful general spatial-index building blocks. They do not perform CRS transformations, geodesic distance, antimeridian wrapping, topology, 3D indexing or temporal indexing. Their numeric coordinates and distance units are caller-defined.

### 1.3 glTF interoperability and Cesium compatibility subset

Public entry point: `crossjs/util/io/gltf`. The current runtime surface includes:

- `addDefaults`, `addPipelineExtras`, `removePipelineExtras`, `updateVersion` and `usesExtension`.
- GLB parsing, buffer iteration, accessor stride/component readers and node transform extraction.
- Bounding-volume JSON construction.
- glTF 1.0, 2.0 and 2.1 schema types and generated extension types, including selected 3D Tiles and geospatial CRS extension schemas.
- A small Cesium-core helper subset: Cartesian3/4, Quaternion, Matrix3/4, component datatypes, WebGL constants, clone and binary/string helpers.

The upstream provenance is Cesium `@cesium/gltf` 0.2.1 under Apache-2.0. Its `@cesium/core` dependency is mapped by [scripts/build-gltf.mjs](../scripts/build-gltf.mjs) to the local [core.mjs](../src/util/io/gltf/core.mjs) implementation. The upstream staging sources and generated runtime bundle must remain distinguishable. The exact non-publishing npm pack dry-run included 83 files from `src/util/io/gltf/upstream/` in a 1,602-file package set. The public declaration imports schema types from that subtree, so excluding it requires first relocating or otherwise preserving those declarations. Package inclusion is not, by itself, proof that the upstream files are loaded at runtime.

**Do not overread the generated types:** extension declarations do not prove runtime conformance for every glTF or 3D Tiles extension. This helper subset is not the full CesiumJS renderer, globe, scene, resource-loading or tileset lifecycle.

## 2. Test evidence

The current relevant suites contain 53 test cases/declarations across six files:

| Suite | Cases | Evidence exercised |
|---|---:|---|
| Geodesy | 15 | CJS/ESM parity, ellipsoid/CRS metadata, geodetic/geocentric conversion, representative WKT1/WKT2 syntax, axis order, projections, UTM and pipelines |
| RTree | 10 | CJS/ESM parity, validation, splits/search/removal, load/clear, nearest and k-nearest against brute force |
| Quadtree | 10 | CJS/ESM parity, fixed extent, duplicate points, query/removal, nearest radius, traversal and collapse |
| PackedRTree | 8 | CJS/ESM parity, Hilbert packing, immutability, empty/degenerate/boundary boxes, nearest and k-nearest against brute force |
| glTF compatibility | 5 | Export surface, component readers, node transforms, GLB v2 parsing and error behavior |
| Cesium core subset | 5 | Datatypes, typed arrays, Cartesian/quaternion primitives, matrices and binary/string helpers |

These tests provide useful behavior evidence, but are not an exhaustive coverage percentage. In particular, they do not establish full WKT semantic conformance, broad projection accuracy across all areas of use, datum-grid behavior, geodesic measurement or runtime support for every generated glTF extension.

## 3. Fit against the expanded target architecture

| Target | What the current implementation contributes | What is still absent |
|---|---|---|
| Shapely / GEOS | Ellipsoid and coordinate primitives; planar spatial indexes | General geometry model, topology, validity, overlay, precision and GEOS behavior |
| Rasterio / GDAL | No direct raster dataset API in this audited surface | Raster bands/windows, drivers, masks, nodata, metadata and reprojection workflows |
| xarray | No direct labeled multidimensional data API here | Named dimensions, coordinates, alignment, lazy/chunked execution and NetCDF/Zarr workflows |
| LuciadFusion | No server-side GIS workflow | Catalogue, conversion, publication, service delivery and lifecycle |
| LuciadLightspeed | No Java desktop GIS host | Desktop view/layer lifecycle, editing, rendering and native SDK workflows |
| LuciadRIA / CesiumJS | Small glTF helper and Cesium-core compatibility surface | Browser map/globe, scene, layer, interaction, data-source and rendering semantics |
| Turf.js / D3-geo | A small projection subset | Turf operation surface and D3-geo spherical stream/projection semantics |

These profiles should remain separate. The fact that CrossJS can parse glTF or index 2D boxes is not evidence that it can host a Cesium scene, publish a LuciadFusion service or reproduce a LuciadLightspeed desktop workflow.

## 4. Candidate ownership in the six-layer architecture

This is a **proposed ownership mapping**, not permission to move files yet.

- **Domain:** ellipsoid/geodetic mathematics, CRS-aware coordinate operations, projection semantics and spatial-index algorithms.
- **Interoperability:** WKT parsing/serialization, GLB parsing and glTF schema/extension interchange.
- **Ecosystems:** explicitly named Cesium-compatible glTF/core helper facades where public Cesium behavior is the compatibility target.
- **Foundation:** only genuinely shared value contracts (coordinate tuples, bounds, axis order, units, errors) after they are specified independently of GIS meaning.
- **Env:** future host/runtime/GPU-specific providers only; no such provider is required to describe the current CPU geodesy and index behavior.
- **Shared:** only small layerless utilities; do not put CRS or geometry semantics here merely because multiple layers use them.

The current `src/util` monolith is a legacy location, not a layer assignment. WKT and projection behavior should not be mechanically moved together just because they currently share a file.

## 5. Contract questions before migration

1. **CRS identity:** how are authority/code, datum, ellipsoid and axis order represented and compared? Is an authority/code match sufficient when metadata conflicts?
2. **Dimensions and units:** how are 2D, 3D and higher-dimensional coordinates, axis order, angular units, linear units and height semantics made explicit?
3. **Projected CRS:** how is a projected CRS represented separately from a projection function and its parameters?
4. **Coordinate operations:** how are datum grids, area of use, accuracy, coordinate epoch, operation selection and missing-grid failures represented?
5. **Measurement:** which APIs are planar and which are geodesic? No operation should silently switch metric.
6. **Spatial indexes:** are bounds always raw planar coordinates, or is a separately named CRS-aware adapter required? What are boundary-touch, degenerate-box, duplicate and tie-order guarantees?
7. **WKT:** does compatibility promise syntax-tree preservation only, or semantic normalization and canonicalization?
8. **glTF:** which versions and extensions have runtime conformance fixtures, as opposed to generated type declarations only?

## 6. Recommended migration sequence

1. Agree the coordinate/CRS, geometry, bounds and spatial-index contracts before moving source.
2. Split the current geodesy surface conceptually into domain coordinate/projection behavior and interoperability WKT parsing/serialization.
3. Keep spatial indexes CRS-agnostic unless a separately named CRS-aware adapter contract is approved.
4. Split glTF format/schema interoperability from the explicit Cesium-compatible facade and internal core helper subset.
5. Add projected CRS and coordinate-operation capabilities only after datum, axis, unit, accuracy, grid and error semantics are agreed.
6. Add differential fixtures for selected Shapely/GEOS, PROJ/GDAL, Turf.js and D3-geo workflows only where the intended contract is precise.
7. Do not relocate source wholesale until the top-down contracts and bottom-up inventory converge.

## Evidence files

- [Geodesy implementation](../src/util/geodesy.cjs) and [geodesy declarations](../types/util-geodesy.d.ts)
- [RTree](../src/util/rtree.cjs), [Quadtree](../src/util/quadtree.cjs), [PackedRTree](../src/util/packed-rtree.cjs) and [spatial declarations](../types/util-spatial.d.ts)
- [glTF public declarations](../src/util/io/gltf/index.d.ts), [Cesium helper subset](../src/util/io/gltf/core.mjs), [upstream provenance](../src/util/io/gltf/upstream/UPSTREAM_PACKAGE.json) and [internalization build script](../scripts/build-gltf.mjs)
- [Geodesy tests](../test/util/geodesy.test.mjs), [RTree tests](../test/util/rtree.test.mjs), [Quadtree tests](../test/util/quadtree.test.mjs), [PackedRTree tests](../test/util/packed-rtree.test.mjs), [glTF compatibility tests](../test/io/gltf-compat.test.mjs) and [glTF core tests](../test/io/gltf-core.test.mjs)
