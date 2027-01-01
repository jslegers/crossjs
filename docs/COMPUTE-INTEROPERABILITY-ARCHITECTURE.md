# CrossJS compute, data and interoperability architecture

## Status

Living architecture and implementation roadmap. The implementation snapshot below records the current, tested foundations; later roadmap items remain proposals until their contracts, implementations and conformance evidence exist. The shared method for designing contracts across all CrossJS components and hierarchy levels is documented in the [contract design procedure](CONTRACT-DESIGN-PROCEDURE.md). See [the implementation inventory](IMPLEMENTATION-INVENTORY.md) for a broader repository-wide index and [the audit/testing strategy](AUDIT-AND-TESTING-STRATEGY.md) for evidence scope and limitations.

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
| `Column` / `Series` / `Table` | Nullable columns, indexed one-dimensional values and mixed-value tabular data | Shared columnar data and dataframe foundation; Series alignment is a CrossJS-native subset, not pandas parity |
| `util/ml` | ML math, tensor layout helpers, metrics, FFT, `Tensor` facade and `ComputeRegistry` | Numerical/ML operations built on shared dtypes and storage; Tensor is CPU-backed and the registry provides explicit capability matching |
| `util/webgpu` | WebGPU discovery, adapter/device creation and optional Dawn loading | Host integration for the WebGPU compute/render backend |
| `util/gpu` | GPU.js runtime and deterministic CPU mock | Compatibility adapter; not the canonical execution planner |
| Geometry, geodesy and spatial indexes | Ellipsoid metadata, built-in geographic/geocentric CRS definitions, WKT1/WKT2 syntax-tree parsing/serialization, geodetic/geocentric conversion, Mercator and Transverse Mercator, equirectangular projection, UTM helpers, reversible transform pipelines, and planar Quadtree/RTree/PackedRTree indexes | Domain APIs consuming shared buffers and compute contracts; broaden CRS operations, geometry/topology and geodesic algorithms incrementally |
| glTF and graphics integrations | Asset and rendering-related data handling | Interoperability consumers of shared geometry and image buffers |

Do not break existing imports or silently change the current numeric storage layout while introducing these contracts.

## Implementation status snapshot

This table is a conservative snapshot of the architectural layers. It describes only the behavior supported by current code and tests; it is not an ecosystem-wide compatibility score.

| Layer | Implemented foundation | Status | Current boundary |
| --- | --- | --- | --- |
| Data and memory | Canonical dtype metadata, NumericStorage, NDArray, Tensor facade, nullable Column/Series/Table and TableIndex | **Implemented subset** | CPU/host storage is authoritative. Dtype registration does not imply every dtype/backend combination; complete pandas/NumPy semantics are not claimed. |
| Numerical compute | ML/numerical helpers, FFT and deterministic ComputeRegistry capability matching | **Partial** | Registry starts empty and dispatches explicitly registered handlers; no adaptive planner, complete linear algebra suite or automatic differentiation claim. |
| ML interoperability | Tensor interchange descriptors, worker transfer tests and CPU Transformers.js adapter | **Partial** | No DLPack, Python buffer protocol, GPU tensor exchange, model training or framework operator parity. |
| Columnar interoperability | Primitive Arrow-compatible buffer-table descriptors, chunked/record-batch descriptor forms, Arrow JS and PyArrow conformance | **Partial** | No Arrow IPC/Flight/C Data Interface, dictionary or nested/extension types; no cross-language zero-copy guarantee. |
| Domain adapters | Geodesy/CRS/projections, planar spatial indexes, glTF and graphics integrations | **Implemented subsets / experimental providers** | Not full GIS engine compatibility, full topology or universal renderer/device interop. |
| Acceleration | WebGPU host integration and GPU.js compatibility adapter | **Experimental** | No universal backend planner or guarantee that GPU execution is faster; CPU correctness remains the baseline. |

### Evidence and status discipline

- The [implementation inventory](IMPLEMENTATION-INVENTORY.md) names the principal source and test locations for each implemented area.
- The [ecosystem matrix](../conformance/interoperability-ecosystems.json) is authoritative for external ecosystem maturity and tested subsets.
- The [audit catalog](../conformance/audit-catalog.json) defines the scope and non-claims of structural audits.
- A reference fixture is independent evidence for the recorded fixture cases, not a live runtime bridge.
- A passing export-name audit establishes structural symbol parity only; it does not establish semantic or behavioral parity.
- A passing browser-conditioned probe executed in Node is not evidence from a real browser.
- A passing runtime test is scoped to the exact runtime/version and test cases that ran.

## Four shared interoperability layers

CrossJS should organize its public architecture around four layers. The ten implementation responsibilities below are internal concerns within these layers, not ten separate product silos.

1. **Data layer** — typed arrays, canonical dtypes, `NumericStorage`, `NDArray`, tensors, sparse/ragged/labeled arrays, columns, DataFrames, memory views, ownership/lifetime and zero-copy interchange where memory domains genuinely permit it.
2. **Numerical compute layer** — elementwise kernels, reductions, broadcasting, linear algebra, statistics, signal processing, geometry kernels, automatic differentiation, compute orchestration and CPU/WASM/WebGPU/optional native execution providers.
3. **ML interoperability layer** — tensor and device-memory adapters, model inputs/outputs, embeddings, tokenization, inference pipelines, graph/model-format interchange, gradient boundaries and optional external runtimes.
4. **Domain adapters** — geospatial and geometry, scientific computing, tabular analytics, visualization, image/raster processing, 3D graphics and other domain-specific formats/services.

The implementation responsibilities map into those four layers as follows:

- **Core runtime and memory:** allocation, ownership, lifetime, views, transfer, synchronization and capability discovery.
- **Dtype and data models:** canonical dtype identifiers, promotion/casting, dense/sparse/ragged/labeled arrays, tensors, Series/DataFrames, image tensors and geometry buffers.
- **Math and kernels:** elementwise operations, reductions, linear algebra, statistics, signal processing, geometry kernels and autodiff primitives.
- **Compute orchestration and acceleration:** `ComputeRegistry`, deterministic selection, batching, fallback, profiling, JavaScript reference kernels, WebAssembly/SIMD, WebGPU and optional Node native providers.
- **Domain and I/O adapters:** CRS/projections/geodesy, geometry/topology, raster/terrain, scenes/rendering, Arrow/Parquet/Zarr, GeoJSON/GeoTIFF/glTF and ecosystem-specific facades.

These are architectural responsibilities, not a requirement to create top-level packages for every ecosystem. Keep CrossJS's existing four-component source layout; place shared implementation under `src/util` and host-specific bindings under `src/web` or `src/node`.

## Ecosystem compatibility targets and maturity

The machine-readable target matrix is [`conformance/interoperability-ecosystems.json`](../conformance/interoperability-ecosystems.json). It records what kind of interoperability is intended and whether it is implemented, partial, experimental, optional or planned. Being listed as a target does not imply API parity.

| Ecosystem | Primary interoperability surface | Boundary and intent |
| --- | --- | --- |
| Transformers.js | Tensor inputs/outputs, embeddings, tokenization, inference pipelines, browser/Node execution | Exchange compatible tensors and model inputs/outputs; use Transformers.js as an optional inference runtime rather than reimplementing its model zoo or tokenizer ecosystem. |
| PyTorch | Tensor import/export, dtype/shape/stride, device-aware exchange, model input/output conventions | Interchange with CPU and accelerator tensors through explicit bridges; do not claim PyTorch operator, autograd or module parity. |
| NumPy | ndarray shape, dtype, strides, views, broadcasting and numerical operations | Match selected array semantics and provide explicit Python/host-bridge interchange; preserve copy/borrow/share guarantees. |
| pandas | Series/DataFrame, indexes, nullable values, extension dtypes and columnar interchange | Preserve index, missing-value, categorical, timezone and schema semantics across conversions; do not reduce pandas to an unindexed table. |
| SciPy | Sparse matrices, scientific algorithms, optimization, signal processing and spatial structures | Reuse shared arrays and interchange formats; selected API-compatible numerical subsets may be added where justified. |
| scikit-learn | Estimator input/output conventions, feature matrices, preprocessing and model interchange | Focus on array/dataframe inputs and interoperable inference artifacts; no wholesale estimator reimplementation. |
| Polars | DataFrame/Series, lazy plans, expressions and Arrow-backed interchange | Prefer Arrow/columnar interchange and explicit eager/lazy boundaries; avoid unnecessary row-wise materialization. |
| Apache Arrow | Arrays, chunked arrays, record batches, schemas, IPC and C Data Interface | Prioritize real format and memory interoperability, including ownership and zero-copy where layout and lifetime allow. |
| ONNX Runtime | Model metadata, tensors, sessions, execution providers and inference | Optional runtime adapter; CrossJS should map inputs/outputs and capabilities, not recreate ONNX Runtime. |
| WebGPU compute | GPU buffers, tensor layouts, compute pipelines and synchronization | Optional host/backend provider; expose device residency and readback costs, and retain CPU correctness fallback. |
| D3-geo / GIS targets | Spherical geometry, projections, CRS, features, spatial data and renderer adapters | Domain adapters over shared data and compute layers; see the [geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md). |

### Compatibility maturity vocabulary

- **Native CrossJS:** functionality implemented and maintained directly in CrossJS.
- **API-compatible subset:** selected public API behavior is intentionally matched and covered by compatibility tests; this is not full upstream parity.
- **Data-format/memory interoperability:** data can be exchanged with documented schema, dtype, layout, ownership and copy semantics, without claiming API compatibility.
- **Optional external-runtime adapter:** integration delegates selected work to an independently installed or host-provided runtime; it is not a mandatory dependency.
- **Planned:** architecture and target are recorded, but implementation and compatibility are not yet claimed.

Every adapter must state its maturity per capability. A single ecosystem may have native CrossJS data structures, an API-compatible subset, format interchange and an optional runtime adapter at the same time. Do not assign one blanket compatibility badge to an entire ecosystem.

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
- `Series` / `DataFrame`: typed, nullable columnar data with schema and row semantics. The initial CrossJS `Series` composes `Column` and `TableIndex`; arithmetic handles identical duplicate indexes positionally and otherwise uses outer alignment with Cartesian duplicate matches. This is a tested CrossJS-native subset, not pandas API parity.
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
| Apache Arrow | Dependency-free primitive Arrow buffer layouts plus chunked columns and record-batch descriptors via `Table.toArrow*Buffers()`; no IPC, C Data Interface, dictionary encoding or nested types yet. See [Arrow interoperability contract](./ARROW-INTEROPERABILITY.md). |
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

- Do not depend on pymath2, NumPy, PyTorch, TensorFlow.js, ONNX Runtime, Three.js, Cesium, LuciadRIA, D3 or any other ecosystem as a required runtime dependency.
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

### M4a — Canonical columnar interchange baseline
- Stabilize primitive Arrow-compatible schema and buffer layouts for numeric, boolean, UTF-8, timestamp and BigInt columns.
- Make null validity, sliced offsets, borrowed views and materialization explicit.
- Keep Arrow IPC, C Data Interface, chunking, dictionaries and nested types outside this initial subset.
- Acceptance: independent layout tests, CJS/ESM parity, malformed-buffer validation and documented lifetime/copy semantics. See [Arrow interoperability contract](./ARROW-INTEROPERABILITY.md).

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


## Canonical dtype and memory contract

The shared data layer uses one dtype registry across numerical storage, multidimensional arrays and numeric columns. Host and shared memory domains, ownership, read-only state, contiguity and alignment are explicit metadata rather than assumptions. See [DATA-MEMORY-CONTRACT.md](DATA-MEMORY-CONTRACT.md) for the contract and its current limitations.

## Tensor interchange descriptor (implemented)

The existing `util/ml` `Tensor` facade composes `NDArray` and `NumericStorage`; it does not introduce a second storage engine. Its version-1 `crossjs.tensor` interchange descriptor preserves:

- canonical CrossJS dtype, shape, element strides and element offset;
- read-only state and the underlying transferable NumericStorage descriptor;
- a layout summary with memory domain, ownership, contiguity, byte offset and byte strides.

Use `Tensor.toInterchange()` / `Tensor.fromInterchange()` for the provider-neutral interchange naming, or the existing `toTransferable()` / `fromTransferable()` methods. The two method pairs currently share the same version-1 descriptor and transfer-list behavior. A descriptor can represent transposed, sliced, broadcast and other strided views without pretending that their logical values occupy a contiguous span. The storage descriptor carries the actual buffer span; shape/strides/offset describe the logical view.

This is a CPU host/shared-memory contract, not DLPack, NumPy's Python buffer protocol, PyTorch device interoperability or an Apache Arrow tensor extension. It does not expose a raw native pointer or imply zero-copy across languages, processes or devices. External adapters must map byte order, dtype support, device residency, lifetime, mutability and copy/transfer semantics explicitly. Device tensors require a separate provider-specific descriptor and synchronization contract.

## Independent tensor layout conformance

The first external reference suite lives in `conformance/tensor-interchange/`. Its checked-in fixtures were captured from NumPy 2.3.5 and PyTorch 2.10.0+cpu using their actual CPU array/tensor objects. The dependency-free Node tests compare CrossJS against those independently produced shape, element-stride, storage-offset, contiguity and logical-value observations for contiguous arrays, transposes, stepped slices, non-zero offsets, zero-stride broadcasts, read-only state, scalars and empty tensors. NumPy's `broadcast_to` view is read-only, while PyTorch `expand` exposes overlapping zero-stride storage; the fixture records those distinctions rather than treating zero strides as sufficient to infer mutability.

NumPy reports strides in bytes; the fixture normalizes these to element strides using `itemsize`. PyTorch reports element strides and `storage_offset()`. CrossJS's descriptor keeps element strides/offset at the view layer and reports byte strides/offset in its layout summary. The reference definitions are documented by the [NumPy strides API](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.strides.html) and [PyTorch storage documentation](https://docs.pytorch.org/docs/stable/storage).

The suite records NumPy negative-stride views as an explicit unsupported case: CrossJS currently rejects negative strides rather than silently copying or misrepresenting them. This is a known compatibility gap, not a passing parity claim. PyTorch's current CPU reference set does not include negative strides. The ecosystem inventory records the tested subset and this known difference; NumPy and PyTorch remain marked planned overall because the fixtures validate only a narrow CPU layout surface, not their complete APIs or Python bridge protocols.

Transformers.js has an internal tensor helper with `type`, `dims`, `data`, `size` and `location`, and it can wrap an ONNX Runtime tensor. The current documentation labels this helper internal, so CrossJS treats the shape as an optional structural adapter boundary, not a stable public API guarantee. CrossJS now provides optional `Tensor.fromTransformersJS()` and `tensor.toTransformersJS()` CPU adapters without importing or depending on the external package. Import copies by default; `copy: false` borrows the external typed array, so callers must keep its owner alive. Non-contiguous CrossJS views are materialized on export by default; `copy: false` is rejected for those views rather than silently copying. On export, `copy: false` means CrossJS passes a view without materializing it; the external constructor may still copy internally. GPU-backed locations are rejected until a device-memory adapter exists. A separate optional runtime test exercises the real package when `@huggingface/transformers` is installed; normal CI does not install it. See the [Transformers.js tensor API](https://huggingface.co/docs/transformers.js/v3.8.1/en/api/utils/tensor); its internal-only status is why runtime integration remains optional and maturity remains planned.

Regenerate the reference data only in an environment with NumPy and PyTorch installed:
```sh
python conformance/tensor-interchange/generate-reference-fixtures.py
python conformance/tensor-interchange/generate-reference-fixtures.py --check
```
Neither Python framework is a CrossJS dependency. The ordinary Node test suite consumes the committed fixture and runs without either package.


### NDArray indexed extraction

The current NDArray indexing increment includes `take(indices, axis?)`. With no axis, it indexes the logical C-order flattened array; with an axis, it replaces that axis with the shape of the index input. Scalar, nested rectangular arrays, typed arrays and NDArray index inputs are accepted. Negative indices are normalized against the selected dimension. Results are materialized into independent contiguous storage; source views (including transposed and negative-stride views) are read in logical order. This is indexed extraction, not full NumPy advanced-indexing parity: boolean masks, mixed basic/advanced index tuples, index broadcasting and in-place scatter assignment are not included. The companion `takeAlongAxis(indices, axis)` gathers one value per output coordinate and requires matching rank and matching non-selected dimensions, following NumPy's `take_along_axis` shape contract.


### Tabular labels and index boundary

The native `TableIndex` preserves ordered row labels and duplicates independently of positional row access. Pandas-style label selection is explicit (`Table.loc(label)` returns all matches); `row(position)` and `get(position, column)` remain positional. `Series` arithmetic supports duplicate alignment: identical indexes pair positionally, while differing indexes use an outer join and Cartesian expansion for duplicate matches. Column-key `Table.join()` now retains source index labels for matched and left-only rows, and uses right labels for right-only rows in right/full joins. This is a CrossJS provenance policy rather than pandas merge parity. Hierarchical/MultiIndex semantics, index-based join keys, and broader pandas Series/DataFrame interchange remain planned.


### Independent PyArrow runtime conformance

The optional PyArrow integration test runs against pinned PyArrow 23.0.1 in a dedicated CI job. It verifies both directions across the actual CrossJS buffer-table descriptor boundary: PyArrow consumes CrossJS float32 and UTF-8 buffers, and CrossJS imports PyArrow-produced float32 and UTF-8 buffers. Fixtures include a nullable float with a valid NaN (kept distinct from null), UTF-8 text, and sliced PyArrow arrays with non-zero offsets. The Python dependency is installed ephemerally in CI and is not part of CrossJS's package or runtime dependencies.

This is a bounded primitive-buffer test, not Arrow IPC or Parquet interoperability. It does not establish support for dictionary, nested, extension, decimal, timezone-aware or device-backed arrays, nor does it establish zero-copy ownership across Python and JavaScript runtimes. Those require separate format and lifetime contracts.
