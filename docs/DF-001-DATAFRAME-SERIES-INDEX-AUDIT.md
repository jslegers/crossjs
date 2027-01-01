# DF-001: Table, Series and TableIndex behavior audit

**Status:** evidence-backed first draft. This is a source-and-test inventory, not a production-readiness assessment or a claim of full pandas/Polars parity.

**Machine-readable record:** [conformance/df-001-dataframe-series-index-audit.json](../conformance/df-001-dataframe-series-index-audit.json)

## Executive finding

CrossJS has a substantive **eager columnar Table**, a **labelled Series**, and a standalone **TableIndex**. These share the existing Column/ValueColumn and nullable-value contracts. There is meaningful behavior around duplicate labels, label alignment, joins, grouping, serialization and Arrow-compatible buffers.

This is more than a toy table wrapper, but it is not a full pandas or Polars implementation:

- The core is eager; it does not expose a lazy query plan or optimizer.
- Table joins are column-key joins, not index joins.
- The index is a single ordered label axis, not a categorical or hierarchical index system.
- Some convenience projections are intentionally lossy, and a few TypeScript signatures do not yet describe the runtime value model precisely.

## 1. TableIndex

Public declaration: [types/util.d.ts](../types/util.d.ts). The implementation lives in [src/util/table.cjs](../src/util/table.cjs).

TableIndex is immutable and independent of column buffers. It preserves ordered labels and supports strings, numbers (including NaN and infinities), BigInts, booleans, Dates, null and undefined. Dates are cloned. NaN and infinities are encoded explicitly in the versioned JSON representation.

The API includes:

- getAt(position) for positional access.
- positionOf(label) for the first matching position.
- positionsOf(label) for every matching position.
- slice, take, iteration, toArray, equals, toJSON and fromJSON.

Duplicate labels are supported rather than rejected. The default Table index is a materialized numeric label sequence; there is no dedicated RangeIndex type. equals compares label sequences but does not compare the optional index name.

**Current gaps:** no categorical, hierarchical/MultiIndex, interval or timezone-aware index; no first-class union/intersection/reindex/sort/join API.

## 2. Table

The public class is Table, not a drop-in pandas DataFrame. It is an eager columnar abstraction backed by numeric Column and heterogeneous ValueColumn instances. TableDType includes numeric types plus string, boolean, date, bigint and mixed.

Implemented operations include:

- Construction from columns and rows, with optional explicit row count, dtypes and index.
- Column selection/drop, row slicing/taking/filtering, adding and renaming columns.
- Sorting, distinct, composite grouping and count/sum/mean/min/max aggregation.
- Inner, left, right and full joins on one or more column keys.
- JSON version 2 serialization, with version 1 input compatibility.

### Join and index behavior

Joins use column keys. If on is omitted, the current implementation uses all common column names. Duplicate matches produce Cartesian row matches. A matched or left-preserved row retains its left source index label; a right-only row retains its right source label. Duplicate matches can therefore intentionally repeat the same index label.

Null and missing join keys do not match one another; NaN is a valid key and can match NaN. BigInt join keys are supported. These behaviors are tested and should be treated as explicit contract decisions, not assumed to be universal pandas/SQL behavior.

groupBy returns an array of { key, table } groups. aggregate creates a new Table with a default index; it does not create a hierarchical grouped index.

### Important gaps

- No lazy query plans, expression engine, optimizer, streaming execution or Polars-style LazyFrame contract.
- No index-based join API, MultiIndex, categorical index, pivot/unstack/stack, resample, rolling/window or as-of join.
- The Table implementation exposes an underscore-prefixed _columns Map that is still externally reachable and mutable.
- CSV is a lossy text projection: null and missing both serialize as blank, blank input becomes null, and index/type metadata are not preserved.

## 3. Series

Series is a one-dimensional labelled abstraction composed from the shared Column and TableIndex contracts. It exposes explicit positional getAt/iloc and label-based loc/at access.

- A unique loc(label) returns a scalar; duplicate labels return a Series containing all matching positions.
- at(label) requires exactly one match.
- take, slice, filter, map and rename preserve labels.
- Arithmetic includes add, subtract, multiply and divide for numeric scalars or another Series.

### Alignment behavior

If both complete indexes are equal, arithmetic pairs values positionally, including duplicate labels. If indexes differ, the implementation performs an outer label alignment. Duplicate labels form the Cartesian product of matching positions; unmatched labels receive missing values. The output order follows left first-seen label groups and then right-only groups.

Missing/undefined takes precedence over null; null is preserved when neither side is missing; valid NaN propagates through the numeric operation. Independent pandas alignment fixtures cover duplicate-index cases.

### Important gaps

- The alignment engine is not a general pandas Index engine; ordering, label type and name behavior need an explicit contract.
- toObject() stringifies labels into object keys. Duplicate labels overwrite earlier values, and different label types can collide. It is not a lossless representation.
- TypeScript arithmetic signatures currently accept Series<number> and return Series<number>, while the runtime TableDType model includes BigInt. BigInt Series arithmetic needs a deliberate runtime/type contract.
- When indexes differ, the result index name is inherited from the left Series even when it is null and the right index has a name.
- No broad ufunc/operator dispatch, grouped Series, rolling/window, resample or categorical/MultiIndex behavior is evidenced.

## 4. Interchange boundaries

### Arrow-compatible buffers

CrossJS exposes primitive Arrow-compatible buffer descriptors, chunked buffers and record-batch descriptors. Numeric contiguous columns can be borrowed as views; strided/copied layouts are materialized. Schema and validity metadata are explicit, and BigInt export checks signed/unsigned 64-bit bounds.

This API is **not Arrow IPC or the Arrow C Data Interface**. Arrow validity cannot preserve CrossJS's separate null and missing states; current export rejects lossy missing-value cases instead of silently collapsing them. The declared timestamp primitive is millisecond precision with null timezone.

### CSV

CSV is a text projection, not a lossless table serialization. It does not preserve the TableIndex or dtype schema, and blank fields collapse null/missing distinctions.

### JSON

Table JSON version 2 and Series JSON version 1 preserve the index and special values including Date, BigInt, missing, NaN and infinities. These are the current lossless structured round-trip paths for the covered value model.

## 5. Target compatibility boundaries

| Target | Current fit | Main missing behavior |
|---|---|---|
| pandas DataFrame / Series / Index | Meaningful eager subset: labelled data, duplicate indexes, alignment, joins, null/missing distinction and buffer projections | Broader Index families, operations, type rules and exact ordering semantics |
| Polars DataFrame / LazyFrame | Columnar eager Table is a comparison point | Lazy plans, expressions, optimizer, streaming and Polars execution semantics |
| GeoPandas | Table/Series/index foundations | Geometry dtype, CRS propagation and spatial operations |
| xarray | Labelled one-dimensional Series is adjacent | Named multidimensional dimensions, coordinates, alignment and lazy/chunked arrays |
| Apache Arrow | Explicit primitive buffers, chunks and record batches | IPC/C Data Interface and a representation for missing distinct from null |

The implementation should not make core Table lazy merely to appear Polars-like. If lazy execution is later added, it should be a separate contract and implementation surface. Likewise, GeoPandas and xarray require domain-specific geometry/coordinate/dimension semantics beyond a generic table.

## 6. Candidate ownership in the six-layer architecture

This is a proposed mapping, not permission to move files yet.

- **Foundation:** NumericStorage/dtype and reusable low-level nullable/missing mask/buffer primitives. **Domain:** Column/ValueColumn semantic objects, TableIndex alignment/relational semantics, and Table/Series operations.
- **Domain:** Table/Series semantics, alignment, joins, grouping, aggregation, sorting and distinct.
- **Interoperability:** Arrow-compatible buffers/chunks/record batches, CSV and JSON adapters.
- **Ecosystems:** separate pandas/Polars-compatible facades, each preserving its own public behavior and execution model.
- **Env:** provider-specific execution only if later required; the current eager table/index implementation is not an environment provider.
- **Shared:** only tiny layerless helpers that remain independent of data-frame semantics.

The current src/util location is legacy organization. Do not move TableIndex, Column, Table or Series wholesale until the top-down contracts and the other bottom-up inventories agree.

## 7. Contract questions before migration

1. Is TableIndex equality label-only, or should the index name participate?
2. What is the required outer-alignment order for duplicate labels and incomparable label types?
3. Should duplicate-label toObject() fail, or should a separate lossless entries representation be added?
4. What is the BigInt arithmetic/promotion contract, especially division and mixed number/BigInt operands?
5. Are null/missing join keys intentionally non-matching for all join types, and should NaN match NaN?
6. Should index joins be a separate API from column-key joins?
7. What index should groupBy/aggregate return?
8. Should CSV offer explicit options for index and missing-value preservation, or remain a documented lossy projection?
9. Which Arrow boundary is the actual target: custom buffers, Arrow JS vectors, IPC, C Data Interface or a selected subset?
10. Which eager behaviors are stable domain contracts before any lazy query layer is considered?

## 8. Recommended migration sequence

1. Preserve null/missing/NaN, BigInt and duplicate-index behavior as explicit contract tests.
2. Resolve BigInt TypeScript signatures and the lossy toObject() behavior before strengthening pandas claims.
3. Keep TableIndex/Column value primitives in foundation and Table/Series semantics in domain.
4. Keep CSV/Arrow/JSON format adapters in interoperability, with explicit loss policies.
5. Build separate pandas and Polars ecosystem facades rather than folding lazy semantics into the core Table.
6. Reconcile this audit with the tensor/compute and top-down architecture contracts before moving source.

## Evidence files

- [Table and Series implementation](../src/util/table.cjs), [Series implementation](../src/util/series.cjs), [Column implementation](../src/util/column.cjs)
- [Public declarations](../types/util.d.ts)
- [Series behavior tests](../test/util/series.test.mjs), [Table/Column/Arrow behavior tests](../test/util/storage-column.test.mjs)
- [Independent pandas duplicate-alignment fixtures](../conformance/pandas-series-alignment/reference-fixtures.json)
