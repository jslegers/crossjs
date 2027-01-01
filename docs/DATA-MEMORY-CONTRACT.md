# Canonical dtype and memory contract

CrossJS uses one dtype registry for its numerical storage, multidimensional arrays and nullable numeric columns. The registry is deliberately independent of NumPy, Arrow, WebGPU and other external runtimes.

## Canonical dtype registry

`util/dtype` exports:

- `NUMERIC_DTYPES`: immutable mapping from numeric dtype names to their typed-array constructors.
- `DTYPE_INFO`: immutable descriptors for numeric and primitive logical types.
- `getDTypeInfo(name)`: retrieve a validated descriptor or throw for an unknown dtype.
- `isNumericDType(name)`: distinguish types backed by `NumericStorage`.
- `dtypeForTypedArray(view)`: map a supported typed-array constructor to its canonical dtype.
- `inferNumericDType(value, fallback)`: infer a supported numeric dtype, with an explicit validated fallback.

Numeric dtypes currently supported by `NumericStorage` and `NDArray` are `float64`, `float32`, `int32`, `uint32`, `int16`, `uint16`, `int8`, `uint8` and `uint8clamped`. Logical table-column types include `bigint`, `string`, `boolean`, `date` and `mixed`. The latter are not silently coerced into numeric storage.

## Memory metadata

The shared contract distinguishes:

- **Memory domain:** `host` for ordinary `ArrayBuffer` storage and `shared` for `SharedArrayBuffer` storage.
- **Ownership:** `owned`, `borrowed` or `shared`. This describes the CrossJS storage wrapper's relationship to its backing allocation; it is not a claim that external producers have no other references.
- **Read-only state:** a CrossJS access contract. JavaScript typed arrays do not provide general immutable memory, so external mutation of a borrowed buffer remains possible. High-level mutators such as NDArray.set() and Column.set() enforce the flag, but raw aliases remain an escape hatch: NumericStorage.data, NumericStorage.buffer, NumericStorage.toTypedArray() without { copy: true }, NDArray.data, Column.data and the public null/missing masks can be mutated directly. The flag is therefore not a guarantee of immutable backing memory; callers requiring isolation must copy the data and must not expose mutable aliases.
- **Contiguity and alignment:** `NumericStorage` is a contiguous typed-array span; `alignment` reports whether its byte offset satisfies the element alignment. `NDArray` separately exposes shape, element strides and offset, and may be non-contiguous.
- **Lifetime:** views retain their backing storage object, but CrossJS cannot revoke arbitrary external references or prevent a transferred `ArrayBuffer` from being detached. Callers must keep borrowed/shared buffers valid for the duration of their use.

`NumericStorage`, `NDArray` and numeric `Column` expose memory-domain and ownership metadata. A `ValueColumn` stores JavaScript values and reports host/owned storage; it is not a typed numeric view.

## Temporal and timestamp semantics

- The current logical date type is JavaScript Date, which represents an epoch-millisecond instant. It has millisecond precision and no retained IANA timezone or original local-zone identity; ISO JSON serialization is UTC.
- Date values are held in ValueColumn rather than NumericStorage. Valid Date inputs are snapshotted on construction and set, and Date values returned through get/toArray are cloned. Invalid Date values are rejected. Raw public value arrays remain mutable aliases; read-only is not deep immutability. TableIndex.labels is frozen structurally but its Date elements remain mutable through direct property access; getAt/toArray return clones.
- TableIndex snapshots Date labels and compares them by epoch milliseconds.
- Arrow timestamp interchange is restricted to timezone-null/naive millisecond timestamps. Import rejects other units, timezone metadata and values outside the JavaScript Date range; export writes the Date epoch milliseconds. No microsecond/nanosecond precision or timezone identity is preserved or claimed.
- The date DTypeInfo entry is a logical timestamp descriptor, not a NumericStorage typed-array dtype. Duration, time-of-day, timezone-aware zoned timestamps and high-precision timestamps remain separate future types; they must not be silently coerced to Date.

## Ownership and transfer lifecycle

- `owned` describes storage allocated by CrossJS; `borrowed` describes a wrapper over an externally supplied allocation; `shared` describes a SharedArrayBuffer-backed allocation. These are provenance/relationship labels, not exclusive ownership, reference counts or disposal guarantees. Views retain the source allocation's ownership label.
- NumericStorage wraps same-realm typed arrays and raw ArrayBuffers without copying by default; raw ArrayBuffer and typed-array imports are borrowed unless copied. A cross-realm typed array is normalized into a local typed-array allocation and is therefore owned. SharedArrayBuffer inputs are shared by default.
- `NumericStorage.clone()` creates independent owned storage. `view()` creates a shared subspan and preserves ownership and read-only metadata.
- `toTransferable()` copies by default. With `{ copy: false }`, an ordinary ArrayBuffer is placed in the transfer list; when the caller performs the transfer, the original buffer and every alias to it are detached. The sender-side NumericStorage wrapper does not provide a separate disposal or detached-state API. Callers must not use detached storage as if it still contained its original values.
- SharedArrayBuffer is never placed in a transfer list. With `{ copy: false }`, the descriptor shares the same allocation; synchronization and race prevention remain the caller's responsibility.
- `fromTransferable()` validates the versioned descriptor and restores non-shared buffers as borrowed storage and SharedArrayBuffer-backed data as shared storage. The descriptor preserves read-only metadata; tensor interchange additionally preserves shape, strides, offset and view layout.
- Read-only is a high-level access guard only. Public typed-array and buffer aliases remain mutable, so callers requiring isolation must copy and avoid exposing raw aliases.

## Storage memory domains versus compute placement

`NumericStorage.memoryDomain` is an allocation property with the values `host` (ArrayBuffer) and `shared` (SharedArrayBuffer). `Tensor.device` currently reports `cpu`. By contrast, `ComputeRegistry.capabilities.memoryDomains` and its selection option are provider execution-placement labels, currently used with values such as `cpu` and `webgpu`. These vocabularies are not interchangeable: a CPU kernel may consume host or shared storage, and a future GPU provider may require an explicit upload from host storage. Adapters must map storage allocation domain to provider execution capability explicitly rather than comparing the strings directly.

## NDArray shape, layout and view semantics

- Shape dimensions are non-negative safe integers. A non-empty shape must have a safe-integer element count. Any shape containing a zero-length axis has size zero, even when the product of its other dimensions would exceed the safe-integer range.
- Strides are measured in elements, not bytes; offset is an element offset into the shared NumericStorage. Reachable storage bounds are validated, including negative strides.
- Transpose, slice, reverse, broadcast, view and contiguous reshape create storage-sharing views. Negative-step slicing is supported. A reshape requires contiguous layout; it does not silently materialize.
- Broadcast views use zero strides where an axis is expanded and are marked read-only for high-level mutation. The underlying data remains a mutable JavaScript typed-array alias; read-only is not physical immutability.
- copy, take and takeAlongAxis materialize independent storage. astype materializes unless the requested dtype is unchanged and copy:false is supplied, in which case it returns the same instance.
- Empty arrays are contiguous by definition. Their strides must remain safe integers, but no element is reachable and consumers must not infer a physical allocation from stride products.

## Interchange rules

- Views preserve dtype and share storage unless an operation explicitly requests a copy.
- Dtype changes require an explicit conversion or newly allocated storage; a dtype label never reinterprets an existing buffer.
- Nullable numeric columns keep null validity separate from numeric payloads. A payload value such as `NaN` remains distinct from `null`.
- Shared memory is reported as `shared`; it is not automatically thread-safe. Synchronization remains the caller's responsibility. NumericStorage version-1 transferable descriptors include an optional `readonly` boolean; older descriptors without it remain readable and default to writable. Tensor descriptors also carry the array-level read-only flag.
- Device memory (WebGPU, CUDA, etc.) is not represented as host storage. Future device adapters must expose transfers and synchronization explicitly rather than mislabeling device buffers as zero-copy host views.

## Compatibility and scope

This milestone centralizes the current CrossJS dtype vocabulary and host/shared memory metadata. It does not claim complete NumPy dtype semantics, arbitrary precision numerical storage, Arrow IPC, GPU memory ownership, or automatic lifetime management. New external adapters should map their richer type systems onto this registry only when semantics are lossless; otherwise they must retain explicit adapter-specific metadata.


## Elementwise array operations

`NDArray` binary elementwise operations support NumPy-style trailing-axis broadcasting for numeric arrays and scalar numbers. The implementation aligns operand strides with the broadcast output shape and reads directly from the original views; it does not need to materialize expanded broadcast operands.

`add`, `subtract`, `multiply` and `divide` accept an optional `{ dtype }` option to choose the allocated output dtype. For compatibility, the default output dtype remains `float64`. Selecting a narrower or integer dtype is an explicit conversion and follows the destination typed-array's normal assignment semantics. Broadcast views themselves remain read-only.


## Numeric promotion policy

`promoteNumericDTypes(...dtypes)` exposes a deterministic CrossJS numeric promotion policy. It preserves integer signedness where representable, widens mixed signed/unsigned operands when a supported signed type can represent both domains, and uses `float64` when the current typed-array registry has no safe wider integer representation. Floating-point combinations remain `float32` only when the integer operand is at most 16 bits; wider integer domains promote to `float64`. `uint8clamped` participates as an unsigned 8-bit dtype.

`NDArray.add`, `subtract`, `multiply` and `divide` accept `{ dtype: 'promote' }` to opt into this policy. The legacy default remains `float64`, and an explicit concrete dtype continues to request destination typed-array conversion semantics. This is intentionally a bounded CrossJS policy, not full NumPy scalar/weak-type promotion or a universal casting lattice. Nullability remains a separate Column validity-mask concern; numeric `NDArray` does not encode null values.


## Numeric casting policy

`canCastNumericDType(source, target, casting)` reports whether a conversion is permitted at the dtype level. Supported policies:

- `no`: only identical dtypes.
- `safe`: destination represents the complete source dtype domain without loss. Integer-to-float conversions are safe only when the destination mantissa can represent every source integer exactly.
- `same-kind`: integer-to-integer conversions except signed-to-unsigned, integer-to-float, and float-to-float conversions; float-to-integer and signed-to-unsigned are rejected. This follows NumPy's dtype-level `same_kind` directionality: unsigned-to-signed is permitted, while signed-to-unsigned is not.
- `unsafe`: any supported numeric dtype pair; conversion follows JavaScript typed-array assignment semantics, including truncation, wraparound and Uint8ClampedArray clamping.

`castNumericArray(values, target, { sourceDType, casting })` materializes the requested destination typed array after applying the dtype-level policy. `NDArray.astype()` applies the same rules while reading strided views in logical order. `Column.astype()` carries the null validity mask independently of its numeric payload, so a `null` remains null and a numeric `NaN` remains a valid NaN. These policies are dtype-level: `safe` guarantees that every value in the source dtype's representable domain fits, rather than inspecting a particular data sample.


## Null, missing and NaN semantics

Numeric `Column` values use two independent validity masks:

- `null` is an explicit null and contributes to `nullCount`.
- `undefined` is a missing value and contributes to `missingCount`. Table joins do not match rows whose join key is either `null` or `undefined`; outer joins retain those rows as unmatched records.
- `NaN` is an ordinary, valid floating-point payload; it is neither null nor missing.

`Column.get()`, `toArray()`, slicing, filtering, casting and JSON round-trips preserve these three states. `Column.astype()` converts only valid numeric payloads and carries both masks unchanged. Setting a cell to `null`, `undefined` or a number updates the corresponding validity state.

A numeric column containing null or missing values cannot be converted to an `NDArray` without an explicit `{ nulls: 'zero' }` policy. Arrow's primitive validity bitmap has only one invalid state, so CrossJS rejects Arrow buffer/chunked/batch export when a column contains missing values rather than silently collapsing missing into null. Consumers that need Arrow export should make that normalization explicit before export.

Numeric casting policies are additionally checked against independent NumPy `can_cast` reference cases in `conformance/numeric-casting/reference-fixtures.json`. This is a targeted dtype-level conformance set, not a claim of complete NumPy casting parity.


### Operation behavior matrix

| Operation | null | undefined (missing) | NaN |
|---|---|---|---|
| Numeric Column | Null mask; counted in nullCount | Missing mask; counted in missingCount | Valid numeric payload |
| NDArray conversion | Requires explicit nulls: 'zero' normalization | Same explicit fill policy | Remains NaN |
| Series arithmetic | Propagates null unless either operand is missing | Missing propagates and takes precedence over null | Arithmetic NaN propagates |
| Table groupBy / distinct | Separate key category | Separate key category | Separate valid numeric key category |
| Table join key | Never matches another null key | Never matches another missing key | NaN keys match NaN keys under current CrossJS token semantics |
| Table aggregate | Excluded from count/sum/mean/min/max | Excluded from count/sum/mean/min/max | Counted as valid; sum/mean/min/max propagate NaN |
| Table sort | Shared nullish bucket | Shared nullish bucket, stable source order | After ordinary non-null values; stable among NaNs |
| JSON (primitive/numeric values) | Preserved | Preserved with explicit marker | Preserved with explicit marker |
| Arrow primitive buffers | Represented by validity bit clear | Export rejected; no separate Arrow missing state | Valid payload, validity bit set |
| Table CSV | Written as empty field; reads back as null | Written as empty field; reads back as null | Written as text NaN; type is not restored |

Table.toCSV() / Table.fromCSV() are a text projection, not a lossless typed interchange. Empty strings also become null on import; non-empty values return as strings; single-column blank records may be discarded as empty lines. Use versioned Table JSON or Arrow buffers when their respective contracts fit.

**Open JSON edge case:** mixed ValueColumn and Series values may contain ordinary objects. The current JSON decoder reserves marker-shaped objects such as { __crossjsMissing: true }, { __crossjsNumber: 'NaN' } and { __crossjsDate: '...' }. A user object with one of those shapes can be mistaken for an encoded special value. A versioned escape/envelope contract is needed before claiming lossless JSON round-trips for arbitrary object-valued mixed cells.

## Table row indexes and label semantics

`TableIndex` is an immutable ordered sequence of scalar labels. Duplicate labels are allowed, and `positionsOf(label)` returns every matching row position. A Table without an explicit index receives the default integer labels `0..rowCount-1`.

Table row access remains positional: `row(position)` and `get(position, column)` do not become label-based. Use `Table.loc(label)` to select all rows matching a label; the result retains the matching labels, including duplicates. Slicing, filtering, sorting, taking, selecting, dropping, adding columns and renaming preserve the row index.

Table JSON version 2 serializes the index (including Date, BigInt, missing and non-finite labels); version 1 input remains readable and receives a default integer index. The current CSV and Arrow primitive-buffer interchange formats intentionally omit the row index. Column-key joins preserve source row labels: matched and left-only rows retain the left label, while right-only rows in right/full joins retain the right label. Duplicate matches therefore repeat the left label. The output index name uses the left index name when present, otherwise the right index name. This is a CrossJS provenance-preserving policy, not a claim of pandas merge-index parity.


### Aggregation semantics

`Table.aggregate()` treats both `null` and `undefined` as absent values for count, sum, mean, min and max. NaN remains a numeric value and propagates through mean/min/max. BigInt columns support sum, min, max and count without Number coercion; mean rejects BigInt because converting it to Number can lose precision. Empty sums return the additive identity (`0` or `0n`); empty counts return zero; empty mean/min/max return null.


### Sorting semantics

`Table.sortBy()` treats `null` and `undefined` as one nullish bucket, ordered first or last according to the existing `nulls` option (default: last). NaN sorts after ordinary non-null values and is stable relative to other NaN values. Equal values retain source order.


Table JSON value columns encode BigInt values with an explicit decimal-string marker and restore them as BigInt. This preserves values outside Number's safe-integer range across JSON.stringify/parse round-trips. Arrow primitive-buffer export is narrower: BigInt values must fit the selected signed or unsigned 64-bit domain; out-of-range values are rejected rather than wrapped.


Arrow integer imports validate that signedness is an explicit boolean. The CrossJS `uint8clamped` metadata marker is valid only for unsigned 8-bit Arrow storage; incompatible metadata is rejected rather than reinterpreting a buffer with a different element width.
