# Middle-layer contract reconciliation

**Milestone:** MID-001  
**Status:** Design reconciliation and CPU composition qualification complete; final owner closure review pending  
**Scope:** Reconcile existing data, operation and provider contracts without introducing runtime classes or changing public behavior.

This document is a source-backed design synthesis for the middle layer between CrossJS foundation primitives and domain-facing arrays, columns, tables, series and tensors. It is subordinate to [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md), [DATA-MEMORY-CONTRACT.md](DATA-MEMORY-CONTRACT.md), [COMPUTE-INTEROPERABILITY-ARCHITECTURE.md](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md), and the [contract design procedure](CONTRACT-DESIGN-PROCEDURE.md). It does not declare new public APIs or imply that a future provider or device backend exists.

## 1. Executive synthesis

CrossJS already has a coherent *implementation composition* for the CPU path:

- `NumericStorage` owns the typed numeric allocation relationship, numeric dtype, host/shared allocation domain, read-only access flag and transfer descriptor.
- `NDArray` composes `NumericStorage` with shape, element strides, offset and numeric indexing/broadcast/view semantics.
- Numeric `Column` composes `NumericStorage` with one-dimensional view metadata and separate null/missing masks.
- `ValueColumn` owns a copied JavaScript value sequence for non-numeric logical values and Date snapshot semantics.
- `TableIndex`, `Table` and `Series` define labelled/tabular and alignment semantics over those column representations.
- `Tensor` is a CPU-backed facade over `NDArray`; it does not own another storage engine.
- `ComputeRegistry` is a separate deterministic registry for explicitly registered handlers. It is not currently connected to `Tensor` or to an automatic operation planner.

The missing middle-layer work is therefore primarily **contract reconciliation**, not another hierarchy of concrete storage/array/tensor classes. Adopt structural contracts for the seams, keep existing classes as current implementations, and make the conversion and execution boundaries explicit.

The design must preserve three independent axes:

1. **Logical value semantics** — dtype, validity, labels, shape and operation meaning.
2. **Physical representation** — buffers, typed arrays, masks, strides, offsets, ownership and storage domain.
3. **Execution placement** — CPU, WebGPU, WASM, native or another provider, including transfers and completion.

No one axis should be inferred from another.

## 2. Source-backed implementation baseline

| Contract area | Current implementation and guarantee | Current limitation / non-claim |
|---|---|---|
| Dtype | Canonical numeric dtype metadata and promotion/casting semantics are owned by `src/foundation/dtype.cjs`; `src/util/dtype.cjs` is an identity-preserving compatibility facade. The registry also describes logical bigint, string, boolean, date and mixed values, while NumericStorage supports only mapped numeric typed-array dtypes. | Logical descriptors do not imply that every dtype is backed by NumericStorage or supported by every operation/provider. Promotion is not full NumPy parity. |
| Numeric storage | Canonical `NumericStorage` semantics are owned by `src/foundation/storage.cjs`; `src/util/storage.cjs` is an identity-preserving compatibility facade. Storage defines contiguous typed-array representation, `host`/`shared` allocation domains, `owned`/`borrowed`/`shared` relationships, read-only metadata, views, cloning and versioned transfer descriptors. | Read-only is an API guard, not immutable memory. Public aliases can mutate borrowed/shared/backing buffers. Shared memory does not imply synchronization. |
| Array layout | `src/util/nd-array.cjs` composes storage with shape, element strides and offset; supports negative strides, broadcasting and storage-sharing views; materializing operations allocate independent storage. | Current implementation is numeric and CPU/host-storage based. A view is not necessarily contiguous. Reshape does not silently materialize. |
| Nullable numeric column | `src/util/column.cjs` composes storage and a one-dimensional offset/stride with separate null and missing masks. | It is not a general mixed-value column. Raw storage and mask aliases remain externally mutable. Conversion to NDArray rejects null/missing unless caller opts into a fill policy. |
| General value column | `ValueColumn` in `src/util/table.cjs` copies values into an owned host-side sequence, snapshots Date values and clones Dates on reads. Explicit non-numeric logical dtypes (including `bigint`) remain ValueColumn values rather than being forced into NumericStorage. | It is not typed-array/device storage and has no zero-copy numeric-view guarantee. |
| Index/table | `TableIndex` preserves ordered labels and duplicates; `Table` owns schema/row-count/index composition and column access. | Table is eager. Index is a label axis separate from physical column storage; duplicate labels are allowed. |
| Series | `src/util/series.cjs` composes a column with a TableIndex. Equal complete indexes pair positionally; differing indexes use outer alignment and duplicate-label Cartesian matching. BigInt Series arithmetic preserves exact BigInt values and the `bigint` dtype for BigInt/BigInt operations and BigInt scalar operations; division follows JavaScript BigInt integer-division semantics. | This is a bounded CrossJS contract, not a blanket pandas/Polars compatibility claim. |
| Tensor | `src/util/ml/tensor.cjs` is a facade over NDArray and exposes CPU storage. Interchange descriptors preserve array layout and storage metadata. | No device-resident Tensor storage, DLPack or GPU tensor interchange is established. |
| Compute/provider | `src/util/ml/compute.cjs` registers explicit operation handlers and capability lists; selection is deterministic by preference, priority and registration order. `execute` awaits the selected handler. | It is not wired into Tensor/NDArray operations, has no standard OperationSpec, no automatic fallback after handler failure, and its `memoryDomains` labels currently describe execution matching, not NumericStorage allocation domains. |

### 2.1 Validity is not one boolean

Current column semantics distinguish:

- A concrete value, including numeric `NaN`.
- Explicit `null`.
- Missing `undefined`.

Numeric Column represents null and missing in distinct masks; the numeric payload is not the validity authority. ValueColumn stores null and undefined as JavaScript values. Table and Series operations have their own documented propagation rules. A generic middle-layer validity contract must preserve these distinctions; it must not collapse them into a single nullable bit or treat NaN as missing.

### 2.2 Layout is not allocation

For NDArray, logical shape and element strides describe how a view indexes storage. Storage is contiguous as a typed-array span, but the NDArray view may be transposed, sliced, reversed, broadcast or otherwise non-contiguous. A Column's one-dimensional stride is also a view property. A provider must consume the logical layout it advertises or request an explicit materialization/packing conversion.

### 2.3 Storage location is not execution target

The current vocabulary is deliberately not interchangeable:

| Concern | Current vocabulary | Meaning |
|---|---|---|
| Storage allocation | `host`, `shared` | ArrayBuffer or SharedArrayBuffer backing |
| Compute selection | e.g. `cpu`, `webgpu` | Where a handler can execute |
| Tensor facade | `cpu` | Current Tensor storage/device report |

A CPU provider may read host or shared storage. A WebGPU provider generally requires a device resource and an explicit upload from host/shared storage. The future contract must model the source storage domain and destination execution target separately, with an explicit transfer/resource-binding step.

## 3. Canonical semantic ownership

The following ownership assignment is the recommended convergence point. It is a logical responsibility map, not a demand to relocate files immediately.

| Semantic responsibility | Canonical owner | Contract boundary |
|---|---|---|
| Logical dtype identity, kind, precision/range metadata and numeric promotion/casting policy | Foundation dtype metadata | Domain APIs may define additional logical types, but must register/describe them without redefining numeric storage representation. |
| Value validity (value/null/missing; NaN as a value) | Foundation validity/value contract, consumed by domain columns | Adapters preserve validity distinctions or declare a lossy policy. |
| Allocation, ownership relationship, read-only access, lifetime/transfer metadata and storage domain | Foundation storage | Storage does not own array shape, table labels or operation meaning. |
| Shape, strides, offset, indexing, broadcasting and view/materialization semantics | Array domain contract | Layout is represented structurally over a storage span; it is not a second allocator. |
| Logical column values and validity | Tabular domain contract | Numeric Column and ValueColumn are implementation representations of a common logical column contract, not competing dtype authorities. |
| Index labels, duplicate-label behavior, row/column schema and Series alignment | Tabular domain | Labels are independent of storage offsets and provider placement. |
| Tensor shape/value facade and ML-specific operation meaning | Tensor/ML domain | Tensor composes array/storage contracts and does not claim device residency unless a device resource is actually attached. |
| Operation semantics, input/output requirements, numerical/validity behavior and observable errors | Owning domain (array, table, tensor, geometry, etc.) | An operation specification describes semantics; it does not choose a provider. |
| Provider capabilities, resource binding, execution lifecycle, synchronization and device transfer | Environment/provider boundary, with foundation capability vocabulary | Provider reports what it can execute; it does not redefine domain operation semantics. |
| External-format translation and explicit conversion loss | Interoperability | Interop maps between canonical CrossJS contracts and external representations. |

**Rule:** A semantic owner may expose structural contracts and delegate implementation to another layer, but it may not duplicate the meaning. For example, an Arrow adapter may map Arrow validity into CrossJS null/missing semantics; Arrow does not become the authority for CrossJS null behavior.

## 4. Structural contracts — accept without adding runtime classes

### 4.1 LogicalColumn

**Decision: accept as a structural contract, not a new concrete runtime class.**

A LogicalColumn is the minimum consumer-facing behavior needed by Table/Series and column-oriented algorithms:

- A stable logical dtype descriptor and length.
- Indexed value access that can distinguish concrete values, null and missing.
- Explicit read-only/mutation capability.
- A declared storage/view relationship when available (not every column must be zero-copy or numeric).
- A conversion/materialization operation whose copy and validity policy is explicit.

Numeric `Column` and `ValueColumn` already implement much of this shape. They should remain distinct concrete representations. The structural contract must not require every column to expose a typed-array buffer, strides, a device handle or a numeric mask.

The existing `TableColumn` declaration is a useful TypeScript starting point; any refinement must be checked against runtime methods and must not expose the internal ValueColumn implementation as a required public class.

### 4.2 TensorView

**Decision: accept as a structural view contract, not a new TensorView class.**

A TensorView describes a numeric multidimensional view using:

- Logical dtype.
- Shape and element strides.
- Offset into an explicitly identified storage/resource.
- Read-only access state.
- Layout predicates (for example contiguous) derived from shape/strides.
- An explicit way to materialize or bind to a provider-supported representation.

The existing NDArray is the CPU-backed implementation. Tensor composes NDArray. A future device-backed tensor/view may implement the same structural semantics over a device resource, but it must not pretend that a device allocation is NumericStorage or expose a host typed-array alias for it.

### 4.3 Provider-neutral capability descriptors

Use plain immutable data contracts for provider discovery. Avoid a base class hierarchy. A capability descriptor should identify supported operation IDs, logical dtype constraints, accepted layouts, input storage domains or resource kinds, execution target, relevant limits, and lifecycle requirements. Omit a capability when it is unknown; do not infer support from provider name or kind.

The existing ComputeRegistry capabilities are a useful narrow predecessor, but they currently model only operation names, optional dtype names, memory-domain strings and priority. Do not silently reinterpret its existing fields in place.

## 5. Conversions and materialization policy

Every boundary must classify its conversion as one of the following. The classification is about semantic information and observable cost, not merely whether a copy occurs.

| Class | Meaning | Required contract |
|---|---|---|
| **Lossless / representation-preserving** | Same logical values and validity; no semantic information is discarded. May be zero-copy or copy. | State aliasing, ownership and lifetime. Zero-copy only when layout/domain/lifetime permit it. |
| **Lossless / materializing** | Same logical values and validity, but new storage/layout is created. | State allocation, traversal order, output layout and mutability. |
| **Lossy with explicit opt-in** | Information is discarded or normalized under a caller-selected policy. | Name the policy and describe exact loss (e.g. null/missing fill, precision reduction, timezone removal, stringification). |
| **Unsupported** | The target cannot represent the source semantics under the declared policy. | Reject deterministically with a documented error; never silently coerce. |

Representative existing and target conversions:

| From → to | Classification | Current/required behavior |
|---|---|---|
| NumericStorage → NDArray view | Lossless, representation-preserving | Shares storage; preserves dtype, ownership and read-only; shape/strides/offset are separately validated. |
| NDArray view → NDArray copy | Lossless, materializing | Copies logical element order into contiguous owned storage. |
| Numeric Column → NDArray | Lossless view only when no null/missing and copy is not requested; otherwise requires explicit fill/materialization | Current API requires `nulls: "zero"` for null/missing and uses fillValue/default zero. The opt-in must remain explicit. |
| ValueColumn → numeric NDArray | Lossy with explicit conversion policy or unsupported | No implicit generic coercion. Caller must choose dtype, invalid-value handling and conversion rules; reject unrepresentable values. |
| host/shared storage → device provider | Lossless only if representation and dtype are supported; ordinarily materializing/transfer | Explicit upload, resource lifetime and synchronization. SharedArrayBuffer is not automatically GPU-shareable. |
| NDArray non-contiguous view → contiguous provider input | Lossless, materializing | Pack in logical iteration order; report/track the materialization. |
| BigInt → Arrow integer | Conditional lossless or unsupported | Validate signed/unsigned 64-bit range; never round through Number. |
| Date → Arrow timestamp | Currently bounded, conditional | Only timezone-null millisecond timestamps within Date range; higher precision/timezone-aware values remain unsupported. |
| null/missing → one validity bitmap | Potentially lossy | Only when target semantics distinguish neither; explicit policy required. |
| Date → JS Number/Date-compatible timestamp | Potentially lossy | Precision/timezone contract must be stated; do not imply arbitrary precision or retained zone identity. |

**Conversion invariant:** Conversion must not change the source object. It returns a view, a new materialization, or an explicit error. Any destructive transfer (for example transferable ArrayBuffer detachment) must be a separate, named lifecycle action with caller-visible consequences.

## 6. Operation and provider boundary

### 6.1 Operation semantics belong to the domain

An operation is defined by its observable contract, independent of provider:

- Stable operation identity/version.
- Input and output logical types/shapes/validity expectations.
- Scalar, broadcasting, indexing and alignment semantics as applicable.
- Numerical precision, overflow, rounding, determinism and NaN behavior.
- Null/missing propagation or rejection.
- Mutability/aliasing and whether the operation may materialize.
- Error conditions and cancellation semantics where applicable.

Do not put a backend name, GPU buffer type or scheduling policy into the meaning of an operation.

### 6.2 OperationSpec is a proposed structural descriptor

A future OperationSpec may describe the above requirements as immutable metadata plus a domain-owned implementation/validation function where needed. It should not be a new runtime base class. The operation's semantics remain authoritative in the domain implementation and its tests; the descriptor is machine-readable metadata for selection, validation and documentation.

### 6.3 ProviderCapabilities is a proposed structural descriptor

A provider descriptor should state, at minimum:

- Supported operation IDs/versions.
- Supported logical dtypes and any restrictions by operation.
- Accepted layouts (contiguous, strided, broadcast/zero-stride, negative-stride, alignment).
- Accepted input resource/storage kinds and explicit transfer requirements.
- Execution target and asynchronous/synchronous completion model.
- Resource limits, alignment constraints and optional features.
- Determinism/numerical guarantees and known limitations.
- Provider lifecycle and failure/recovery behavior.

A provider must not claim an operation solely because it can accept its bytes. It must satisfy the operation's semantic and numerical requirements.

### 6.4 Selection, execution and fallback

Keep the stages distinct:

1. Validate operation inputs against domain semantics.
2. Determine compatible provider capabilities for the requested dtype, layout, storage/resource and options.
3. Select deterministically according to explicit preference/policy.
4. Bind or transfer resources; make materialization observable.
5. Execute and await completion.
6. Synchronize/read back results as required.
7. Validate/construct the result under the domain contract.

No provider is a semantic fallback merely because it has the same operation name. A fallback is permitted only when it is explicitly declared compatible with the same operation contract and the caller's fallback policy permits it. The current ComputeRegistry does **not** retry another backend after a selected handler throws; preserve that behavior unless a separately reviewed API change defines fallback semantics.

### 6.5 Async completion and resource lifetime

The current ComputeRegistry.execute is asynchronous because it awaits the selected handler, but this alone does not define device completion, readback or resource lifetime. Future provider contracts must state whether handler resolution means:

- command submission only,
- device execution complete,
- result available in host memory, or
- a provider-owned result/resource that remains valid until explicit release.

Do not equate promise resolution with GPU synchronization unless the provider contract guarantees it. Cancellation, disposal and in-flight work ownership must be explicit before persistent device resources are introduced.

### 6.6 Errors

Separate at least these categories in the contract, even if current implementations use ordinary Error subclasses:

- Invalid operation input / semantic precondition failure.
- Unsupported dtype, layout, storage domain or capability.
- Transfer/materialization failure.
- Provider unavailable or resource acquisition failure.
- Provider execution failure.
- Synchronization/readback failure.
- Result contract violation.

Do not silently retry after execution failure unless the operation is declared retry-safe and the retry policy is explicit. Never return an unvalidated result from a provider that violates the operation's output contract.

## 7. Composition and conformance test matrix

The following tests are required before this milestone can be marked complete. They should be added to existing suites rather than creating duplicate test-only abstractions. Run both CommonJS and ESM variants where the public surface supports both.

| ID | Composition | Required assertions |
|---|---|---|
| MID-C01 | NumericStorage → NDArray | Dtype, ownership, read-only, memory domain and buffer aliasing survive view construction; copy becomes independent owned storage. |
| MID-C02 | NDArray view → materialization | Transpose, negative stride, slice and broadcast produce correct logical order; materialization is contiguous and independent; no implicit reshape copy. |
| MID-C03 | Column → NDArray | No-null view shares the expected storage span/stride; null and missing reject without explicit policy; explicit fill is materialized and exact. |
| MID-C04 | Column + ValueColumn → Table | Mixed logical dtypes remain distinct; row count/schema/index preserved; Date snapshots and read copies remain isolated. |
| MID-C05 | Table → Series | Values and index labels compose without conflating index labels with storage offsets; duplicate labels and positional access remain deterministic. |
| MID-C06 | Series alignment | Equal complete indexes pair positionally; unequal indexes outer-align; duplicate matches use the documented Cartesian behavior; null/missing propagation is retained. |
| MID-C07 | NDArray → Tensor → NDArray | Tensor facade preserves shape, strides, offset, dtype, read-only and storage aliasing unless copy is requested; Tensor remains CPU-backed. |
| MID-C08 | Tensor transfer descriptor round-trip | Shape/layout, storage domain, ownership, read-only and values survive; malformed or inconsistent layout is rejected. |
| MID-C09 | OperationSpec + provider selection | Incompatible dtype/layout/resource is rejected before execution; deterministic selection respects preference/priority/registration order. |
| MID-C10 | Provider execution lifecycle | Async completion semantics are explicit; execution failure does not silently invoke another provider; invalid output is rejected. |
| MID-C11 | Conversion policy | Lossless, materializing, opt-in lossy and unsupported paths are distinguishable; null/missing/NaN, BigInt and Date boundaries are covered. |
| MID-C12 | CJS/ESM and cross-realm composition | Public contracts compose across module systems and supported cross-realm descriptors without relying solely on instanceof where branded structural recognition is already required. |

### Existing test mapping

| Test ID | Existing suite(s) | Evidence already represented by tests | Remaining gap |
|---|---|---|---|
| MID-C01 | `test/util/storage-column.test.mjs`, `test/util/nd-array.test.mjs` | Shared NumericStorage, dtype/ownership metadata, read-only view preservation and copy/alias behavior. | Broader transfer failure/lifetime and external-alias cases remain separate lower-layer tests. |
| MID-C02 | `test/util/nd-array.test.mjs` | Transpose/slice/reverse/broadcast views, contiguity, negative strides, materializing take/copy and logical iteration. | Provider-specific layout acceptance is not implemented. |
| MID-C03 | `test/util/storage-column.test.mjs` | Column/NDArray shared storage and explicit null-fill policy. | Null/missing/NaN distinctions and explicit Arrow rejection are additionally covered in the same suite; the focused conversion test currently exercises a null fill and should be extended only if a distinct undefined fill case is not already asserted elsewhere. |
| MID-C04 | `test/util/storage-column.test.mjs` | Table construction from rows/columns, schema, projections, slices, empty schema, JSON and validity behavior. | Date ValueColumn snapshot/get/toArray, invalid-Date rejection and cross-realm Date behavior are explicitly tested in the same suite. |
| MID-C05–C06 | `test/util/series.test.mjs` | Labelled indexes, duplicate lookup, null/missing precedence, equal/different index arithmetic and pandas duplicate-index fixtures. | No broader pandas/Polars parity is implied. |
| MID-C07–C08 | `test/util/ml-tensor.test.mjs`, `test/util/ml-tensor-worker.test.mjs` | Tensor/NDArray composition, no-copy wrapping, strided layout, transfer descriptors, CJS/ESM and worker round trips. | No device-backed Tensor implementation exists to qualify. |
| MID-C09–C10 | `test/util/ml-compute.test.mjs` | Deterministic capability selection, handler execution and explicit error propagation without hidden fallback. | No OperationSpec, layout/resource capability matching, synchronization or device lifecycle contract exists yet. |
| MID-C11 | `test/util/storage-column.test.mjs`, `test/util/series.test.mjs`, Arrow runtime suites | Null/missing/NaN distinctions, numeric promotion/casting, Series arithmetic and bounded Arrow conversion. | Additional cross-domain conversion-policy fixtures may be needed when adapters are expanded. |
| MID-C12 | `test/util/storage-column.test.mjs`, `test/util/series.test.mjs`, `test/util/ml-tensor.test.mjs`, `test/util/ml-tensor-worker.test.mjs` | CJS/ESM and cross-realm branded interop cases exist for core compositions. | Coverage is specific to the tested branded objects and transfer descriptors, not every future provider resource. |

These suites are existing source evidence, not fresh test results from this design session. Exact-head CI is still required to qualify the current branch state. The gaps above should be turned into focused regression tests only where source inspection confirms they are not already covered; do not duplicate existing tests merely to match the matrix labels.

The matrix is a qualification target, not a claim that all tests have been run.

## 8. Open decisions and explicit non-goals

| ID | Question | Proposed handling |
|---|---|---|
| MID-D01 | Should logical dtype metadata become extensible beyond the current fixed registry? | Defer until a concrete non-numeric/domain dtype consumer requires it. Preserve a clear distinction between logical dtype and NumericStorage-supported dtype. |
| MID-D02 | Should null and missing be unified for some external adapters? | No global unification. Permit adapter-specific lossy mapping only with explicit opt-in and round-trip limitations. |
| MID-D03 | Should shared memory be treated as a provider execution capability? | No. Keep allocation domain separate from execution target; provider must explicitly advertise accepted resource kinds and synchronization requirements. |
| MID-D04 | Should ComputeRegistry be wired directly into Tensor now? | No. First specify operation semantics, provider resource/lifecycle contracts and composition tests. No implicit GPU claim. |
| MID-D05 | Should a universal operation planner be introduced? | No. Current deterministic registry is a small explicit selector. Planner, graph fusion, automatic transfers and fallback require separate evidence and scope. |
| MID-D06 | Should LogicalColumn/TensorView become exported classes? | No. Accept only structural contracts; retain current concrete implementations. |
| MID-D07 | Should provider capability metadata include performance estimates? | Not in the minimum contract. Add only with reproducible calibration, workload context and a policy for stale/host-specific estimates. |
| MID-D08 | Should device resources share NumericStorage's ownership vocabulary? | Reuse the semantic concepts where appropriate, but do not pretend a device handle is an ArrayBuffer. Specify provider-specific release and lifetime semantics separately. |

Non-goals for MID-001:

- No new runtime class or public export.
- MID-001 does not authorize or perform source-tree migration; source ownership moves are governed by the separate ARCH-MIG milestones.
- No additional runtime or public behavior changes are authorized by this design reconciliation. Current explicit BigInt Series arithmetic behavior and the foundation/util facade ownership boundary are recorded in section 2 and the current-head evidence below.
- No change to the existing null/missing distinction, index-alignment rules, Tensor CPU-only boundary or ComputeRegistry no-hidden-fallback behavior.
- No promise of NumPy, pandas, Polars, PyTorch, Arrow or GPU backend parity.
- No device allocation implementation or benchmark claim.

## 9. Exit criteria and evidence status

| Acceptance criterion | Status |
|---|---|
| Consumer requirements mapped to source-backed guarantees and limitations | **Documented and owner-approved** in sections 2 and 7 |
| Canonical semantic ownership assigned | **Documented and owner-approved** in section 3 |
| Logical dtype vs physical storage, storage domain vs execution target, logical layout vs strides distinguished | **Documented and owner-approved** in sections 2 and 5 |
| LogicalColumn and TensorView accepted/rejected with rationale | **Owner-approved** as structural contracts with rationale in section 4 |
| Lossless, lossy-with-opt-in, materializing and unsupported conversions explicit | **Documented and owner-approved** in section 5 |
| Operation/provider capability, async completion, synchronization, fallback and failure behavior specified | **Documented** in section 6, with future-provider boundaries explicit |
| Composition tests prove higher abstractions preserve lower guarantees | **Executed and passed** in Node 18/20/22/24 on the current code/test blobs; see section 11. The overall CI run remains red only for an unrelated generated dependency-provenance snapshot failure. |

MID-001 remains a design-only reconciliation. The current CPU/storage/tabular/Tensor compositions are qualified by the exact-head tests and CI evidence in section 10. Future-provider/device lifecycle behavior remains deferred. Any proposal that changes observable behavior, adds public API, changes storage/device ownership, or introduces provider lifecycle behavior must go through the architecture evolution and human–AI iterative delivery procedures before implementation; owner closure review remains pending.


## Review authorization and current-head evidence — 2027-01-02

The repository owner approved proceeding with the MID-001 and ENG-CI-001 design directions, with the explicit condition that findings be recorded in the repository before implementation. This section records that authorization and the refreshed evidence snapshot; it does not represent completion or acceptance of production behavior.

### MID-001 review disposition

- The owner approved the proposed structural-contract direction: LogicalColumn and TensorView remain structural contracts, not new runtime classes.
- The owner approved continuing within the documented semantic ownership boundaries, including the separation of logical dtype, physical representation, allocation domain, execution target and logical layout.
- The approved direction does not authorize silent behavior changes, new public exports, device-residency claims, or implicit fallback. Those remain explicit non-goals unless a later evidence-backed design decision requires a separately reviewed change.
- Before changing runtime behavior, implementation work must re-check the normative architecture and current source, convert only genuinely uncovered composition gaps into focused tests, and preserve the existing public contract where the draft is silent.

### Shared-branch snapshot

At the time this review was recorded, PR #203 was open against `main`, with branch head `6faf946c453a9a1a500b1a402082518ea2729db0`. The branch had advanced beyond the earlier `917eb659...` snapshot. The current-head CI run was queued (run `53223833229`); Development lane policy and Architecture layer audit had completed successfully (runs `53223833214` and `53223833217`), Documentation architecture integrity was in progress (run `53223833233`), and API accuracy was cancelled (run `53223833226`). These are workflow states, not a successful full-CI claim. Re-query exact-head runs before relying on any result.

The existing composition matrix remains a qualification target. Existing tests are source evidence only until executed against the exact current head. MID-001 is authorized to proceed to focused qualification and implementation only within this scope; its acceptance criteria remain open until exact-head evidence is recorded.


## Owner review and composition-matrix reconciliation — 2027-01-02

The repository owner approved this structural-contract direction for implementation/qualification. The approval is interpreted within the non-goals in section 8: it does not authorize new runtime classes, public exports, semantic changes, device-residency claims, or implicit provider fallback.

### Test-source review

The existing source suites were rechecked against MID-C01–MID-C12. The review found current-path coverage for the following compositions, so no duplicate tests were added merely to mirror matrix labels:

- Storage/array/column: shared backing storage, ownership/read-only metadata, views versus copies, null/missing/NaN validity, explicit fill conversion, and cross-realm buffers are covered in `test/util/storage-column.test.mjs` and `test/util/nd-array.test.mjs`.
- Array layout: transpose, slice, reverse/negative strides, broadcast, empty dimensions, materialization, and reachable-storage validation are covered in `test/util/nd-array.test.mjs`.
- Table/value-column: Date snapshots, schema/row-count preservation, index labels, null/missing/NaN distinctions and ESM/CommonJS interoperability are covered in `test/util/storage-column.test.mjs`.
- Series: labelled selection, equal/unequal index arithmetic, null/missing propagation, duplicate-index reference fixtures, and ESM/CommonJS interoperability are covered in `test/util/series.test.mjs`.
- Tensor/interchange: NDArray wrapping without copy, strided views, layout validation, transferable descriptors, shared-memory semantics, and dtype mapping are covered in `test/util/ml-tensor.test.mjs` and `test/util/ml-tensor-worker.test.mjs`.
- ComputeRegistry: deterministic compatible-provider selection, dtype/memory-domain filtering, explicit handler execution, missing-operation errors and failure propagation without hidden fallback are covered in `test/util/ml-compute.test.mjs`.

The review also confirms the boundary of the current implementation: ComputeRegistry does not yet expose OperationSpec, layout/resource capability matching, device synchronization or persistent device-resource lifecycle. Those remain proposed future structural descriptors, not current runtime guarantees. The current tests should not be expanded to simulate APIs or provider behavior that do not exist.

### Qualification disposition

The current CPU/storage/tabular/Tensor compositions have mapped source-level test coverage. The remaining milestone gate is execution of those suites and the relevant full CI checks against the final exact PR head, followed by recording actual outcomes. If exact-head tests expose a concrete composition gap, add a focused regression test before closing MID-001; otherwise retain the explicit future-provider non-goals and do not manufacture a runtime implementation to satisfy a design-only matrix row.


## MID-001 resumption and exact-head source requalification — 2027-01-02

MID-001 was resumed at the repository owner's explicit request on the shared development branch `dev/architecture-audit-quality`, PR #207. This is a continuation of the existing design/qualification scope, not authorization for unrelated implementation or source migration.

### Exact-head source snapshot

The source files below were fetched from the shared branch at head `30b847bb350d1ca79685cc73c016dec6c39d9591`. Their blob hashes match the source evidence already recorded above, so the prior source-level contract observations remain tied to the same source versions:

| Contract area | Source | Blob SHA |
|---|---|---|
| Logical dtype | `src/util/dtype.cjs` | `573624443b7d51d4018971c1dd51621ca7a4c638` |
| Storage and ownership | `src/util/storage.cjs` | `0ed118add72157f7008ffeacedabb2b70f754e0e` |
| Array layout and views | `src/util/nd-array.cjs` | `dbf61ae0302113687efe3367056d5b5bcd961062` |
| Column/value validity | `src/util/column.cjs` | `85a38973ec4259d002732331a28fe9ef70406b5f` |
| Table and index | `src/util/table.cjs` | `19d32af918d26789f5221ed0694cebc73eed8c59` |
| Series alignment | `src/util/series.cjs` | `35f7c832d0bbca5f3d038e9b16c811021c3f6490` |
| Tensor facade/interchange | `src/util/ml/tensor.cjs` | `19a4f498d7d750290f51d3d3b8a057ab3f0f9e17` |
| Compute registry | `src/util/ml/compute.cjs` | `2c75cb93422cde7a4069470ca6ccb2f4a7cbf2b5` |

### Current composition-test sources

The following current test files were fetched from that same head and their test declarations reviewed against MID-C01–MID-C12:

| Test area | Current test file | Blob SHA | Requalification observation |
|---|---|---|---|
| Storage, columns, tables, dtype and Arrow buffers | `test/util/storage-column.test.mjs` | `6350d03fbcbc0ec0daccd271fb085b37c8a302fa` | Includes storage ownership/domain metadata, alias/copy, read-only views, null/missing/NaN, TableIndex duplicate labels, Date snapshots, Arrow borrowing/materialization and ESM/CJS cases. |
| NDArray layout | `test/util/nd-array.test.mjs` | `f4a833b5ee4dcf3871c04f05fb5f44220f9eed11` | Includes strided/transposed/reversed/broadcast views, reachable-storage validation, zero-sized shapes, alias-vs-copy and logical iteration. |
| Series | `test/util/series.test.mjs` | `db985611911e26559fc5a87050012f7d68243294` | Includes labelled selection, duplicate labels, equal/unequal index arithmetic, null/missing precedence, JSON round-trip and independent pandas fixtures. |
| ComputeRegistry | `test/util/ml-compute.test.mjs` | `86484136d378cc7e8363098df6864321b92da1f7` | Includes deterministic capability selection, explicit handler execution, registration/removal and error propagation without hidden fallback. |
| Tensor and CPU interchange | `test/util/ml-tensor.test.mjs` | `cd7dbed222231dfcb758f8b4ca83dd9b65a485ca` | Includes NDArray no-copy wrapping, strided views, transfer/interchange descriptors, layout validation, shared-memory semantics and Transformers.js CPU adapter boundaries. |
| Worker interchange | `test/util/ml-tensor-worker.test.mjs` | `816e5d5e833bf2647f8aea00a15c7c7d4ad9544e` | Includes independent ESM/CJS worker composition, copy isolation, shared-memory visibility, non-contiguous layouts and non-zero byte offsets. |

This requalification found no source-level reason to add duplicate tests for the existing CPU/storage/tabular/Tensor compositions. It does not qualify execution: the focused suites have not been run in this resumption, and the current exact head has no visible `push` or `pull_request` workflow runs. The registry therefore retains the test/CI execution gate as open. Do not treat source presence or prior runs on older heads as current-head test evidence.

### Current boundary and next qualification step

The observed implementation remains CPU-backed for Tensor, with ComputeRegistry standalone and without a public OperationSpec, provider layout/resource matching, device synchronization or persistent device-resource lifecycle. Those are future-provider contract questions, not missing implementations to invent in MID-001. The next qualification step is to obtain focused test execution and exact-head CI/API-accuracy evidence. Any source change must be driven by a concrete failing composition assertion and separately reviewed; otherwise MID-001 should close as a reconciled design with its explicit future-provider non-goals intact.


### Follow-up workflow check — 2027-01-02

After the evidence update, the latest observed branch head advanced to `7026593b7a5bf097a6c5f0712482d14c9d43c13a`. Its only returned push workflow is **Development lane policy** (run `53230251421`, completed successfully). No `pull_request` workflow run was returned for that head. This policy result does not execute or qualify the MID-001 composition suites.

The repository CI workflow declares `workflow_dispatch`, but the connected GitHub integration available in this session exposes workflow-run reads and reruns, not workflow dispatch or arbitrary Actions execution. Therefore no focused test or full CI run is claimed here. The remaining verification requires a CI run on this branch/head (or a later head containing it) and inspection of its focused utility, Node and API-accuracy results.


## MID-001 exact-head verification — 2027-01-02

**Verified shared-branch head:** `052063fe17ba70b19a975e1c279ee8a8b785278a` on `dev/architecture-audit-quality`, PR #207.

### Source and test requalification

All eight implementation sources and all six mapped composition-test files were fetched again at this exact head. Every blob SHA matched the values recorded in the source/test tables above. No MID-001 implementation source or mapped composition-test file changed during this qualification.

### Explicit six-suite execution

Documentation architecture integrity workflow run [#53233713331](https://github.com/jslegers/crossjs/actions/runs/53233713331) completed successfully on the exact head. Its documentation/compatibility/dependency-graph test command explicitly included all six MID-001 suites:

- `test/util/storage-column.test.mjs`
- `test/util/nd-array.test.mjs`
- `test/util/series.test.mjs`
- `test/util/ml-compute.test.mjs`
- `test/util/ml-tensor.test.mjs`
- `test/util/ml-tensor-worker.test.mjs`

The combined invocation reported **223 tests, 215 passed, 0 failed and 8 skipped**. The eight skips were the optional Transformers.js runtime cases; none of the six MID-001 suites failed. The preceding documentation/audit test invocation reported **49 passed, 0 failed**.

The main CI run's separate impact-aware “Focused utility tests” matrix job was skipped. The explicit documentation workflow invocation above is the execution evidence for the six MID-001 suites; the skipped matrix job is not represented as a pass.

### Exact-head full CI and API accuracy

- Full CI [#53233713380](https://github.com/jslegers/crossjs/actions/runs/53233713380): **passed** on `052063fe17ba70b19a975e1c279ee8a8b785278a`.
- Node 18 job `164852911562`: passed.
- Node 20 job `164852911587`: passed.
- Node 22 job `164852911579`: passed.
- Node 24 job `164852911550`: passed.
- Vendor/native-provider provenance job `164852678585`: passed.
- Documentation job `164852678538`: passed.
- Browser, worker/runtime, Arrow, PyArrow, Transformers.js and test-run-ledger jobs: passed.
- API accuracy [#53233713408](https://github.com/jslegers/crossjs/actions/runs/53233713408): **passed** on the same exact head.
- Documentation architecture integrity [#53233713331](https://github.com/jslegers/crossjs/actions/runs/53233713331): **passed**. The release-status check reported `experimental (0.1.0-0.dev.0)` as current; the documentation inventory and source dependency graph checks also passed.

### Qualification disposition

No current composition gap was exposed by the six suites or the full CI/API checks. No MID-001 runtime source, public declaration or mapped composition-test changes were necessary. The current implemented CPU/storage/tabular/Tensor behavior is qualified; OperationSpec, device-resource lifecycle/synchronization and provider layout/resource matching remain explicit future-provider non-goals. The verification gate is complete. MID-001 remains available for the repository owner's final design-closure review rather than being marked complete without that review.


## 11. MID-001 requalification after foundation extraction — 2027-01-02

**Current shared-branch head at requalification:** `a9b3c8ee96e67324f769761c0bb0036c06adba2c`, PR #234. The exact full Node/API workflow evidence below ran on code head `c08233cb312da391d62c743301811821d638f013`; comparison confirms that all source and six MID-001 test paths listed here are unchanged between that validation head and the current branch head. Later commits changed governance, decision and roadmap records, not these implementation/test files.

### Source ownership and semantic deltas

The foundation migration moved canonical dtype and storage implementations without changing their public compatibility paths:

| Responsibility | Canonical implementation | Compatibility/composition path | Current blob SHA |
|---|---|---|---|
| Dtype registry and numeric casting/promotion | `src/foundation/dtype.cjs` | `src/util/dtype.cjs` delegates to foundation | `573624443b7d51d4018971c1dd51621ca7a4c638` |
| NumericStorage and transfer semantics | `src/foundation/storage.cjs` | `src/util/storage.cjs` delegates to foundation | `0ed118add72157f7008ffeacedabb2b70f754e0e` |
| Numeric Column and validity masks | `src/util/column.cjs` | unchanged public util path | `85a38973ec4259d002732331a28fe9ef70406b5f` |
| NDArray layout and views | `src/util/nd-array.cjs` | unchanged public util path | `dbf61ae0302113687efe3367056d5b5bcd961062` |
| Table and ValueColumn | `src/util/table.cjs` | explicit numeric dtype selects Numeric Column; non-numeric logical dtype selects ValueColumn | `10e040cb89c58f782389e0f0e3c99480b4cf2e93` |
| Series alignment and arithmetic | `src/util/series.cjs` | BigInt Series arithmetic preserves exact BigInt dtype; BigInt division follows JavaScript integer-division semantics | `f973395d9e7f068c352c311b68474131e36fefcb` |
| Tensor facade/interchange | `src/util/ml/tensor.cjs` | remains CPU-backed and composes NDArray/NumericStorage | `19a4f498d7d750290f51d3d3b8a057ab3f0f9e17` |
| ComputeRegistry | `src/util/ml/compute.cjs` | deterministic standalone operation registry; no implicit Tensor integration | `2c75cb93422cde7a4069470ca6ccb2f4a7cbf2b5` |

The source move does not collapse logical dtype, physical representation, allocation domain or execution target. The util dtype/storage paths remain compatibility facades; they do not create a second implementation. The current Table construction logic also distinguishes explicit logical dtype from the NumericStorage whitelist, so a BigInt logical column is not represented as a numeric typed-array storage. Series tests now assert exact BigInt values and dtype across addition, subtraction, multiplication, division and index-aligned operations.

### Current composition-test sources

All six composition suites were re-fetched at the current branch head:

| Composition | Test file | Current blob SHA |
|---|---|---|
| Storage, columns, tables, dtype and Arrow buffers | `test/util/storage-column.test.mjs` | `29ffa020529b6b2d667de0e6d907722920266552` |
| NDArray layout and views | `test/util/nd-array.test.mjs` | `f4a833b5ee4dcf3871c04f05fb5f44220f9eed11` |
| Series alignment and BigInt arithmetic | `test/util/series.test.mjs` | `91b324c283876c9345aa3e6339854019c38368b8` |
| ComputeRegistry selection and execution | `test/util/ml-compute.test.mjs` | `86484136d378cc7e8363098df6864321b92da1f7` |
| Tensor and CPU interchange | `test/util/ml-tensor.test.mjs` | `cd7dbed222231dfcb758f8b4ca83dd9b65a485ca` |
| Worker interchange | `test/util/ml-tensor-worker.test.mjs` | `816e5d5e833bf2647f8aea00a15c7c7d4ad9544e` |

The storage suite explicitly asserts foundation ownership and util-facade identity, plus separation of logical dtype, physical typed-array constructor, memory domain and execution target. The Series suite explicitly covers BigInt arithmetic and dtype preservation. The remaining suites continue to cover the existing view/alias, validity, index, Tensor interchange, worker and ComputeRegistry contracts.

### Exact-code-tree execution evidence

Full CI run [#53286486340](https://github.com/jslegers/crossjs/actions/runs/53286486340) on code head `c08233cb312da391d62c743301811821d638f013` executed the full Node test chain on all four supported Node versions. The six MID-001 suites passed in each Node job:

- Node 18 job `165021844834`
- Node 20 job `165021844776`
- Node 22 job `165021844822`
- Node 24 job `165021844803`

Each Node job had one unrelated failing assertion, test 1433, **“generated provenance snapshot is current and the CLI check succeeds”**. The vendor/native-provider provenance job `165021624240` also failed because the recorded npm tarball evidence/snapshot was stale after package-included source changes. No MID-001 composition suite failed. These are genuine full-CI failures and are not represented as passing full CI; package-boundary evidence refresh remains with ARCH-MIG-008/015 ownership.

API accuracy run [#53286486309](https://github.com/jslegers/crossjs/actions/runs/53286486309) passed the `test-api` job `165021285639` and Chromium `165021285756`, Firefox `165021285769` and WebKit `165021286039` parity jobs. Documentation architecture integrity run `53286486323` and architecture layer audit run `53286486331` passed on the same code tree. The architecture audit remained report-only and is not a claim that vendor review or production enforcement is complete.

### Qualification disposition

The source migration is now reflected in the ownership model: foundation owns dtype and NumericStorage semantics, while legacy util paths remain identity-preserving facades. Current tests validate this boundary and the current BigInt Series behavior. All six MID-001 composition suites executed and passed across Node 18/20/22/24, and API accuracy passed. No MID-001 runtime change, new public declaration or new runtime class is required. OperationSpec, device-resource lifecycle/synchronization and provider layout/resource matching remain future-provider non-goals.

Technical acceptance evidence is complete. Final design closure remains subject to the repository owner's explicit review of the reconciled design and this updated source snapshot. No new runtime behavior, provider API, public export or source relocation is authorized by this qualification.
