# Middle-layer resource, storage and execution contract reconciliation

**Proposed milestone:** MID-002  
**Status:** Recommended post-migration architectural milestone; design proposal only  
**Prerequisites:** Existing-codebase migration through ARCH-MIG-004, and closure/qualification of MID-001  
**Scope:** Reconcile `NumericStorage`, `NDArray`, Tensor/interchange descriptors and `ComputeRegistry` against common resource-lifetime, storage-location and execution-target contracts.  
**Change boundary:** No runtime changes, public exports, normative architecture amendments, or device-backend claims are made by this proposal.

## 1. Why this is the next architectural milestone

The existing numeric and compute foundations are the composition point for nearly every advanced data and ML ecosystem under consideration. Xarray/Zarr need lazy and chunked data to materialize into arrays without confusing storage layout with chunk organization. Arrow needs borrowed buffers to remain valid for exactly the producer-defined lifetime. GPU and native providers need opaque allocations, synchronization and transfer semantics that cannot be represented as host typed arrays. Query and ML engines need provider selection to account for the actual location and layout of their inputs, not merely a dtype and a loosely named memory domain.

The current ecosystem research therefore points to one foundational dependency: reconcile the resource and execution boundary before adding ecosystem-specific abstractions. This work should follow migration and the existing MID-001 semantic reconciliation; it must not compete with migration work or reopen already settled CPU behavior without evidence.

**Recommendation:** establish MID-002 as the next architectural milestone after ARCH-MIG-004 and MID-001. Keep it design-first, source-backed and incremental. Do not start provider implementations or broaden ecosystem adapters as a substitute for defining the shared contract.

## 2. Existing contract baseline and boundaries

| Existing contract | What it currently establishes | What it does not establish |
|---|---|---|
| `NumericStorage` | Typed numeric allocation over host/shared backing; dtype; ownership relationship; read-only access metadata; view/clone and transfer descriptor behavior. | Generic device or remote allocation; a producer-controlled release lease; synchronization; execution placement; universal immutability. |
| `NDArray` | Shape, element strides, offset and indexing over NumericStorage; views, negative strides, broadcasting and materialization. | A general allocator; chunk-store identity; asynchronous remote reads; device-resident storage. |
| Tensor facade and transfer descriptors | Tensor composes NDArray on the current CPU path; descriptors preserve dtype, shape, strides, offset, readonly and host/shared storage metadata for supported interchange. | General opaque device handles, device ownership/release, queue/stream dependencies, completion fences or DLPack/device interchange parity. |
| `ComputeRegistry` | Explicit operation-handler registration and deterministic provider selection using declared operation/dtype/memory-domain capabilities; asynchronous handler completion and explicit failure propagation. | A complete operation semantic specification; independent storage-location and execution-target dimensions; layout/resource matching; transfer planning; synchronization/resource lifetime; implicit Tensor integration or fallback. |

These are implementation-backed boundaries, not defects to paper over with broader type names. MID-002 must first revalidate them against current source, declarations and tests after migration.

## 3. Three independent dimensions

The reconciled contract must model these independently:

1. **Storage location** — where bytes or an opaque allocation reside, and how they are addressed: host, shared host, device, remote, or another explicitly defined location.
2. **Execution target** — where an operation runs: JavaScript/CPU, WASM, WebGPU, CUDA, native provider, remote engine, or a future target.
3. **Resource lifetime and ownership** — who owns, borrows, retains, transfers, synchronizes and releases a resource, and what event ends its validity.

A storage location is not an execution target. A WebGPU execution target does not prove that an input is already resident in a WebGPU allocation. A shared host allocation is not itself a compute provider. A device resource must not be represented as an ArrayBuffer-shaped object merely to fit an existing interface.

The design must also preserve the existing distinction between logical semantics and physical representation: dtype and validity are semantic/value properties; strides and offsets describe logical access to a physical resource; chunk grids and encoded bytes belong to a separate lazy/storage representation.

## 4. Proposed contract seams

These are design responsibilities, not final TypeScript names or signatures. A prior exploratory TypeScript sketch informed this proposal. Its concepts are summarized and reconciled here; this Markdown document and its machine-readable companion are the canonical proposal records. No draft declaration is adopted wholesale.

### 4.1 Resource identity, ownership and lifetime (L2 foundation)

Define a provider-neutral resource contract that can describe:

- stable resource identity and resource kind without exposing provider-private handles;
- ownership mode (owned, borrowed, shared, transferred, or another evidence-backed state);
- an explicit validity interval and release responsibility;
- retain/borrow rules where supported, with idempotence and double-release behavior specified;
- asynchronous release where provider cleanup requires it;
- cancellation and failure behavior during acquisition, transfer and release;
- optional synchronization/completion tokens without prescribing a single device API.

A lease is not simply a boolean `released` flag. The contract must state who creates it, who may retain it, who releases it, whether release is synchronous, what happens on partial failure, and how use-after-release is detected or prevented. Schema and data resources may have distinct lifetimes. Borrowed memory must remain valid only for the producer-guaranteed interval.

### 4.2 Storage-location and layout descriptors (L2 foundation + L3 array/tensor semantics)

Separate the physical resource descriptor from the logical view descriptor.

- The resource descriptor identifies storage location, resource kind, access constraints, alignment/size where meaningful, and an opaque provider handle or reference.
- The view descriptor identifies dtype, shape, element or byte strides, offset, and logical read/write constraints.
- Host/shared NumericStorage remains a valid concrete implementation and must not be forced to implement device-only operations.
- A device or remote resource may implement compatible structural semantics without exposing host memory.
- A view must retain or otherwise safely depend on its underlying resource lease.
- Materialization, packing, transfer and layout conversion must be explicit and observable.

Do not make `NumericStorage.memoryDomain` a catch-all for host, shared, device, remote and execution backend. Evolve vocabulary only after mapping every current consumer and preserving compatibility.

### 4.3 Execution target and provider capabilities (L0 provider + L2 descriptors)

Provider capability descriptions should distinguish:

- execution targets supported;
- accepted input/output storage locations and resource kinds;
- accepted dtype and logical operation IDs;
- accepted layouts (contiguous, strided, chunked, columnar, or explicit subsets);
- alignment, mutability, precision and determinism constraints where relevant;
- streaming, cancellation and synchronization support;
- resource import/export and release capabilities;
- version/platform constraints and evidence status.

Capability matching should be a preflight decision, not a promise that execution will succeed. Runtime failures remain possible and must be represented distinctly from “unsupported before execution.” Provider capabilities must not redefine operation semantics.

### 4.4 Operation requirements, execution and results (L3 semantics + L0 execution)

Keep operation meaning with its owning domain. A future operation descriptor should state semantic inputs/outputs, dtype and validity requirements, shape/layout constraints, mutation/aliasing behavior, precision/determinism constraints and observable errors. The registry should select providers against those requirements without becoming the authority for array or tensor semantics.

Execution should make the following observable:

- selected provider and execution target;
- required input/output resources and any transfer/materialization plan;
- start, completion and cancellation behavior;
- synchronization required before results are readable;
- ownership of outputs and temporary resources;
- cleanup on success, error, cancellation and partial transfer;
- diagnostics for bytes copied/transferred, materializations, elapsed time and provider-specific details when actually measured.

No automatic fallback or hidden conversion should be introduced. If a later design permits fallback, the semantic equivalence and conversion costs must be explicit and testable.

## 5. Reconciliation questions for each existing contract

| Existing contract | Questions MID-002 must resolve |
|---|---|
| `NumericStorage` | Is its current ownership metadata a relationship label or a complete lifetime guarantee? How are borrowed/shared aliases kept valid? Which fields remain host/shared-specific? How can it coexist with opaque resources without pretending to own them? |
| `NDArray` | How does a view retain the underlying resource? Which layout facts are semantic versus derived? How are non-contiguous views offered to providers? What exactly triggers materialization, and who owns the result? |
| Tensor and interchange descriptors | How are host/shared descriptors versioned alongside future device descriptors? How are opaque handles, synchronization tokens, stream/queue dependencies and release leases represented without exposing provider internals? What is the compatibility story for current descriptors? |
| `ComputeRegistry` | How are storage locations separated from execution targets? How do operation semantics and layout/resource requirements participate in selection? How are preflight rejection, execution failure, cancellation, synchronization and output ownership distinguished? |
| Conversion and bridge paths | How are zero-copy eligibility and its preconditions reported? How are copy, transfer, materialization, precision loss and metadata loss represented? How do Arrow-style borrowed buffers and chunked remote stores compose with the same lifetime model without conflating their access patterns? |

## 6. Required composition scenarios

The milestone should use ecosystem-shaped scenarios as contract tests, without requiring the corresponding ecosystem adapters to be implemented.

1. **Host view to compute provider:** a strided/reversed NDArray is offered to a provider that accepts only contiguous host input. Preflight identifies the mismatch; any packing is explicit; output lifetime and aliasing are unambiguous.
2. **Borrowed interchange buffer:** a borrowed Arrow-like buffer remains valid while its producer lease is live; release occurs exactly once; a derived view cannot outlive the resource silently.
3. **Host-to-device transfer:** a host NumericStorage-backed array is transferred to an opaque device resource; transfer completion and synchronization are distinct; device output is not exposed as a host typed-array alias.
4. **Provider failure and cancellation:** selection succeeds, execution then fails or is cancelled; temporary resources are released and no hidden fallback occurs.
5. **Remote/chunked materialization:** an asynchronous chunk source yields encoded chunks; decoding/materialization produces an NDArray region with explicit copy/materialization cost; chunk keys are not confused with byte offsets or NDArray strides.
6. **Cross-provider result handoff:** a provider result is consumed by another provider only through an explicit compatible resource path or explicit transfer; diagnostics report the actual path.

## 7. Acceptance and evidence

MID-002 should not close until all of the following are satisfied:

- A source/declaration/test trace maps every existing NumericStorage, NDArray, Tensor descriptor and ComputeRegistry field to its current guarantee and limitation.
- Storage location, execution target, resource identity, ownership/lifetime and logical layout are separately defined.
- Backward compatibility of current host/shared descriptors and CPU Tensor behavior is explicitly specified.
- Provider capability matching distinguishes preflight incompatibility from runtime failure.
- Transfer, synchronization, cancellation, release and partial-failure semantics are specified.
- Copy/transfer/materialization/loss diagnostics are grounded in actual events, not estimates presented as facts.
- The six-layer ownership map is explicit: L2 owns generic resource/lifecycle/capability primitives; L3 owns array/tensor and operation semantics; L0 owns provider-specific allocation, execution and synchronization; L4 owns external interchange mappings; L5 owns selected ecosystem API behavior.
- Composition tests cover the six scenarios above, including CJS/ESM and cross-realm cases where relevant.
- Existing regression suites pass on the exact final PR head; no claim is made from test-source inspection alone.
- Any proposed runtime or public declaration change has a separate reviewed decision and migration/compatibility plan.

## 8. Non-goals and guardrails

- No seventh architectural layer.
- No immediate change to NumericStorage, NDArray, Tensor or ComputeRegistry runtime behavior.
- No new public API or exported class merely to represent a proposal.
- No device allocation implementation, GPU acceleration claim or benchmark claim.
- No automatic planner, graph fusion, implicit transfer or fallback.
- No assumption that every provider supports every dtype/layout/resource.
- No universal zero-copy promise.
- No conflation of remote byte-range access, key/value chunk stores, materialized buffers and device allocations.
- No ecosystem-specific concepts in L2 unless they are genuinely domain-neutral.

## 9. Sequencing

1. Complete ARCH-MIG-003 and ARCH-MIG-004 under the migration-first plan; do not start MID-002 implementation in parallel.
2. Close and qualify MID-001, preserving its current CPU/storage/tabular/Tensor semantics and exact-head test evidence.
3. Re-read current source, declarations, tests and normative layer ownership; refresh the baseline rather than relying on this snapshot.
4. Reconcile this proposal and the existing draft TypeScript sketch into a minimal contract matrix and decision record.
5. Add only missing focused composition tests.
6. Obtain human review of semantic, compatibility and lifecycle decisions before any runtime/public type changes.
7. Implement in small slices only after the contracts are accepted, with existing CPU behavior as the regression baseline.

## 10. Relationship to ecosystem contract research

This milestone is the foundation-level prerequisite for the ecosystem directions in [Ecosystem contract research](ECOSYSTEM-CONTRACT-ARCHITECTURE-RESEARCH.md): Arrow/GeoArrow resource lifetime, Zarr and remote chunk access, and DataFusion/DuckDB provider execution all depend on the same clean separation of storage, execution and lifetime. It deliberately does not implement those integrations.

**Disposition:** Recommended as MID-002, dependent on ARCH-MIG-004 and MID-001. Research/design only; not normative and not an implementation authorization.
