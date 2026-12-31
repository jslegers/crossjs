# Utility component guide

The `util` component contains reusable algorithms, data structures and adapters that are not inherently tied to a browser or Node.js host. Prefer it for shared behavior; keep platform integration in `web` or `node`.

## Install and import

```sh
npm install crossjs
```

Import only the utility group you need:

```js
import { groupBy, flatten } from 'crossjs/util/array';
import { ArrayList, HashMap, HashSet, Stack } from 'crossjs/util/collections';
import { crc32, createZip, readZip } from 'crossjs/util/io';

const grouped = groupBy(
  [{ team: 'core', name: 'Ada' }, { team: 'systems', name: 'Linus' }],
  item => item.team
);

const unique = new HashSet(['red', 'blue', 'red']);
const list = new ArrayList([...unique]);

console.log([...grouped.keys()], list.toArray(), crc32(new Uint8Array([1, 2, 3])));
```

The package also provides aggregate and lazy utility entry points. Prefer focused subpaths for bundle size and clear dependency boundaries; see the package export map and generated API reference for exact names.

## Capability areas

| Area | Current entry points | Typical use |
|---|---|---|
| Arrays and functional helpers | `crossjs/util/array`, `crossjs/util/function` | Transform, group, flatten and compose values |
| Collections | `crossjs/util/collections` | Lists, maps, sets, stacks and ordered collections |
| Bytes and encoding | `crossjs/util/bytes` | Work with byte buffers and binary data |
| Numerical storage and columns | `crossjs/util/storage`, `crossjs/util/column`, `crossjs/util/nd-array` | Share typed backing memory between arrays and nullable columns |
| Geodesy and coordinate references | `crossjs/util/geodesy` | Ellipsoids, CRS metadata, WKT and geodetic/geocentric conversions |
| I/O | `crossjs/util/io` | CSV, ZIP, checksums and supported compression operations |
| Cryptography adapters | `crossjs/util/crypto` | Adapt a host Web Crypto provider without reimplementing primitives |
| Runtime helpers | `crossjs/util/runtime` | VirtualFS, package metadata and selected runtime services |

This table describes the maintained current API surface, not a promise that every capability in a wider scientific-computing roadmap is already implemented.

## Shared numerical storage

`NumericStorage` provides typed backing memory with explicit copy and ownership metadata. `NDArray` and nullable `Column` views can share this storage without copying. Columns keep nullability in a separate mask, so `NaN` remains a valid numeric value. Use `clone()` for independent memory or `toTransferable()` to obtain a structured-clone descriptor and transfer list for worker messaging. Pass that list to the host messaging API yourself.

The foundation does not claim Apache Arrow IPC or table-level CSV adapters; those should be layered on these primitives with separately tested format and zero-copy guarantees.

### Array arithmetic and reductions

```js
import { NDArray } from 'crossjs/util/nd-array';

const values = NDArray.from([[1, 2, 3], [4, 5, 6]], [2, 3]);
const offsets = NDArray.from([10, 20, 30], [3]);

console.log(values.add(offsets).toArray());
// [[11, 22, 33], [14, 25, 36]]
console.log(values.mean()); // 3.5
console.log(values.sum(0).toArray()); // [5, 7, 9]
console.log(values.matmul(NDArray.from([[1], [1], [1]], [3, 1])).toArray()); // [[6], [15]]
```

Arithmetic accepts numeric scalars or another `NDArray`; array operands follow trailing-axis broadcasting rules. Results use `float64` storage so division does not silently truncate integer inputs. `map` and `reduce` traverse logical view order, including transposed and sliced views. `sum(axis)`, `mean(axis)`, `min(axis)` and `max(axis)` reduce one axis and return an `NDArray`; pass `{ keepdims: true }` to retain the reduced dimension. `matmul()` supports rank-2 matrices, including non-contiguous transpose and slice views; batched matrix multiplication and vector promotion are not yet part of this API.

### ML tensor facade

`crossjs/util/ml` exposes an ML-oriented `Tensor` facade over the same `NDArray` and `NumericStorage` primitives. Wrapping an existing `NDArray` is zero-copy by default; `copy()` creates independent storage. Shape, strides, offsets and view semantics are retained, and arithmetic/reductions/matrix multiplication delegate to the shared array implementation.

```js
import { Tensor } from 'crossjs/util/ml';

const input = Tensor.from([[1, 2], [3, 4]], [2, 2]);
const weights = Tensor.from([[2], [3]], [2, 1]);
console.log(input.matmul(weights).toArray()); // [[8], [18]]
console.log(input.transpose().shape); // [2, 2]
```

The initial Tensor contract is CPU-backed and reports `device === 'cpu'`. Its versioned `toTransferable()` descriptor carries dtype, shape, strides, offset and the NumericStorage transfer descriptor for worker messaging. Pass the returned transfer list to the host messaging API yourself. This is not yet a GPU-resident tensor, an autodiff engine, or a PyTorch/TensorFlow/ONNX adapter; those require explicit backend, lifetime and format contracts.

### Capability-aware compute registry

`ComputeRegistry` provides deterministic operation dispatch over explicitly registered providers. A backend declares its supported operations, dtypes and memory domains; selection filters unsupported combinations, then applies caller preference, priority and registration order. It does not initialize GPUs or silently retry another provider after a kernel fails.

```js
import { ComputeRegistry } from 'crossjs/util/ml';

const compute = new ComputeRegistry();
compute.register({
  name: 'javascript',
  kind: 'javascript',
  capabilities: {
    operations: ['scale'],
    dtypes: ['float32'],
    memoryDomains: ['cpu']
  },
  operations: {
    scale: ([value], context) => value * context.options.factor
  }
});

const result = await compute.execute('scale', [4], {
  dtype: 'float32',
  kernelOptions: { factor: 3 }
});
console.log(result); // { backend: 'javascript', result: 12 }
```

The registry starts empty: applications or optional backend adapters register implementations explicitly. An empty dtype capability list means the backend does not constrain dtype; an empty operation list is invalid. The registry is an execution contract, not itself a WebGPU/WASM/native kernel implementation or a cost-based optimizer.

## Columnar tables

`Table` composes named nullable numeric `Column` instances and enforces a consistent row count. Build one from rows or columns, then project, slice, filter, rename or append columns:

```js
import { Table } from 'crossjs/util/table';

const table = Table.fromRows([
  { x: 1, score: 10 },
  { x: 2, score: null },
  { x: 3, score: 30 }
]);

const selected = table.filter(row => row.x > 1).select(['x', 'score']);
console.log(selected.toRows());
```

Column projection and slicing retain shared typed storage when possible. Filtering materializes selected values. Tables now support nullable numeric columns plus primitive string, boolean, bigint and date values. Numeric columns retain typed NumericStorage; other values use value-backed columns. JSON version 2 preserves mixed values and dates. `toCSV()` and `fromCSV()` provide basic delimited text interchange (CSV imports are strings except empty fields, which become null). `toArrowData()` exposes a CrossJS columnar interchange descriptor; it is not Apache Arrow IPC and does not claim zero-copy Arrow buffer compatibility.

## Shared compute and interoperability direction

The utility component is the shared data and numerical foundation for scientific computing, machine learning, geospatial processing and visualization. The target architecture brings together canonical dtypes and storage, arrays and tensors, columnar data, sparse/ragged/labeled structures, geometry buffers, pluggable execution backends and optional ecosystem adapters. It prioritizes shared storage and explicit copy/transfer boundaries so the same logical dataset can move between numerical, GIS, ML and rendering workflows without unnecessary materialization.

The architecture defines JavaScript as the correctness fallback, WebAssembly for CPU/SIMD kernels, WebGPU for general GPU compute, WebGL for graphics/shader workloads and optional Node native providers. A backend registry and deterministic planner will select only supported operations and account for workload size and memory-transfer cost. These are provider contracts, not GIS-specific add-ons.

See the [compute and interoperability architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) for the canonical dtype, memory ownership, backend, adapter and milestone contracts. Treat proposed types and integrations as roadmap areas until corresponding exports, declarations, tests and compatibility guarantees appear in the [API reference](./API.md). In particular, the current Tensor facade is CPU-backed; it is not yet a GPU-resident tensor, autodiff engine or PyTorch/TensorFlow/ONNX adapter. CrossJS columnar descriptors are not Apache Arrow IPC.

## Runnable examples

Start with the platform-independent collection and utility examples:

```sh
node src/util/examples/collections.mjs
node src/util/examples/foundation.mjs
npm run examples:util
```

Runtime-oriented examples cover VirtualFS, snapshots, package installation, crypto/compression and runtime helpers. They have additional constraints documented in the [example index](../examples/README.md).

## Portability and security

- Keep shared algorithms free of Node-only and browser-only globals.
- Inject host capabilities such as Web Crypto or Fetch where the API supports provider injection.
- Importing utilities does not patch global objects.
- Package installation downloads and extracts files; it does not execute downloaded package code.
- A caller-supplied CLI runner is a trust boundary and must enforce its own isolation.
- VirtualFS permission and ownership fields are simulated metadata, not an operating-system security boundary.

## Contribution workflow

- Add shared behavior to the narrowest utility module and preserve the canonical module/export order.
- Keep CommonJS and generated ESM surfaces aligned.
- Update TypeScript declarations and focused tests with public exports.
- Add an executable example for non-trivial public APIs.
- Regenerate API documentation from source JSDoc; never hand-edit generated `API.md`.

## Reference

- [API reference](./API.md)
- [Examples](../examples/README.md)
- [Utility expansion roadmap](../../../docs/UTIL-EXPANSION-ROADMAP.md)
- [Data, math and geometry roadmap](../../../docs/UTIL-DATA-MATH-GEOMETRY-ROADMAP.md)


### Table analytics

groupBy(keys) returns groups in first-seen order as { key, table } entries. aggregate(specs, { by }) computes null-aware count, sum, mean, min and max. Empty numeric groups return null for mean/min/max and zero for sum. sortBy() is stable and defaults to nulls-last ordering. distinct() retains the first row for each key tuple. take() materializes a selection by row indices.

join(other, { on, how }) supports inner, left, right and full outer joins, including duplicate-key matches. Null keys do not match one another. Overlapping non-key columns in the right table receive the _right suffix by default. Joins materialize their result and retain numeric nullable values.


### Mixed-value and interchange support

Mixed-value tables retain numeric typed storage for numeric columns and use value-backed columns for strings, booleans, bigints, dates and heterogeneous primitive values. JSON version 2 stores the column dtype and values. CSV import/export is provided for basic delimited interchange; callers should supply schema conversions after parsing when numeric or boolean inference is required. `toArrowData()` provides a stable CrossJS columnar descriptor for adapter development, not Apache Arrow IPC.

## Geodesy and coordinate reference foundations

The focused `crossjs/util/geodesy` entry provides dependency-free ellipsoid metadata, geographic/geocentric CRS definitions, WKT syntax-tree parsing and serialization, and geodetic/geocentric conversion.

```js
import {
  CRS, geodeticToGeocentric, geocentricToGeodetic, parseWKT
} from 'crossjs/util/geodesy';

const ecef = geodeticToGeocentric([4.3517, 50.8503, 35]);
const geographic = geocentricToGeodetic(ecef);
const definition = parseWKT('GEOGCRS["WGS 84",DATUM["World Geodetic System 1984"]]');
console.log(geographic, definition.type, CRS.WGS84.code);
```

Direct geodetic conversion uses `[longitude, latitude, ellipsoidalHeight]` in degrees by default; pass `{ unit: 'radian' }` for angular radians. `transformCoordinates` instead honors the axis order declared by each CRS: the built-in EPSG:4326 and EPSG:4979 definitions use authority order (latitude, longitude[, height]). Geocentric coordinates are `[x, y, z]` in metres for the built-in definitions. The initial transformation engine supports geographic ↔ geocentric conversions only when datum and ellipsoid definitions match. It does not silently apply datum shifts, projected coordinate operations or grid corrections.

The WKT parser accepts WKT1 and WKT2 CRS root keywords and returns a loss-preserving nested syntax tree. It does not yet resolve arbitrary WKT into executable CRS operations or validate every standard-specific clause. Projection implementations, broad EPSG registry coverage and full PROJ pipeline semantics are follow-on work.


## Spatial indexing

The focused `crossjs/util/quadtree` entry provides a fixed-extent 2D point quadtree for chart hit-testing, viewport filtering and planar GIS workloads. Bounds are `[minX, minY, maxX, maxY]`; coordinates must be finite and lie within the initial extent. Insertions return stable point handles, which can be passed to `remove()`. `query()` returns points within an inclusive rectangle, and `find()` returns the nearest point within an optional radius. The index is planar and does not perform longitude wrapping or geodesic distance calculations.

```js
import { Quadtree } from 'crossjs/util/quadtree';
const index = new Quadtree([0, 0, 100, 100], { capacity: 8 });
const marker = index.add(12, 24, { id: 'marker-1' });
const nearby = index.find(10, 20, 10);
const visible = index.query([0, 0, 50, 50]);
index.remove(marker);
```

## Map projections and coordinate pipelines

The geodesy module also provides ellipsoidal Mercator and Transverse Mercator projections, equirectangular projection, UTM zone helpers, and reversible coordinate pipelines. Geographic inputs use longitude/latitude order in degrees by default; projected outputs are easting/northing in metres. Projection parameters such as central meridian, latitude of origin, scale factor and false offsets are explicit.

```js
import { createUTMProjection, createTransformPipeline } from 'crossjs/util/geodesy';

const utm31 = createUTMProjection(31, { hemisphere: 'north' });
const pipeline = createTransformPipeline([utm31]);
const xy = pipeline.forward([4.3517, 50.8503]);
const lonLat = pipeline.inverse(xy);
```

The supported projection methods are `mercator`, `transverse-mercator` and `equirectangular`. This is a focused projection engine, not a complete EPSG registry or a PROJ replacement; datum-grid shifts, arbitrary WKT operation resolution and other projection families remain outside this stage.


## Dynamic R-tree

The focused `crossjs/util/rtree` entry provides a dynamic R-tree for two-dimensional axis-aligned bounding boxes. Bounds use `[minX, minY, maxX, maxY]`; zero-width and zero-height boxes are valid. Insertions return immutable handles that can be removed later. `search()` returns all intersecting entries, `collides()` short-circuits on the first intersection, `load()` inserts a batch, and `all()` returns every entry. This index is planar and does not apply geographic wrapping or geodesic distance rules.

```js
import { RTree } from 'crossjs/util/rtree';
const index = new RTree({ maxEntries: 9 });
const feature = index.insert([10, 20, 30, 40], { id: 'feature-1' });
const visible = index.search([0, 0, 25, 25]);
index.remove(feature);
```


## Immutable packed R-tree

For datasets that are built once and queried repeatedly, `crossjs/util/packed-rtree` provides an immutable Hilbert-packed R-tree. Construct it from `{ bounds, data }` records; the builder orders entry centers by a 16-bit Hilbert key and packs bounded fan-out levels. Use `search()` and `collides()` for inclusive rectangle intersection queries. Unlike the dynamic `RTree`, this index has no insert, remove or clear operations; rebuild it when the source dataset changes. It remains a planar 2D index.

```js
import { PackedRTree } from 'crossjs/util/packed-rtree';
const index = new PackedRTree([
  { bounds: [10, 20, 30, 40], data: { id: 'a' } },
  { bounds: [50, 60, 70, 80], data: { id: 'b' } }
]);
console.log(index.search([0, 0, 25, 25]));
```

## Spatial indexes

Use the spatial indexes for planar two-dimensional coordinates and axis-aligned bounding boxes. Bounds are inclusive and use the order `[minX, minY, maxX, maxY]`. They do not perform longitude wrapping, coordinate reference-system transforms or geodesic distance calculations; use the geodesy utilities to transform coordinates before indexing when appropriate.

- `Quadtree` indexes points inside a fixed extent and supports rectangular queries and nearest-point lookup.
- `RTree` supports dynamic bounding-box insertion, removal and intersection queries.
- `PackedRTree` builds an immutable, Hilbert-ordered hierarchy from a static batch of bounding boxes. Construct it once and reuse it for repeated queries; rebuild it when the indexed data changes.

```js
import { PackedRTree } from 'crossjs/util/packed-rtree';

const index = new PackedRTree([
  { bounds: [0, 0, 2, 2], data: 'park' },
  { bounds: [5, 5, 8, 8], data: 'station' }
], { maxEntries: 8 });

console.log(index.search([1, 1, 6, 6]).map(entry => entry.data));
// ['park', 'station']
console.log(index.collides([9, 9, 10, 10])); // false
```

The packed index is built by sorting entry centers along a 16-bit Hilbert curve and grouping adjacent entries into a hierarchy. It is optimized for static data, not incremental updates. Search results are returned in tree traversal order, not guaranteed input order.

### Spatial-index validation and benchmarks

The spatial-index parity tests compare R-tree search results with a brute-force inclusive-intersection reference over deterministic generated datasets, exercise dynamic removal after splits, and compare Quadtree point queries with a brute-force filter. Run them with `npm run test:util`. Run the benchmark with `npm run bench:util:spatial` or invoke the script directly.

A standalone build/query benchmark is available at `bench/util/spatial-indexes.mjs`:

```sh
node bench/util/spatial-indexes.mjs
SPATIAL_BENCH_SIZE=50000 SPATIAL_BENCH_QUERIES=5000 node bench/util/spatial-indexes.mjs
```

The benchmark reports build and repeated-query wall-clock times for all three indexes. Results are environment-dependent; use identical Node.js versions, hardware and dataset sizes when comparing runs. The benchmark is diagnostic and does not impose brittle timing thresholds in CI.


### Nearest bounding-box lookup

Both `RTree` and `PackedRTree` expose `nearest(x, y, maxDistance?)`. The method returns the entry whose bounding box has the smallest Euclidean distance from the query point, or `null` when the index is empty or no entry lies within the optional maximum distance. A point inside a box has distance zero. `maxDistance` is measured in the same coordinate units as the indexed bounds. This is a planar point-to-rectangle distance, not a geodesic calculation. The search uses lower-bound distances to prune branches; exact distance ties retain the first candidate encountered by the tree traversal.

```js
import { RTree } from 'crossjs/util/rtree';

const index = new RTree();
index.insert([10, 10, 20, 20], { id: 'parcel-a' });
index.insert([30, 10, 40, 20], { id: 'parcel-b' });

console.log(index.nearest(25, 15)?.data); // closest rectangle
console.log(index.nearest(25, 15, 2)); // null when beyond two coordinate units
```


### K-nearest bounding-box lookup

`RTree` and `PackedRTree` also expose `kNearest(x, y, k, maxDistance?)`. It returns up to `k` entries ordered by Euclidean point-to-bounds distance. `k` must be a non-negative integer; zero returns an empty array. An optional maximum distance filters candidates before ranking. Equal-distance entries are kept in deterministic tree-traversal order; callers should not rely on insertion order for ties. The search visits the closest node bounds first and prunes branches that cannot improve the current result set.

```js
const closest = index.kNearest(25, 15, 5, 100);
console.log(closest.map(entry => entry.data));
```
