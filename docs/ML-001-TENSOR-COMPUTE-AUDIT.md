# ML-001 tensor and compute execution audit — first draft

**Status:** evidence-backed implementation draft; not a 1.0.0 API freeze.
**Work item:** ML-001
**Branch / PR:** `dev/architecture-audit-quality` / [PR #197](https://github.com/jslegers/crossjs/pull/197)

## Scope and method

This audit traces the ML tensor facade, compute provider registry, numeric metrics, Transformers.js CPU adapter, tensor transfer descriptor, selected upstream-vendored ML helpers, declarations and ESM/CommonJS tests. It distinguishes existing runtime behavior from proposed provider and autograd contracts. The audit is implementation-led: the first draft records current behavior and fixes a narrow, reproducible cross-entrypoint interoperability defect; unresolved architecture choices remain provisional.

## Runtime inventory

| Surface | Current implementation | Boundary |
|---|---|---|
| `Tensor` | ML facade over `NDArray` and `NumericStorage` | CPU execution only; shared/host storage does not imply a GPU device |
| Tensor operations | Views, reshape, transpose, slice, broadcast, map, reductions, elementwise arithmetic and rank-2 matmul | Delegates to NDArray; no automatic backend dispatch or gradient tape |
| `ComputeRegistry` | Deterministic registry/selector for user-registered handlers | Does not register providers by itself and is not wired into Tensor operations |
| Tensor interchange | Versioned `crossjs.tensor` descriptor containing dtype, shape, element strides, offset, readonly and byte-layout metadata | CrossJS descriptor, not a claim of DLPack or Arrow Tensor compatibility |
| Transformers.js adapter | Import/export of CPU tensor-like objects using a supplied constructor | No Transformers.js runtime dependency; no GPU-buffer import |
| Metrics | Vector distances, correlation and regression metrics | Eager vector inputs; not a tensor-kernel or dataframe metric engine |
| Upstream ML helpers | Selected TensorFlow.js and Transformers.js functions generated from vendored sources | Selected helper subsets only; not full upstream API compatibility |

## Verified behavior

### Tensor and storage

- Tensor wraps an NDArray without copying by default; `copy:true` materializes an independent copy.
- Shape, element strides, offset, dtype, size, rank and readonly state come from the wrapped NDArray.
- `device` currently returns `cpu`. NumericStorage distinguishes `host` and `shared` memory domains; these describe storage, not accelerator placement.
- View operations delegate to NDArray. Arithmetic delegates to NDArray elementwise operations. Current NDArray binary arithmetic defaults to float64 unless an explicit dtype is supplied; the Tensor binary methods do not expose that dtype option.
- Matrix multiplication accepts two rank-2 NDArrays and currently allocates float64 output. Tensor.matmul is therefore rank-2 and float64-output in this draft.
- Reductions without an axis return a scalar number; axis reductions return a Tensor.
- The Tensor facade is shallowly frozen, but its typed data/storage remains mutable unless the NDArray is readonly.

### Transfer and external tensor interchange

- `toTransferable()` and `toInterchange()` return a descriptor and transfer list.
- Copy is the default. `copy:false` exposes the original ArrayBuffer in the transfer list, so a successful structured-clone transfer detaches the sender's buffer. SharedArrayBuffer is shared and is not put in a transfer list.
- The descriptor preserves shape, element strides, offset, dtype, readonly and byte-layout metadata; import validates storage and optional layout consistency.
- `fromInterchange()` requires layout metadata. `fromTransferable()` still accepts the legacy descriptor shape without layout.
- Transformers.js import accepts only CPU location (or omitted location), a CrossJS numeric dtype and either a matching typed array or a plain array. Typed arrays are copied by default; `copy:false` borrows them.
- Export requires a caller-supplied Tensor constructor. Non-contiguous views are materialized by default; borrowing is rejected for non-contiguous views.

### Compute provider selection

- ComputeRegistry selects registered handlers using operation, optional dtype, memory domain, preference, exclusion and priority; ties preserve registration order.
- Empty dtype capability lists mean unrestricted dtype. A literal `*` is also accepted as a wildcard. Memory-domain capabilities are required.
- Execution errors propagate; the registry does not silently retry another backend.
- Registry kinds include JavaScript, WASM, WebGPU, WebGL, native and custom. These are provider classifications, not proof that a provider is present or that a Tensor operation is accelerated.
- The default requested memory-domain string is `cpu`; NumericStorage's current storage-domain strings are `host` and `shared`. No canonical mapping between these vocabularies is defined yet.
- `util.gpu.resolveComputeBackend` is a separate resource-acquisition API. It is not automatically registered with ComputeRegistry and does not dispatch Tensor arithmetic.

## Findings

### ML001-F01 — ESM and CommonJS Tensor instances could not be composed

**Severity:** medium interoperability.
**Status:** fixed in this draft.

The ESM and CommonJS builds instantiate separate Tensor and NDArray classes. The original `unwrap()` used `instanceof Tensor`, so a Tensor created by the other entrypoint was not unwrapped. Passing it to arithmetic or matmul then failed NDArray operand validation. Wrapping a foreign Tensor with the other constructor also failed because it was not an instance of that entrypoint's Tensor class.

The draft adds a shared `Symbol.for('crossjs.Tensor')` brand and validates/reconstructs a local NDArray view over the foreign Tensor's typed storage. This preserves aliasing, shape, strides, offset, dtype and readonly state without copying; `copy:true` still isolates storage. Tests cover both directions, aliasing, copy isolation, elementwise arithmetic and matmul.

### ML001-F02 — Provider selection and storage-domain vocabulary are not reconciled

**Severity:** high architectural contract gap.
**Status:** documented; no speculative rename.

ComputeRegistry defaults to the string `cpu`, while NumericStorage reports `host` or `shared`. Provider kinds such as `webgpu` are also used as memory-domain labels in tests. The code does not establish whether `memoryDomain` means allocation domain, device residency, kernel accessibility or execution location. These concepts should not be collapsed into one string without a reconciled contract.

### ML001-F03 — Tensor execution is not connected to ComputeRegistry or GPU providers

**Severity:** high capability gap.
**Status:** documented; deferred to provider/operation contract reconciliation.

Tensor arithmetic, reductions and matmul call NDArray directly and execute on CPU. ComputeRegistry is a standalone handler registry; no built-in provider registration, operation specification, Tensor dispatch, synchronization, transfer policy or fallback policy connects it to those methods. The separate GPU resolver acquires resources but does not make Tensor operations GPU-backed. CrossJS must not advertise automatic GPU acceleration based only on the existence of these APIs.

### ML001-F04 — Numeric result dtype behavior is implicit at the Tensor facade

**Severity:** medium semantic contract gap.
**Status:** documented.

NDArray binary arithmetic defaults to float64 unless an explicit dtype is provided; Tensor.add/subtract/multiply/divide do not expose the dtype option. NDArray.matmul also creates float64 output. This is observable behavior, but the rationale and desired long-term policy should be reconciled with DATA-001 and the middle-layer operation contract before it is treated as a permanent ML policy.

### ML001-F05 — Tensor interchange is a CrossJS-specific CPU storage descriptor

**Severity:** medium interoperability boundary.
**Status:** documented; current behavior retained.

The descriptor is useful for CrossJS worker/runtime exchange and preserves strided views. It does not by itself establish DLPack, Arrow Tensor, ONNX Runtime or zero-copy compatibility with arbitrary external runtimes. Copy/transfer/shared-memory behavior must remain explicit.

### ML001-F06 — Upstream-vendored ML helpers are selected subsets

**Severity:** medium maintenance and compatibility boundary.
**Status:** documented.

The build script generates selected TensorFlow.js utility functions and selected Transformers.js math/audio helpers, retaining their Apache-2.0 provenance and license files. The `util.ml` namespace combines those helpers with CrossJS Tensor, ComputeRegistry and CrossJS metrics. This does not imply full TensorFlow.js or Transformers.js API compatibility. Vendor updates should remain isolated behind the generated-source workflow; CrossJS-owned tensor/storage internals should continue to follow the independent-implementation principle where observable compatibility permits.

### ML001-F07 — Metrics have explicit edge behavior but limited test coverage

**Severity:** low/medium.
**Status:** current behavior documented.

Inputs to the CrossJS metrics are eagerly copied to arrays and finite-number validation is applied to numeric vector metrics. Empty MAE/MSE and short/constant Pearson inputs return null; constant-target R² returns null; cosine similarity returns zero when either vector has zero norm. The custom distance matrix is symmetric by construction and sets its diagonal to zero without invoking the custom distance function for self-pairs. These are CrossJS semantics, not an assertion of scikit-learn or SciPy parity.

### ML001-F08 — Compute handler results are not validated against operation contracts

**Severity:** medium architectural contract gap.  
**Status:** documented.

ComputeRegistry.execute selects a compatible handler and returns its result without validating result dtype, shape, memory domain, ownership or operation-specific postconditions. This is acceptable for a low-level registry draft only while callers own validation. Before Tensor dispatch is integrated, operation contracts must define input/output/effect schemas and the provider boundary must validate the declared result.

## Draft decisions and alternatives

1. **DEC-ML-001 — Keep Tensor explicitly CPU-only until dispatch is implemented.** Motivation: the current methods call NDArray directly and do not route through ComputeRegistry. Alternatives: imply GPU execution from provider availability, or add explicit provider dispatch only after operation/effect and transfer contracts exist. Revisit when MID-001 defines operation and provider boundaries.
2. **DEC-ML-002 — Keep the CrossJS tensor descriptor versioned and explicit.** Motivation: it records storage and view metadata needed for reliable worker exchange. Alternatives: implicit structured cloning or immediate adoption of an external standard. Revisit when external runtime interoperability requirements and supported layouts are specified.
3. **DEC-ML-003 — Keep selected upstream helpers visibly separated from CrossJS-owned runtime primitives.** Motivation: source provenance, licenses and generated output must be auditable, while compatibility must not prescribe internal implementation. Alternatives: replace all vendored helpers now or present the subset as full upstream compatibility. Revisit during vendor and API-boundary reviews.
4. **DEC-ML-004 — Permit Tensor composition across ESM and CommonJS entrypoints using a shared brand and validated view reconstruction.** Motivation: the two supported entrypoints represent the same public CrossJS Tensor contract but instantiate distinct constructors. Alternatives: require users to convert manually or rely on realm-local `instanceof`. The first draft preserves zero-copy aliasing and makes copies explicit.

## Deferred work

- Joint provider capability and memory-domain vocabulary; operation descriptors, synchronization, transfers, error/fallback policy and backend lifetime.
- Wiring Tensor operations to provider dispatch, plus conformance tests against actual WebGPU/WASM/native kernels.
- Autograd/tape semantics, gradient storage and graph lifetime.
- GPU/device-resident Tensor representation and safe host/device interoperability.
- Dtype/result policy for elementwise arithmetic, reductions and matmul.
- Higher-rank/batched matmul, linear algebra completeness and numerical accuracy policy.
- Broader framework adapters and external standard interchange (DLPack, Arrow Tensor, ONNX Runtime).
- Metrics stability/overflow semantics and parity targets.
- Type declaration updates and full signature audit are deferred to TS-022/TS-023 and must not be independently edited in this overlapping workstream.

## Verification

- Focused tests: `test/util/ml-tensor.test.mjs`, `test/util/ml-compute.test.mjs`, `test/util/ml-tensor-worker.test.mjs`, `test/util/ml-transformers-js-optional.test.mjs`, `test/util/ml-transformersjs-runtime.test.mjs` and `test/util/tensor-interoperability-conformance.test.mjs`.
- Audit evidence test: `test/scripts/ml-audit-evidence.test.cjs` verifies that the declared test and type files exist and that the report does not claim GPU dispatch or external tensor-standard parity.
- The cross-entrypoint Tensor test covers both ESM and CommonJS directions. Full CI and API accuracy remain pending for this commit. No stable API or 1.0.0 contract is claimed.
