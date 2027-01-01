# SCI-001: Scientific computing foundations audit

**Status:** evidence-backed first draft. This inventories the current numeric array/storage surface and identifies SciPy-family gaps. It is not a claim of NumPy or SciPy parity.

**Machine-readable record:** [conformance/sci-001-scientific-computing-audit.json](../conformance/sci-001-scientific-computing-audit.json)

## Executive finding

CrossJS has a useful **NDArray and numeric-storage foundation**: typed numeric storage, explicit shape/strides/offsets, views, negative strides, broadcasting, axis reductions and 2D matrix multiplication. It also has a mixed array utility module with generic algorithms, basic statistics and XY helpers, plus scalar number helpers and secure identifier-generation utilities.

It does not yet have a broad numerical algorithm suite. In particular, the audited source contains no FFT, sparse arrays, signal processing, numerical integration, optimization, general interpolation or linear-algebra decomposition modules. The existing spatial indexes are separately audited in GIS-001 and are not SciPy.spatial compatibility.

The key architecture distinction is:

- **Foundation:** dtype, storage, memory ownership, shape/stride/view descriptors and Column primitives.
- **Domain:** array arithmetic, reductions and numerical algorithms.
- **Env:** explicit CPU/WASM/WebGPU/native providers when hardware-specific execution is introduced.
- **Ecosystems:** separate NumPy/SciPy-compatible facades, each with pinned behavior and conformance fixtures.
- **Shared:** only genuinely domain-neutral scalar or byte utilities.

## 1. NDArray

The current public NDArray is an explicit-shape, typed numerical array backed by NumericStorage.

Implemented behavior:

- Shape, rank, strides, storage offset, contiguity, readonly, ownership and memory-domain metadata.
- Zero-copy views, transpose, basic slicing, reverse slicing, broadcasting and contiguous reshape.
- Materializing copy, dtype conversion, take and takeAlongAxis.
- Elementwise add/subtract/multiply/divide with broadcasting across strided views.
- Generic map/reduce and named sum/mean/min/max reductions, including axis and keepdims.
- Two-dimensional matrix multiplication over supported strides.

The tests cover negative strides, empty shapes, zero-copy aliasing, readonly broadcast views, advanced gather operations, axis reductions and matrix multiplication on transposed/sliced views.

### Compatibility differences and gaps

- Construction requires an explicit shape; nested input shape is not inferred as NumPy does.
- Elementwise operations accept number scalars or NDArray operands; BigInt and complex operands are not supported.
- Elementwise output defaults to float64 unless the caller explicitly requests dtype promotion. That is not NumPy's default promotion behavior.
- matmul is rank-2 only and always outputs float64. There is no batched matmul, dot, vdot, einsum or solver/decomposition surface.
- No complex, object, structured, string, date or BigInt typed NDArray dtype.
- No broad ufunc dispatch, comparison/mask operators, concatenate/stack/split, argmin/argmax, variance, standard deviation, quantile, histogram or cumulative operations.
- No FFT, sparse arrays, signal processing, general interpolation, numerical integration or optimization module.
- No SIMD/BLAS acceleration or automatic device execution in the audited NDArray implementation.

## 2. Numeric dtype and storage foundation

NumericStorage supports nine typed-array dtypes: float64, float32, int32, uint32, int16, uint16, int8, uint8 and uint8clamped.

The dtype registry also contains metadata for bigint, string, boolean, date and mixed values, but these are not NumericStorage typed-array dtypes. In particular, BigInt is represented in higher-level value/table semantics, not in NDArray's numeric storage.

NumericStorage has explicit owned/borrowed/shared ownership, readonly state, host/shared memory-domain metadata, views, cloning and transferable descriptors. It supports ArrayBuffer and SharedArrayBuffer, but not device memory. The current Column facade composes NDArray as well as NumericStorage, so the top-down ownership proposal keeps Column/ValueColumn semantic objects in domain; only reusable low-level mask/buffer primitives are foundation candidates.

The existing DATA-001 and DATA-002 audits already document dtype promotion, storage and shape/indexing decisions. This SCI-001 report deliberately builds on those records instead of duplicating them.

## 3. General array utilities

The public array utility module, src/util/array.cjs with its ESM wrapper, combines three different responsibilities:

- **Generic helpers:** groupBy, zip/zipToObject, first/last, unique, compact, chunkBy, flatten/flatMap, sortBy, select/move/toggle, mapping/filtering and lookup.
- **Numerical/statistical helpers:** sum, mean, min, max, median, mode, variance, standardDeviation, normed/rescale, sequence generation and XY/covariance helpers.
- **ECMAScript compatibility algorithms:** Array proposal methods exposed through the internal __polyfillMethods bridge and reused by compatibility installers.

The focused tests cover array/typed-array statistics, normalization, sequence generation, callback behavior, aligned XY helpers, non-mutating Array proposal methods and sparse-array/receiver semantics.

This is a clear mixed-ownership module, not a reason to classify the entire file as shared or domain. The current top-down candidate split is:

- **shared:** pure generic array/iterable helpers with no numerical or domain assumptions.
- **compat:** ECMAScript Array proposal algorithms and their internal polyfill bridge.
- **domain:** statistical, normalization and XY/numerical helpers.
- **public entrypoint:** preserve the existing util/array subpath as a facade over the separated implementations.

The current source has no FFT/Fourier, convolution or spectral transform implementation. The term FFT in the broader implementation inventory needs an exact source path and focused test before it is treated as an implemented capability.

## 4. Number and random utilities

The number module exposes scalar helpers: clamp, inRange, toFloat, toInt, round, lerp, percentage, sum, average, median and randomInt. It is a small general-purpose utility surface, not a statistical computing package. There is no dedicated number-utility test file in the current test tree.

The random module provides secure bytes through Web Crypto or Node crypto, plus customRandom, customAlphabet and nanoid-style identifier generation. This is secure identifier/random-byte behavior, not a NumPy-style seeded numerical PRNG or distribution sampler. There is no dedicated random-utility test file in the current test tree.

## 5. SciPy-family target fit

| Target family | Existing evidence | Missing behavior |
|---|---|---|
| NumPy core | NDArray shape/stride views, broadcasting, reductions and 2D matmul | Exact dtype promotion, complex types, ufuncs, advanced indexing and broad operation coverage |
| scipy.spatial | Generic RTree/Quadtree/PackedRTree primitives in GIS-001 | KDTree/cKDTree, Delaunay, Voronoi, ConvexHull and SciPy API behavior |
| scipy.sparse | None in the audited source | Sparse matrix/array storage and sparse linear algebra |
| scipy.signal | None in the audited source | Filtering, convolution, spectral analysis and resampling |
| scipy.fft | None in the audited source | FFT algorithms and provider/backend contract |
| scipy.interpolate | Scalar lerp only | Multidimensional, spline, grid and scattered-data interpolation |
| scipy.stats | Basic sum/mean/min/max/median/mode/variance/standardDeviation and XY covariance helpers in src/util/array, plus NDArray reductions | Distributions, statistical tests and broader probability/statistics APIs |
| scipy.integrate | None | Numerical quadrature and ODE integration |
| scipy.optimize | None | Root finding, minimization, fitting and constrained optimization |
| scipy.linalg | 2D matrix multiplication only | Decompositions, solvers, eigenvalues, condition estimates and advanced matrix functions |

This is a strategic inventory, not a ranking. SciPy should remain decomposed into independently scoped submodules with pinned reference versions and differential fixtures. Do not promise suite-wide parity.

## 6. Candidate ownership in the six-layer architecture

This is a proposed mapping, not permission to move source yet.

- **Foundation:** dtype registry, NumericStorage, Column, shape/stride/offset/view descriptors, readonly/ownership and host/shared memory-domain contracts.
- **Domain:** NDArray arithmetic, reductions, matrix multiplication, Column/ValueColumn semantics, statistical array helpers and future numerical algorithms.
- **Interoperability:** storage-transfer descriptors and explicit buffer exchange.
- **Env:** future CPU/WASM/WebGPU/native providers, selected explicitly through capability contracts.
- **Ecosystems:** NumPy/SciPy-compatible public facades that preserve each ecosystem's behavior without forcing it into core domain semantics.
- **Shared:** only small utilities that remain independent of numeric storage and scientific meaning, such as the generic portion of the mixed array utility module.

Storage location and execution target must remain separate: host/shared/device describes where data lives; CPU/WebGPU/provider describes where an operation executes. The current NumericStorage has only host/shared memory domains and should not be retroactively treated as a device tensor abstraction.

## 7. Contract questions before implementation

1. What is the default dtype-promotion contract for each elementwise operation, and when is float64 output intentional?
2. Should BigInt be supported in NDArray, remain a higher-level ValueColumn type, or be a distinct logical dtype with separate storage?
3. What are overflow, rounding, saturation and precision guarantees for each dtype conversion and operation?
4. What are empty-axis and NaN semantics for each reduction, including keepdims?
5. Should matmul remain rank-2 only, or should batched and vector semantics be separate operations?
6. How are complex numbers represented if a NumPy/SciPy complex subset is prioritized?
7. How are host/shared storage domains separated from CPU/GPU/WebGPU/WASM execution providers?
8. What is the seedable PRNG and reproducibility contract for numerical random generation?
9. Which SciPy families are selected by actual GIS/ML workloads, and what differential fixtures will define compatibility?

## 8. Recommended migration sequence

1. Preserve the DATA-001 dtype and DATA-002 shape/indexing contracts as prerequisites.
2. Keep dtype/storage and shape/stride/view primitives in foundation.
3. Keep array arithmetic, reductions and linear algebra in domain.
4. Add missing SciPy families as independent modules with pinned reference versions and differential tests; do not make a monolithic SciPy facade first.
5. For uncertain algorithm choices, implement multiple pure-JavaScript candidates, then compare correctness, interoperability and benchmarks before selecting.
6. Keep hardware-specific acceleration in env behind explicit provider/capability contracts and preserve a pure-JavaScript baseline.
7. Do not relocate source until the top-down contracts and the bottom-up array/tensor/table audits converge.

## 9. Evidence files

- [NDArray](../src/util/nd-array.cjs), [dtype registry](../src/util/dtype.cjs), [NumericStorage](../src/util/storage.cjs), [Column](../src/util/column.cjs)
- [General array utilities](../src/util/array.cjs), [scalar number utilities](../src/util/number.cjs), [secure random/ID utilities](../src/util/random.cjs)
- [Public declarations](../types/util.d.ts)
- [NDArray tests](../test/util/nd-array.test.mjs), [storage/column tests](../test/util/storage-column.test.mjs), [array statistics/XY tests](../test/util/array-ml-dojo.test.mjs), [Array compatibility tests](../test/util/array-es-implementations.test.mjs)
- [DATA-001 dtype audit](DATA-001-DTYPE-AUDIT.md), [DATA-002 shape/indexing audit](DATA-002-SHAPE-INDEXING-AUDIT.md)
