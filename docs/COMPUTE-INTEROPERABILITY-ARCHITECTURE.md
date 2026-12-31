# CrossJS compute, data and interoperability architecture

## Status

Architecture proposal and implementation roadmap. This document distinguishes existing CrossJS capabilities from proposed contracts; roadmap items are not implemented merely because they appear here.

## Goal

Evolve `crossjs/util` into a shared, cross-runtime data and compute foundation for scientific computing, machine learning, geospatial processing, visualization and 3D graphics.

CrossJS owns its canonical data types, memory semantics and execution contracts. External libraries and runtimes integrate through adapters; they are not architectural dependencies.

For geospatial interoperability, follow the dedicated [multi-engine geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md). LuciadRIA and CesiumJS are co-primary targets; ArcGIS Maps SDK for JavaScript and D3-geo are explicit additional targets. The geometry/CRS core remains renderer-independent, and each ecosystem retains its own native object and lifecycle semantics.

The primary optimization target is to avoid unnecessary materialization and host/device transfers. A logical array, column, tensor or geometry buffer should retain its identity and storage relationship as it moves through compatible operations. Where a backend cannot access the current memory domain directly, the boundary must be explicit, observable and measurable.

## Existing foundations

The following capabilities already exist in the repository and should be evolved in place:

| Existing capability | Current role | Architectural direction |
| --- | --- | --- |
| `NumericStorage` | Typed-array storage, ownership metadata, views and transferable descriptors | Canonical CPU storage provider and memory contract |
| `NDArray` | Shape/stride/offset-aware numeric arrays | Canonical dense numerical array; `Tensor` composes this contract without creating another storage engine |
| `Column` / `Table` | Nullable numeric columns and mixed-value tabular data | Columnar data and dataframe foundation |
| `util/ml` | ML math, tensor layout helpers, metrics, FFT, `Tensor` facade and `ComputeRegistry` | Numerical/ML operations built on shared dtypes and storage; Tensor is CPU-backed and the registry provides explicit capability matching |
| `util/webgpu` | WebGPU discovery, adapter/device creation and optional Dawn loading | Host integration for the WebGPU compute/render backend |
| `util/gpu` | GPU.js runtime and deterministic CPU mock | Compatibility adapter; not the canonical execution planner |
| Geometry, geodesy and spatial indexes | Ellipsoid metadata, built-in geographic/geocentric CRS definitions, WKT1/WKT2 syntax-tree parsing/serialization, geodetic/geocentric conversion, Mercator and Transverse Mercator, equirectangular projection, UTM helpers, reversible transform pipelines, and planar Quadtree/RTree/PackedRTree indexes | Domain APIs consuming shared buffers and compute contracts; broaden CRS operations, geometry/topology and geodesic algorithms incrementally |
| glTF and graphics integrations | Asset and rendering-related data handling | Interoperability consumers of shared geometry and image buffers |

Do not break existing imports or silently change the current numeric storage layout while introducing these contracts.

## Architectural layers

1. **Core runtime and memory** — allocation, ownership, lifetime, views, transfer, synchronization and capability discovery.
2. **Dtype system** — canonical dtype identifiers, metadata, promotion/casting rules and backend support declarations.
3. **Data model** — dense arrays, tensors, columns/Series, DataFrames, sparse/ragged/labeled arrays, image tensors and geometry buffers.
4. **Math and kernels** — elementwise operations, reductions, linear algebra, statistics, signal processing, geometry kernels and automatic-differentiation primitives.
5. **Compute orchestration** — `ComputeRegistry` capability matching and deterministic selection; follow-on execution planning, batching, fallback policy and profiling.
6. **Acceleration backends** — JavaScript reference kernels, WebAssembly/SIMD, WebGPU compute, WebGL shader workloads and optional Node native providers.
7. **Geometry and spatial** — computational geometry, meshes, CRS, projections, geodesy, spatial indexes and raster operations.
8. **ML interoperability** — tensor/model adapters, inference runtimes, graph interchange and gradient interoperability.
9. **Visualization** — scene, camera, layer, styling and interaction APIs consuming shared geometry and device buffers.
10. **I/O and ecosystem adapters** — Arrow, Parquet, Zarr, GeoJSON, GeoTIFF, glTF and adapters for external numerical, ML and visualization ecosystems.

These are architectural responsibilities, not a requirement to create ten top-level packages. Keep CrossJS's existing four-component source layout; place shared implementation under `src/util` and host-specific bindings under `src/web` or `src/node`.

## Canonical dtype model

Use stable CrossJS dtype identifiers, independent of any one JavaScript typed-array constructor:

- Floating point: `float16`, `bfloat16`, `float32`, `float64`.
- Signed integers: `int8`, `int16`, `int32`, `int64`.
- Unsigned integers: `uint8`, `uint8clamped`, `uint16`, `uint32`, `uint64`.
- Other numeric: `bool`, `complex64`, `complex128`.
- Logical/columnar: `string`, `binary`, `date`, `timestamp`, `categorical`, `null`, `mixed`.

A dtype's existence in the registry does not imply that every storage provider or backend can represent or compute it. Dtype metadata must describe item size where fixed, numeric category, signedness, alignment and nullable/variable-width behavior. Backend capability declarations must state supported dtypes and operations. Casting and promotion must be explicit and tested; never silently coerce BigInt values through Number or complex values into real storage.

The first implementation should preserve the existing `NDARRAY_DTYPES` contract and add new dtypes incrementally. In particular, Float16, bfloat16, complex and 64-bit integer storage need well-defined representations before they are enabled in public array constructors.

## Shared memory and ownership

Represent storage by a provider-neutral descriptor with at least:

- dtype and logical element count;
- shape/strides/offset at the array-view layer;
- memory domain and provider;
- ownership and mutability;
- lifetime/disposal state;
- synchronization requirements;
- copy/transfer policy and provenance where available.

Initial memory domains:

| Domain | Access model | Zero-copy expectations |
| --- | --- | --- |
| CPU typed array / ArrayBuffer | Direct JavaScript view | Native views and compatible typed-array views can share bytes |
| SharedArrayBuffer | Shared CPU memory with host synchronization | Shareable between eligible workers; synchronization is the caller/provider contract |
| WebAssembly memory | Linear memory, whose buffer/view may change after growth | Views can be shared only while valid; refresh after memory growth and respect module ownership |
| WebGPU buffer | Opaque device resource | Share only with APIs that accept the same GPUBuffer; CPU reads require explicit readback |
| WebGL resources | Opaque graphics resources | Rendering/shader interop only where the resource and API permit it; not a general shared-memory abstraction |
| Chunked/remote storage | Lazy partitions or chunks | Share descriptors and fetch/cache chunks; materialization is explicit |

A CPU `TypedArray` view over WASM memory is not automatically safe across memory growth. A GPU buffer is not a typed array and must not pretend to offer synchronous CPU indexing. Device transfers, readbacks and staging allocations must be visible to profiling and copy accounting.

Ownership modes should distinguish owned, borrowed, shared and device-owned resources. Disposal must be deterministic for resources with external lifetimes. Views must not outlive their backing allocation. Copy-on-write is a later optimization and must not be simulated by silently cloning on every view.

## Backend and execution contracts

The execution planner should be independent of any particular backend. A backend advertises:

- stable name and backend kind;
- supported operations and dtypes;
- accepted input/output memory domains;
- device limits and relevant feature flags;
- workload thresholds or cost hints;
- asynchronous/synchronous execution behavior;
- resource ownership and disposal behavior.

Selection considers operation support, dtype, shape/workload size, memory location, device availability, transfer cost and caller constraints. A preferred backend is a preference, not permission to execute an unsupported kernel. A JavaScript reference implementation is the correctness fallback for operations that provide one.

The current `ComputeRegistry` implements deterministic capability matching for operation, dtype and memory domain, with caller preference, priority and registration-order tie-breaking. It starts empty and executes only explicitly registered handlers. It does not initialize providers, implement adaptive cost models or silently retry another backend after execution failure. The next planner should remain deterministic and explainable; introduce adaptive thresholds only after repeatable benchmarks exist. Never select WebGPU solely because it is available if uploading the inputs costs more than the operation.

### Backend responsibilities

- **JavaScript:** universal baseline and correctness reference.
- **WebAssembly:** CPU kernels, SIMD where available, predictable ABI and memory-aware interop.
- **WebGPU:** general GPU compute through compute pipelines and device-resident buffers.
- **WebGL:** graphics and shader-based workloads; retain GPU.js compatibility, but do not make WebGL the primary general-purpose compute interface.
- **Node native:** optional provider selected only when installed/available; no mandatory native dependency or runtime download.

WebGL, WebGPU and WebAssembly are providers behind shared contracts, not feature flags embedded into GIS classes.

## Data types and composition

Build on shared storage rather than create independent buffers for every abstraction:

- `NDArray`: dense N-dimensional numerical view.
- `Tensor`: initial ML-oriented shape/dtype facade over `NDArray` and `NumericStorage`, with view semantics and worker-transfer descriptors. It is CPU-backed; device-resident storage, operation graphs and gradient/autodiff metadata remain future work.
- `Series` / `DataFrame`: typed, nullable columnar data with schema and row semantics.
- `SparseArray` / `SparseTensor`: index/value storage and explicit sparse format (COO first; CSR/CSC as follow-ons).
- `RaggedTensor`: values plus row-splits/offsets.
- `LabeledArray`: NDArray plus named dimensions and coordinate metadata.
- `ImageTensor`: NDArray/Tensor with explicit channel order, color space and spatial metadata.
- `GeometryBuffer`: typed attribute/index buffers with topology, coordinate space and optional device residency.

These are logical data models. They should compose or wrap shared storage; they should not each invent incompatible allocation, transfer and lifetime rules.

## Interoperability boundaries

Adapters are optional, capability-checked and isolated from core dependencies:

| Ecosystem/format | Direction and initial scope |
| --- | --- |
| NumPy | Typed data, dtype/shape/strides and explicit copy policy through Python bridge/host adapter |
| PyTorch | Tensor import/export and model input/output adapters; no dependency on PyTorch |
| TensorFlow.js | Tensor/buffer adapters with explicit disposal and backend constraints |
| ONNX | Model metadata and inference-session adapters; ONNX Runtime remains optional |
| Apache Arrow | Actual Arrow arrays/record batches through a format adapter; distinguish from CrossJS's own descriptors |
| Zarr | Chunked array metadata, codecs and lazy chunk access |
| GeoJSON / GeoTIFF | Geometry/raster conversion into shared spatial and image data models |
| glTF | Geometry, accessor and image buffers connected to shared geometry/image representations |

An adapter must state whether an operation is zero-copy, shared-view, borrowed, converted or copied. A format descriptor is not equivalent to full format compatibility: do not claim Arrow IPC or ONNX execution until the relevant conformance tests exist.

## Visualization integration

Visualization consumes the same logical buffers as compute:

- point clouds and large geometry use typed attribute/index buffers;
- raster/terrain pipelines keep image and elevation data in shared array abstractions;
- filtering, classification and styling can run on CPU or compute backends;
- WebGPU rendering can consume compatible device buffers without CPU round trips;
- WebGL paths use explicit uploads or supported resource interop;
- progressive rendering and chunk streaming operate on storage partitions.

Rendering APIs own graphics resources and synchronization; numerical APIs own logical values and operation semantics. The bridge between them must expose lifetime, format and transfer behavior.

## Non-goals and guardrails

- Do not depend on pymath2, NumPy, PyTorch, TensorFlow.js, ONNX Runtime, Three.js, Cesium, D3 or any other ecosystem as a required runtime dependency.
- Do not claim zero-copy across incompatible memory domains.
- Do not make GPU availability a requirement for correctness.
- Do not add a second NDArray, storage, dtype or execution registry alongside the existing utility foundation.
- Do not move browser or Node host objects into platform-neutral modules.
- Do not make automatic differentiation, distributed scheduling or native addons prerequisites for the initial architecture.

## Milestones

### M0 — Architecture and compatibility map
- Record existing capabilities and ownership boundaries.
- Define dtype, storage, memory-domain and backend contracts.
- Define measurable copy/transfer terminology and compatibility guardrails.
- Acceptance: architecture reviewed against current exports, package layout and Node/browser support.

### M1 — Dtype registry and storage contract
- Introduce canonical dtype metadata without breaking current dtype names.
- Extend storage descriptors with memory-domain/provider metadata and validated ownership/lifetime behavior.
- Add explicit copy/borrow/share tests and structured-clone/worker tests where supported.
- Acceptance: CJS/ESM parity, declarations, dtype/storage contract tests and no regressions in existing NumericStorage/NDArray/Column behavior.

### M2 — Backend registry and deterministic planner
- Register JavaScript reference kernels and capability-described optional providers.
- Match operation, dtype, workload, memory domain and caller constraints.
- Expose explainable selection and explicit fallback behavior.
- Acceptance: deterministic mocked backend tests and benchmark evidence for thresholds.

### M3 — Shared array/tensor and columnar composition
- Unify NDArray/Tensor views and storage identity.
- Add sparse and ragged storage primitives; evolve Table/Column to consume shared dtype metadata.
- Acceptance: shared-view tests, schema/casting tests and no accidental copies in documented view operations.

### M4 — Kernel execution and acceleration
- Move selected array, math, image and geometry kernels behind backend contracts.
- Add WASM SIMD and WebGPU compute providers incrementally; preserve JavaScript reference behavior.
- Keep WebGL primarily in graphics/shader roles.
- Acceptance: cross-backend numerical parity, capability/fallback tests, transfer accounting and reproducible benchmarks.

### M5 — Scientific and ML interoperability
- Add LabeledArray/ImageTensor and adapters for Arrow, Zarr, NumPy, PyTorch, TensorFlow.js and ONNX as optional integrations.
- Add batching, lazy/chunked data paths and gradient/autodiff extension points.
- Acceptance: format/runtime-specific conformance suites and explicit copy/lifetime guarantees.

### M6 — Geometry and visualization convergence
- Connect GeometryBuffer, spatial/raster operations, glTF and visualization to shared storage and device resources.
- Add progressive point-cloud, raster and mesh pipelines.
- Acceptance: CPU/GPU dataflow benchmarks, resource-lifetime tests and browser integration tests.

### M7 — Advanced execution
- Evaluate automatic differentiation, distributed/chunk schedulers, native acceleration and adaptive planning based on real workload evidence.
- Acceptance: opt-in providers, fault/fallback tests, profiling and documented limits.

## Validation strategy

Every public addition requires CJS/ESM parity, TypeScript declarations, API documentation, focused tests and an executable example where appropriate. Performance claims require reproducible benchmarks that report runtime, hardware/backend, data size, warm-up, transfers and allocation behavior. Correctness tests must compare accelerated results with the JavaScript reference implementation within documented dtype-specific tolerances.

Coverage thresholds remain enforced. Do not exclude new core code from coverage to make a milestone pass.
