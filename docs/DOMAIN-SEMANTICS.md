# CrossJS L3 domain semantics

**Status:** Draft migration contract · owner: ARCH-MIG-009 · 2027-01-02  
**Machine-readable companion:** `conformance/domain-semantics.json`  
**Scope:** Operationalizes the existing L3 `domain` responsibility in the architecture migration plan. It does not introduce a new layer, change the normative layer order, approve a public API change, or claim implementation/conformance that has not been tested.

## 1. Purpose

L3 owns CrossJS's canonical domain meanings: data models, operations, invariants, and domain algorithms. Foundation owns domain-neutral storage, dtype metadata, lifecycle and capabilities. Interoperability translates formats and protocols to/from domain contracts. Ecosystem adapters reproduce selected external observable behavior over those contracts. Providers implement contracts; they do not define their meaning.

Domain families are peers, not product silos. Arrays, columnar data, tensors, numerical semantics, geospatial, spatial indexing, geometry, visualization and physics must be independently usable and composable without circular dependencies.

## 2. Layer and dependency boundaries

The normative order remains:

`ecosystems -> interoperability -> domain -> foundation -> compat -> env`

`shared` remains layerless and imports no layer. Dependencies flow downward; same-layer dependencies must be explicit and acyclic. The architecture module map and migration plan remain the source of the current ownership/dependency model. This draft does not supersede them.

- **foundation:** logical dtype, physical storage, ownership/lifetime, primitive values, capabilities and domain-neutral resource contracts.
- **domain:** canonical semantics and algorithms, including arrays, tables, tensors, numerical operations, geospatial and spatial models.
- **interoperability:** Arrow, WKT/WKB, GeoJSON, Parquet, ONNX and other translation boundaries. Formats must not own domain meaning.
- **ecosystems:** versioned public API/workflow compatibility profiles. They map onto CrossJS contracts rather than becoming semantic owners.
- **compat/env:** language/platform behavior and host/provider mechanics. WebGPU, WebGL, Canvas, DOM and native resources are not domain semantics.

Domain code should normally consume foundation contracts and receive platform/provider capabilities through explicit interfaces. Any direct lower-layer host dependency needs a documented reason and must not make the semantic contract platform-specific.

## 3. Non-negotiable semantic rules

1. **One semantic owner.** Each domain concept has one canonical CrossJS contract. Adapters and providers may translate or implement it, but must not redefine it.
2. **Logical and physical are distinct.** Logical dtype is not the same thing as a typed-array/storage representation.
3. **Storage and execution are distinct.** Storage location is not an execution target; CPU storage does not imply a GPU provider, and a GPU target does not imply GPU-resident storage.
4. **Ownership is explicit.** Mutability, aliasing, lifetime, views, copies, transfer, synchronization and readback behavior must be observable and tested.
5. **No silent behavior changes.** No implicit casts, reshapes, copies, transfers, readbacks, lossy conversions or provider fallback.
6. **Errors are part of the contract.** Unsupported operations and invalid domains must fail explicitly rather than manufacturing a plausible result.
7. **Peer domains remain peers.** Geometry, geospatial, spatial, visualization and physics may compose through explicit acyclic contracts; none absorbs another's semantics.

## 4. Initial domain contract families

| Family | Current implementation surface | Required semantic contract | Existing evidence / limitation |
|---|---|---|---|
| Array / NDArray | `src/util/nd-array.cjs` and generated ESM sibling; public `./util/nd-array` | Shape, rank, strides, offsets, indexing, slicing, broadcasting, dtype, views vs copies, aliasing, mutability, ownership and lifetime | `test/util/nd-array.test.mjs`; this is legacy-path evidence, not yet a `src/domain` migration |
| Columnar / Column | `src/util/column.cjs` and ESM sibling; public `./util/column` | Validity/null/missing representation, null vs NaN, typed storage, offsets, views and mutation | `test/util/storage-column.test.cjs` |
| Columnar / Table | `src/util/table.cjs` and ESM sibling; public `./util/table` | Schema, column identity, row/column invariants, index, ordering, alignment and missing-value behavior | `test/util/storage-column.test.cjs` |
| Columnar / Series | `src/util/series.cjs` and ESM sibling; public `./util/series` | Index alignment, arithmetic, broadcasting and missing-value propagation | `test/util/series.test.mjs` |
| Tensor | `src/util/ml/tensor.cjs` and ESM sibling; public `./util/tensor` and `./util/ml` | Shape/dtype, CPU reference operations, explicit storage/target, views/copies/transfers, provider failure and no implicit fallback | `test/util/ml-tensor.test.mjs`, `test/util/tensor-interoperability-conformance.test.mjs`; provider contract remains gated by MID-001 |
| Numerical metrics | `src/util/ml/metrics.cjs` and ESM sibling; exposed through `./util/ml` and `./util/tensor` | Input shape, finite/non-finite handling, precision/tolerance and explicit mismatch errors | `test/util/ml-tensor.test.mjs` |
| Compute registry | `src/util/ml/compute.cjs` and ESM sibling; exposed through ML/tensor aggregators | Operation registration, capability matching, provider-neutral dispatch and explicit unsupported-operation behavior | Ownership boundary remains subject to MID-001 |
| Geospatial / geodesy | `src/util/geodesy.cjs` and ESM sibling; public `./util/geodesy` | CRS identity, axis order, units, ellipsoid, forward/inverse projection and unsupported-domain errors | `test/util/geodesy.test.mjs`; existing coverage is limited and does not imply broad GIS parity |
| Spatial indexes | RTree, Quadtree and PackedRTree under `src/util`; public `./util/rtree`, `./util/quadtree`, `./util/packed-rtree` | Query completeness, no false negatives, boundary semantics, deterministic ordering, snapshot/mutation lifecycle and nearest/range queries | `test/util/spatial-index-parity.test.mjs`, `test/util/packed-rtree.test.cjs`, `test/util/quadtree.test.cjs`, `test/util/rtree.test.cjs` |
| Geometry | No canonical `src/domain` implementation yet | Coordinate spaces/units, topology, validity, precision/tolerance, bounds and transformations | Earth-specific drafts exist; Web DOMMatrix/DOMPoint is a separate compatibility surface |
| Visualization | No canonical `src/domain` implementation yet | Scene composition, coordinate-space boundaries, view/camera, visibility and renderer-neutral data contracts | Earth scene/render proposal is design evidence only; backend resources remain env/platform |
| Physics | Planned peer domain | Units, coordinate frames/time, determinism, integration and solver error behavior | Future domain; no implementation or compatibility claim |

The machine-readable companion records IDs, source modules, public subpaths, lower-layer dependencies, existing test evidence, status and open questions for each family.

## 5. Public compatibility surface

The current package exports include: ./util/tensor, ./util/ml, ./util/column, ./util/nd-array, ./util/table, ./util/geodesy, ./util/quadtree, ./util/rtree, ./util/packed-rtree, ./util/series. These subpaths, their CJS/ESM behavior and current declaration entrypoints remain compatibility obligations during internal relocation. A migration may make an existing `src/util/*` file a thin facade, but only after the canonical domain implementation passes the same conformance fixtures and the facade's observable behavior is verified.

Do not change package exports merely to make the source tree look cleaner. Preserve existing public paths first; any additive domain-native exports or breaking changes require their own explicit migration and review.

## 6. Evidence and known gaps

- The current branch has no `src/domain/**`, `test/domain/**` or `types/domain*.d.ts` implementation roots yet. The initial work is therefore contract and ownership establishment, not a claim that L3 migration is complete.
- The module ownership inventory records source head `0fc87c129224678bdf76169708bc92c27ee2e5a6`, which predates the current branch. It must be refreshed before using it as exact-head relocation evidence.
- That stale inventory assigns `src/web/vendor/@webqit/realdom/**` files to `domain`. They are browser DOM runtime/compatibility code and must not be migrated as domain engines; resolve this discrepancy through the ownership-audit workstream.
- `src/web/geometry.js` exposes DOMMatrix/DOMPoint behavior. It is a Web-platform compatibility surface, not the CrossJS geometry engine.
- Transformers.js/TensorFlow.js-derived helper bundles retain license notices, but exact upstream revision evidence remains incomplete. Do not silently promote those bundles to CrossJS-authored canonical algorithms.
- MID-001 must reconcile NumericStorage, NDArray, Tensor and ComputeRegistry with resource lifetime, storage location and execution target before freezing provider semantics.

Existing `test/util` suites are evidence for legacy observable behavior. They do not prove that multiple domain implementations conform to a shared contract, that providers are equivalent, or that the source migration is complete.

## 7. Incremental migration sequence

1. Establish and validate this domain catalogue and dependency DAG.
2. Start with the array/tensor boundary after MID-001 is reconciled; preserve the legacy public subpaths as facades.
3. Migrate Column/Table/Series over the canonical array/storage contracts.
4. Migrate geodesy and spatial indexes as separate, independently testable slices.
5. Define geometry and visualization contracts without importing DOM/GPU provider objects into domain semantics.
6. Keep physics as an independent peer-domain slice.
7. Split implementation into disjoint file scopes before parallel agents are assigned. Do not create a shared `src/domain/**` ownership bottleneck.

**No new public API, ecosystem-parity claim, native provider requirement or core architecture invariant is adopted by this draft.**
