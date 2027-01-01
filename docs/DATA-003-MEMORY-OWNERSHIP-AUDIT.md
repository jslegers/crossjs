# DATA-003 ownership, mutability, memory domains and transfer audit — first draft

**Status:** first evidence-backed audit draft; not a 1.0.0 contract approval.
**Work item:** DATA-003
**Branch / PR:** `dev/architecture-audit-quality` / [PR #196](https://github.com/jslegers/crossjs/pull/196)

## Scope and method

This audit traces NumericStorage construction and allocation, ownership labels, views and cloning, read-only propagation, exposed raw buffers, ArrayBuffer and SharedArrayBuffer handling, transferable descriptors, structured-clone detachment, Tensor interchange and Transformers.js adapters, ComputeRegistry provider placement vocabulary, public declarations and tests.

## Verified state model

| Event / source | Default result |
|---|---|
| `NumericStorage.allocate(n)` | owned host storage |
| Same-realm typed-array input, no copy | borrowed; shares input buffer |
| Raw ArrayBuffer input, no copy | borrowed; shares input buffer |
| `copy: true` for typed array, raw buffer or existing storage | independent owned host storage |
| SharedArrayBuffer input | shared memory domain and shared ownership by default |
| Cross-realm typed-array input | copied into local typed-array allocation; owned |
| Cross-realm raw ArrayBuffer input | accepted through intrinsic brand check; borrowed unless copied |
| `view()` | shares allocation and preserves ownership/read-only metadata |
| `clone()` | independent owned storage |
| `toTransferable()` | copies by default; copied buffer is transferable |
| `toTransferable({ copy: false })` with ArrayBuffer | original buffer is in transferList; actual transfer detaches all aliases |
| `toTransferable({ copy: false })` with SharedArrayBuffer | same shared allocation, empty transferList |
| `fromTransferable()` | non-shared storage is borrowed; shared storage is shared; read-only metadata is restored |

## Findings

### D003-F01 — Invalid explicit allocation options can be silently treated as defaults

**Severity:** medium validation correctness.
**Status:** fixed in this draft.

The prior implementation used truthiness defaults for `byteOffset`, null-source `length` and `ownership`. Explicit `NaN`/null byte offsets could become zero, invalid null-source lengths could become zero, and empty/null ownership labels could be replaced by inferred defaults. The draft now distinguishes omitted values from invalid supplied values, validates allocation lengths at the static allocator, and validates transferable descriptor fields.

### D003-F02 — Raw cross-realm ArrayBuffer inputs are not recognized by instanceof

**Severity:** medium interoperability correctness.
**Status:** fixed in this draft.

Typed-array dtype detection is cross-realm aware, and SharedArrayBuffer uses an intrinsic brand getter. Raw ArrayBuffer input previously used `instanceof ArrayBuffer`, which fails for a genuine buffer from another realm. The storage layer now uses the intrinsic ArrayBuffer byteLength getter as a brand check, matching the SharedArrayBuffer approach. ESM/CJS tests cover both cross-realm buffer types.

### D003-F03 — Zero-copy transfer is destructive for ordinary ArrayBuffer aliases

**Severity:** high lifecycle consequence; behavior is intentional.
**Status:** tested and documented.

The default transferable path copies. The explicit `copy:false` path exposes the original ArrayBuffer in the transfer list. Once the caller actually transfers it, all sender-side aliases are detached. The NumericStorage wrapper does not track a separate detached state or offer disposal. This is a deliberate zero-copy contract, not a non-destructive view operation. Tests now perform a real structuredClone transfer and verify detachment and receiver values.

SharedArrayBuffer is different: it is not transferable and remains shared; the transfer list is empty. Tests verify shared mutation visibility after descriptor restoration.

### D003-F04 — Storage allocation domain and compute execution placement share a name but not a vocabulary

**Severity:** medium architecture ambiguity.
**Status:** documented; no public rename in this draft.

NumericStorage uses `host` and `shared` for allocation backing. ComputeRegistry uses provider execution-placement labels such as `cpu` and `webgpu`; Tensor.device currently reports `cpu`. These are different axes. The docs now state that adapters must map them explicitly. A future API revision may rename the compute-side field, but changing a public name requires a separate compatibility decision.

### D003-F05 — Read-only metadata does not prevent mutation through raw aliases

**Severity:** medium safety clarification.
**Status:** documented.

NDArray and Column mutators enforce read-only state, and Tensor forwards the same guard. Public `data`, `buffer`, `toTypedArray()` without copy, and nullable masks remain mutable aliases. Shared memory is also not automatically synchronized. The existing contract is retained and clarified.

### D003-F06 — Ownership labels do not model lifetime or exclusive ownership

**Severity:** medium semantic clarification.
**Status:** documented; no lifecycle manager introduced.

Ownership is a wrapper/allocation relationship label. Views can share an allocation while retaining its provenance label; borrowed storage can have many external aliases; shared storage has no synchronization guarantee. There is no reference counting, release/dispose operation or explicit detached-state machine. Consumers must manage lifetime and transfer timing.

## Draft decisions

1. Recognize genuine cross-realm ArrayBuffer and SharedArrayBuffer instances using intrinsic brand checks.
2. Reject invalid explicit length, byteOffset, ownership and transferable descriptor values rather than coercing them to defaults.
3. Preserve copy-by-default transfer and explicit destructive `copy:false` transfer semantics.
4. Keep `host/shared` allocation domains separate from `cpu/webgpu` execution-placement labels; adapters own explicit mapping.
5. Keep read-only as a high-level access contract and ownership as provenance/relationship metadata, not physical immutability or lifecycle management.

## Evidence and verification

- `src/util/storage.cjs` / generated ESM: construction, allocation, ownership, raw buffers and transfer descriptors.
- `src/util/nd-array.cjs`: view aliasing, read-only propagation and raw data exposure.
- `src/util/column.cjs`: column storage sharing, mask aliases and read-only mutation guards.
- `src/util/ml/tensor.cjs`: CPU device metadata, tensor transfer and external Transformers.js interop.
- `src/util/ml/compute.cjs`: provider execution-placement capabilities.
- `types/util.d.ts`: ownership, memory domain, transferable descriptor and tensor declarations.
- `test/util/storage-column.test.mjs` and `test/util/ml-tensor.test.mjs`: ownership, readonly, transfer, shared-memory and tensor-layout tests.

Targeted ESM/CJS validation, cross-realm buffer tests, invalid-option tests and actual transfer/detachment tests are included in this draft. Full CI passed on PR merge commit `94bf980adc10f71fc1093e6590f455756522a231`: Node 18/20/22/24 full tests and coverage, generated source/API documentation, TypeScript contracts, browser jobs on Chromium/Firefox/WebKit/Edge, Node/runtime, Cloudflare Worker, Apache Arrow JS, PyArrow and Transformers.js integration. API accuracy also passed.
