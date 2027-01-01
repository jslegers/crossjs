# Apache Arrow buffer interoperability

**Status: partial, dependency-free primitive-layout adapter.** CrossJS can exchange a defined subset of Arrow-compatible column buffers through `Table.toArrowBuffers()` and `Table.fromArrowBuffers()`. This is a physical columnar buffer contract, not full Apache Arrow compatibility.

## Scope and compatibility boundary

The descriptor uses Arrow's primitive array buffer ordering and schema concepts:

- validity bitmap followed by values for fixed-width numeric, boolean and timestamp arrays;
- validity bitmap, 32-bit offsets and UTF-8 values for string arrays;
- LSB-first validity and boolean bitmaps;
- array offsets on import, including sliced numeric and boolean arrays;
- explicit null counts and schema nullability;
- borrowed contiguous numeric views by default, with materialization for strided, non-numeric and explicitly copied values.

Supported field types are signed/unsigned 8-, 16- and 32-bit integers, float32/float64, boolean, UTF-8, millisecond timestamps without timezone, and signed/unsigned 64-bit integers represented by JavaScript BigInt. BigInt export validates the complete column against the selected signed or unsigned 64-bit domain and throws rather than silently wrapping out-of-range values. The CrossJS `uint8clamped` dtype is represented as Arrow uint8 with `crossjs.dtype` field metadata so its JavaScript clamping semantics are not silently lost.

`copyBehavior` is reported per column:

- `borrowed-view`: contiguous numeric storage is exposed through a byte view sharing the original backing buffer. The consumer must respect the source lifetime and must not transfer/detach the buffer while CrossJS still uses it.
- `materialized`: the values were packed or encoded into a new buffer. This includes strided numeric views, strings, booleans, timestamps and BigInt columns, and all exports requested with `{ copy: true }`.

Validity bitmaps are generated as compact Arrow bitmaps. They are separate from CrossJS's byte-per-row null masks, so exporting nullable columns always creates a validity buffer. Null, NaN and missing values remain distinct: NaN is a valid floating-point value; null is represented by a cleared validity bit.

## API

```js
import { Table } from 'crossjs/util/table';

const table = Table.fromRows([
  { id: 1, label: 'alpha', score: 2.5 },
  { id: 2, label: null, score: NaN }
]);

const buffers = table.toArrowBuffers();
const restored = Table.fromArrowBuffers(buffers);

// Force independent numeric buffers rather than borrowed views.
const owned = table.toArrowBuffers({ copy: true });

// Import external Arrow-layout buffers without retaining their storage.
const detached = Table.fromArrowBuffers(buffers, { copy: true });
```

The descriptor format is `crossjs.arrow-buffer-table`, version 1. Its schema has Arrow-style fields (`name`, `nullable`, `type` and optional metadata); each column carries `length`, `offset`, `nullCount`, ordered `buffers` and `copyBehavior`. Buffer slots are:

| Type | Buffer 0 | Buffer 1 | Buffer 2 |
|---|---|---|---|
| Numeric / timestamp | Validity bitmap or null | Values bytes | — |
| Boolean | Validity bitmap or null | Boolean values bitmap | — |
| UTF-8 | Validity bitmap or null | Int32 offsets bytes | UTF-8 values bytes |

`Table.toArrowData()` remains as a legacy logical-value projection for compatibility. It is not a physical Arrow representation; new integrations should use `toArrowBuffers()`.

## Chunked columns and record batches

`Table.toArrowChunkedBuffers({ chunkSize })` partitions every field into primitive Arrow array chunks. Each field retains its schema; each column reports total length/null count and contains independently encoded chunks. The default chunk size is 65,536 rows. Empty tables retain their schema with one zero-length chunk per field.

`Table.fromArrowChunkedBuffers()` validates field names, per-chunk lengths, aggregate row counts, null counts and nullability before concatenating chunks into the current contiguous CrossJS `Table` representation. The import therefore materializes the combined result; borrowed chunk buffers do not imply that the final `Table` remains chunked.

`Table.toArrowRecordBatches({ batchSize })` emits one shared schema and bounded row batches. The default batch size is 65,536 rows. Empty tables produce one zero-row batch so the schema is retained. `Table.fromArrowRecordBatches()` validates every batch against the shared schema and total row count before concatenating it into a `Table`.

These descriptors model Arrow's chunked-array and record-batch concepts, but they are not IPC messages. Batch export can borrow contiguous numeric slices when permitted; imports currently concatenate batches into CrossJS-owned columns. Set `copy: true` on export to materialize numeric buffers.

## Explicitly not implemented

This subset now supports Arrow-style chunked columns and record-batch grouping over the existing primitive arrays. It still does not claim support for Arrow IPC streams/files, Flight, the Arrow C Data Interface, dictionary encoding, nested list/struct/map/union types, decimal, half precision, large UTF-8/binary, timezone-aware or sub-millisecond timestamps, extension types, or zero-copy conversion of CrossJS's byte-per-row null mask into Arrow validity buffers.

Use Apache Arrow's own libraries for IPC, Flight, C Data Interface and unsupported types. The core CrossJS package does not depend on Apache Arrow JavaScript or Python packages; CI installs pinned Apache Arrow JS and PyArrow versions only as ephemeral conformance dependencies.

## Validation and evolution

The utility suite covers CommonJS/ESM parity, schema and null preservation, UTF-8, booleans, numeric types, timestamps, BigInt, sliced offsets, borrowed versus copied memory, malformed validity/offsets and round trips. The optional Apache Arrow JS 21.2.0 suite validates primitive float32 and UTF-8 import/export, sliced offsets, validity versus NaN, chunked columns and record batches. The PyArrow 23.0.1 suite independently validates ESM and CommonJS primitive, chunked-array and record-batch exports and imports, including sliced input buffers with non-zero offsets. These checks cover only the documented primitive subset, not broad Arrow compatibility. IPC streams/files, Flight, the C Data Interface, dictionary encoding and nested types remain separate future milestones. Every addition must preserve the explicit copy/ownership contract and be tested against an independent Apache Arrow implementation before claiming ecosystem compatibility.


### Integer schema validation

Arrow integer fields must declare signedness explicitly as a boolean. CrossJS rejects malformed integer schemas rather than guessing unsigned semantics. The optional `crossjs.dtype=uint8clamped` metadata is accepted only with an unsigned 8-bit Arrow integer; attaching it to another integer width or signedness is rejected to prevent reinterpretation of the wrong bytes.


The built-in ESM/CommonJS regression suite additionally checks JavaScript Date minimum/maximum millisecond boundaries, null preservation, and rejection of unsupported microsecond and timezone-aware timestamp descriptors and values outside the JavaScript Date range. These checks establish the current Date-backed boundary; they do not imply sub-millisecond timestamp support.

## Temporal boundary

CrossJS Date values are epoch-millisecond instants with no retained timezone identity. The Arrow subset accepts only timezone-null millisecond timestamp fields and checks the JavaScript Date range on import. Microsecond/nanosecond units and timezone-bearing descriptors are rejected rather than truncated or silently relabeled. Export uses the Date epoch milliseconds and does not claim timezone-aware timestamp fidelity. Date JSON uses ISO-8601 UTC strings; this preserves the instant at millisecond precision, not the original display timezone.
