# Utility data, mathematics and geometry roadmap

## Goal and relationship to the compute architecture

Grow `crossjs/util` into the shared data, numerical and interoperability foundation for scientific computing, machine learning, geospatial processing, data visualization and 3D graphics. This roadmap is subordinate to the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md), which is the canonical source for dtype, memory ownership, backend and execution-planner contracts.

The target is a coherent set of CrossJS-owned data structures and numerical primitives. Staged upstream projects are research references only; they are not required runtime dependencies or architectural authorities. Keep the existing four-component source layout and evolve the current storage/NDArray/Table foundations rather than creating parallel systems.

## Geospatial compatibility targets

The geospatial and geometry work must align with the [multi-engine geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md) and its machine-readable [target matrix](../conformance/geospatial-compatibility-targets.json). LuciadRIA and CesiumJS are co-primary compatibility targets; ArcGIS Maps SDK for JavaScript is an additional GIS target; D3-geo is a focused target for spherical geometry, projections, streams and geographic paths. Do not make any one vendor's object model canonical, and do not reduce these distinct ecosystems to a lowest-common-denominator API.

## Implementation strategy alignment

This roadmap is subordinate to the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md). That architecture is the single source of truth for canonical dtype identifiers, storage and ownership semantics, memory domains, backend capability contracts, execution planning and milestone acceptance criteria. The domain-specific proposals below must fit those contracts rather than define parallel ones.

The preferred sequence is shared infrastructure before specialized features:

1. **Data and memory contracts:** evolve `NumericStorage`, `NDArray`, `Column` and `Table`; define dtype promotion, nullability, ownership, views, lifetime, synchronization and explicit copy/transfer behavior.
2. **Backend contracts:** introduce provider registration and deterministic capability matching before migrating kernels. Keep JavaScript as the reference fallback; select accelerators only when supported and cost-effective.
3. **Composable kernels and structures:** extend numerical math, statistics, signal processing, sparse/ragged data, geometry and spatial operations over the common storage model.
4. **Adapters and interchange:** add optional ecosystem and format adapters at explicit boundaries, documenting conversion, ownership, lifetime, conformance and copy behavior.
5. **Visualization convergence:** allow charting, GIS and 3D rendering to consume shared arrays and geometry buffers; isolate renderer resources and host synchronization.
6. **Advanced execution:** evaluate autodiff, distributed/chunk scheduling, native providers and adaptive planning after foundational contracts and representative workloads are validated.

Do not create a second tensor/NDArray/storage/dtype system to accommodate an upstream project. Existing modules and public imports remain the compatibility baseline. New architectural names are proposals until they are exported, declared, tested and documented in the generated API reference. Optional providers must not become required runtime dependencies.

## Existing foundations to extend

CrossJS already has:
- Iterable and array helpers, including XY-series operations and descriptive statistics.
- ArrayList, HashMap, HashSet, Stack, TreeMap and TreeSet.
- ML/tensor layout helpers, typed-dtype utilities, broadcasting and axis/reduction shape calculations adapted from TensorFlow.js.
- ML metrics, GPU.js 2.24.2, and lazy GPU backend loading.
- CSV, byte, stream and file-adapter utilities.
- `NumericStorage`, `NDArray`, nullable `Column`, indexed `Series` and mixed-value `Table` foundations with explicit views, copies, transfer descriptors and label-aware alignment.
- Dependency-free geodesy foundations: ellipsoid metadata, geographic/geocentric CRS definitions, WKT1/WKT2 syntax-tree parsing/serialization, geodetic/geocentric conversion, Mercator and Transverse Mercator, equirectangular projection, UTM helpers and reversible transform pipelines.
- Planar `Quadtree`, dynamic `RTree` and immutable Hilbert-packed `PackedRTree` spatial indexes.

The next work should consolidate these capabilities rather than introduce parallel APIs with overlapping names or storage models.

## Indexed Series milestone

`Series` is the one-dimensional labelled-data layer over the existing `Column` and `TableIndex` contracts. The implemented subset includes immutable index metadata, positional access (`iloc` / `getAt`), label access (`loc` / `at`), duplicate-label selection, slicing, filtering, mapping, scalar arithmetic, JSON round-tripping and label-aligned Series arithmetic. When complete indexes are equal, duplicate labels align positionally. Otherwise, arithmetic performs an outer label alignment with Cartesian expansion for duplicate matches, preserving left-label order and appending right-only labels. Unmatched labels become `undefined` (the CrossJS missing value), while explicit `null` remains null. Integer division promotes to `float64`.

This is a CrossJS-native labelled Series foundation, not a claim of pandas API parity or a Python pandas bridge. Duplicate-index arithmetic is checked against independently generated pandas 2.2.3 fixtures in `conformance/pandas-series-alignment/`; regenerate them with `python conformance/pandas-series-alignment/generate-reference-fixtures.py` in an environment with pandas installed. Column-key `Table.join()` now preserves source index labels through inner, left, right and full joins, including duplicate-key expansion and right-only rows; this provenance policy is documented separately from pandas merge-index parity. Remaining pandas work includes categorical and timezone-aware extension dtypes, richer index classes, index-based joins, DataFrame/Series interchange, and broader differential conformance.

## Architecture principles

1. **One numerical storage model.** Build a shared N-dimensional array foundation around typed-array backing storage, shape, strides, offsets, dtype, views and explicit ownership. Tensor operations and tabular/plotting adapters should reuse it.
2. **Portable by default.** Core algorithms must run in browser and Node without Node built-ins, DOM globals or eager GPU initialization.
3. **Accelerators are optional.** CPU is the deterministic baseline. GPU.js is loaded lazily through the existing `src/util/gpu.cjs` adapter. Accelerated paths must be behaviorally equivalent within documented floating-point tolerances.
4. **Composable and tree-shakeable.** Keep modules independently importable; avoid a large aggregate bundle for users who need only a spatial index or scale function.
5. **Explicit numerical semantics.** Document dtype promotion, NaN/missing-value behavior, precision, bounds, mutation, view/copy behavior and coordinate reference systems.
6. **Internalize selectively.** Use `vendor/` for pinned upstream source snapshots and review. Move only useful, license-compatible source into the owning `src/util/` modules; retain provenance and license notices. Do not install upstream dependency trees merely to stage source.
7. **No duplicate GPU runtime.** Reuse CrossJS's existing internalized GPU.js 2.24.2. Do not install `@eduardoleao052/gpu` or another GPU.js copy.

## Candidate selection

| Area | Candidate | Decision | Why |
|---|---|---|---|
| Tensor/autograd | [js-pytorch](https://github.com/eduardoleao052/js-pytorch) | **Stage now; selectively internalize** | Offers Tensor, autograd, reductions, broadcasting, matrix multiplication and Adam. Its nested-array storage and GPU-specific code need adaptation; its neural-network layers are not the core target. |
| Array/statistics | [d3-array](https://github.com/d3/d3-array) | **High priority** | Mature aggregation, grouping, binning, quantiles, bisectors, ticks and array transforms directly useful to charting and data analysis. Internalize selected algorithms, not the package namespace wholesale. |
| Matrix algebra | [ml-matrix](https://github.com/mljs/matrix) | **High priority** | Complements elementwise/tensor operations with factorizations, decompositions, solves and matrix statistics. Audit typed storage, algorithms and license before staging. |
| Geometry predicates | [robust-predicates](https://github.com/mourner/robust-predicates) | **High priority** | Robust orientation and incircle predicates are foundational for triangulation, topology and reliable spatial geometry. Small, focused and suitable for selective internalization. |
| Geographic algorithms | [d3-geo](https://github.com/d3/d3-geo) | **High priority** | GeoJSON spherical geometry, projections, clipping, path generation and geographic measurements; valuable for GIS and map plotting. Keep CRS semantics explicit. |
| Spatial indexing | [rbush](https://github.com/mourner/rbush) and [flatbush](https://github.com/mourner/flatbush) | **High priority** | R-tree and static packed spatial index for point/box queries, hit testing, map rendering and GIS. Evaluate one dynamic and one immutable index. |
| Geometry/topology | [martinez-polygon-clipping](https://github.com/w8r/martinez) | **Later** | Polygon intersection/union/difference is useful but should follow robust predicates and geometry model decisions. |
| Advanced geodesics | [GeographicLib](https://github.com/geographiclib/geographiclib-js) | **Later research target** | The focused CRS, conversion and projection foundations are now implemented; accurate ellipsoidal inverse/direct geodesics, area and geodesic-line operations remain separate follow-on work. |

Candidate repositories are research targets, not dependencies or conformance claims. The eight candidates above are pinned as isolated npm research packages under `vendor/` (see `vendor/package.json` and `vendor/manifest.json`). Their exact versions and licences are recorded; npm's lockfile captures the complete transitive dependency closure. Keep them out of CrossJS's production dependency graph. Prefer selective internalization of reviewed source over permanent runtime dependency on the staged packages.

## Domain capability sequence (subordinate to the architecture)

The following sections group candidate work by domain; they are not a competing delivery order. Apply the shared-memory-first sequence above and the milestone gates in the [canonical architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) when scheduling implementation. In particular, automatic differentiation is not a prerequisite for the initial array/tensor foundation.

### 1. Shared array and tensor foundation
- Define a typed N-dimensional array contract: shape, strides, offset, dtype, size, rank and backing storage.
- Support views/slices without copies, reshape, transpose, broadcasting, advanced indexing and safe mutation rules.
- Add dtype promotion and missing-value/NaN policies.
- Adapt selected tensor operations to this storage model; keep upstream snapshots unchanged.
- Treat autodiff as a later extension point after operation semantics and backend contracts stabilize.
- Preserve the existing lazy GPU.js compatibility adapter where useful; it is optional and is not the canonical backend planner.

### 2. General-purpose data structures
- Deque, heap/priority queue, binary search helpers, interval/range structures and sparse vectors/matrices.
- Dynamic and static spatial indexes (R-tree / packed Hilbert R-tree).
- Typed column/table primitives only where they can share the same storage and missing-value semantics.

### 3. Numerical mathematics and data science
- Matrix multiplication, decompositions and linear-system solvers (LU, QR, Cholesky, SVD/eigen where practical).
- Stable statistics: quantiles, covariance/correlation, weighted and online moments, histograms and robust summaries.
- Interpolation, resampling, convolution, FFT and numerical integration.
- Explicit tolerances and deterministic CPU reference tests.

### 4. Geometry and GIS
- **Implemented foundations:** ellipsoid metadata; built-in geographic/geocentric CRS definitions; WKT1/WKT2 syntax-tree parsing and serialization; geodetic/geocentric conversion; ellipsoidal Mercator and Transverse Mercator; equirectangular projection; UTM zone helpers; reversible transform pipelines; and planar Quadtree, RTree and PackedRTree indexes.
- **Remaining work:** broader geometry primitives and topology, robust predicates, point-in-polygon, clipping, triangulation, polygon operations, GeoJSON workflows, spherical measurements and advanced ellipsoidal geodesics.
- Keep coordinate order, units, datum and ellipsoid explicit. Current CRS transformation support is deliberately narrow; do not imply arbitrary EPSG operation resolution, datum-grid shifts or full PROJ pipeline semantics.

### 5. Charting primitives
- Domains, extents, ticks, nice intervals, quantiles, bins, interpolation and continuous/discrete/time scales.
- XY-series utilities that work with typed arrays and views without unnecessary copies.
- Keep rendering and DOM concerns outside `crossjs/util`; expose data and geometry primitives only.

## js-pytorch staging audit

The upstream 0.7.2 source and MIT license are staged under `vendor/js-pytorch/`. No npm package or dependency tree was installed.

Known integration boundaries:
- Upstream `tensor.ts` dynamically requires `@eduardoleao052/gpu` for GPU matrix multiplication. The CrossJS adaptation must instead call the existing lazy `loadGPUJS()` from `src/util/gpu.cjs`.
- Upstream `layers.ts` imports Node `fs` for model persistence. Split persistence into a Node-only adapter; do not make shared tensor/layer imports depend on `fs`.
- The current implementation stores nested vanilla arrays. It should not become a second numerical storage engine. Adapt operations onto the shared typed-array/stride model.
- The package's neural-network layer catalogue and serialization API are optional follow-on work, not a reason to expose all of PyTorch's surface in the general utility namespace.

## Quality gates

- CJS and ESM parity, explicit subpath exports, TypeScript declarations and generated API docs.
- Browser and Node import-graph tests; no eager Node-only imports or GPU initialization.
- Reference CPU implementations for all accelerated algorithms.
- Property-based and differential tests against trusted reference implementations for array, matrix and geometry algorithms.
- Edge cases: empty dimensions, zero-length arrays, NaN/Infinity, integer overflow, degenerate geometries, collinear points, ring orientation, antimeridian and poles.
- Benchmarks for time, allocations and memory; optimize copies and data layout before adding more backends.
- Every internalized upstream component retains provenance, license and a reproducible generation/adaptation path.
