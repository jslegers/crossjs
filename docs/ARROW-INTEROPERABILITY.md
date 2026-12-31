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

Supported field types are signed/unsigned 8-, 16- and 32-bit integers, float32/float64, boolean, UTF-8, millisecond timestamps without timezone, and signed/unsigned 64-bit integers represented by JavaScript BigInt. The CrossJS `uint8clamped` dtype is represented as Arrow uint8 with `crossjs.dtype` field metadata so its JavaScript clamping semantics are not silently lost.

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

## Explicitly not implemented

This subset does not claim support for Arrow IPC streams/files, Flight, the Arrow C Data Interface, chunked arrays/record batches, dictionary encoding, nested list/struct/map/union types, decimal, half precision, large UTF-8/binary, timezone-aware or sub-millisecond timestamps, extension types, or zero-copy conversion of CrossJS's byte-per-row null mask into Arrow validity buffers.

Use Apache Arrow's own libraries for IPC, Flight, C Data Interface and unsupported types. An optional adapter may be added later; the core CrossJS package does not depend on Apache Arrow JavaScript or Python packages.

## Validation and evolution

The utility suite covers CommonJS/ESM parity, schema and null preservation, UTF-8, booleans, numeric types, timestamps, BigInt, sliced offsets, borrowed versus copied memory, malformed validity/offsets and round trips. Future extensions should add chunked arrays and dictionary encoding before broader nested types or IPC integration. Every addition must preserve the explicit copy/ownership contract and be tested against an independent Apache Arrow implementation before claiming ecosystem compatibility.
