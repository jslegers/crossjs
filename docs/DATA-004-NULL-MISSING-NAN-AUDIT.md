# DATA-004 null, missing and NaN semantics audit — first draft

**Status:** first evidence-backed audit draft; not a 1.0.0 contract approval.
**Work item:** DATA-004
**Branch / PR:** dev/architecture-audit-quality / PR #196

## Scope and method

This audit traces the two numeric Column masks, logical ValueColumn states, Series alignment and arithmetic, Table grouping/distinct/join/sort/aggregation, JSON serialization, CSV projection, Arrow validity buffers, explicit NDArray fill conversion, and public TypeScript declarations. It separates null, missing/undefined and NaN as independent states.

## Canonical state definitions

- **Null:** explicit absence, represented by the numeric Column null mask or a literal null in ValueColumn.
- **Missing:** absent/undefined value, represented by a separate numeric Column missing mask or literal undefined in ValueColumn.
- **NaN:** valid IEEE floating-point payload. It is not a validity state and does not increment either count.
- A single Column position cannot be both null and missing. Setting a value clears the other mask.
- Numeric NDArray has no nullable representation. Conversion from a nullable Column requires an explicit fill policy.

## Operation behavior matrix

| Operation | Null | Missing / undefined | NaN |
|---|---|---|---|
| Column get/count | null; nullCount | undefined; missingCount | numeric value; neither count |
| Column slice/cast/JSON | preserved | preserved | preserved |
| NDArray conversion | explicit fill required | same explicit fill required | preserved |
| Series binary arithmetic | propagates null unless missing also present | missing takes precedence over null | ordinary numeric arithmetic |
| Table groupBy/distinct | distinct key category | distinct key category | distinct valid numeric key |
| Table join keys | null never matches null | missing never matches missing | NaN keys match under current token semantics |
| Table sort | nullish bucket | same nullish bucket, stable source order | after ordinary values, stable among NaNs |
| Table aggregate | excluded | excluded | counted as valid; numeric reductions propagate NaN |
| Table JSON | preserved | explicit missing marker | explicit non-finite marker |
| Series JSON | preserved | explicit missing marker | explicit non-finite marker |
| Arrow primitive buffers | validity bit clear | export rejected; Arrow has no separate missing state | validity bit set, NaN payload preserved |
| Table CSV | empty field, reads as null | empty field, reads as null | stringified as text; type not restored |

## Findings

### D004-F01 — Table CSV is lossy for nullish and typed values

**Severity:** medium interchange limitation.
**Status:** documented; no format redesign in this draft.

Table.toCSV() writes both null and undefined as an empty field; Table.fromCSV() maps an empty field to null. Empty strings also return as null. Non-empty values are read as strings, so NaN, BigInt, Date, boolean and numeric types are not restored. The parser also filters single-field empty rows as blank lines, so a one-column all-empty row can be dropped. This is not a lossless round-trip format.

**Recommendation:** retain as a simple text projection and state the loss explicitly. A future CSV contract should decide null/missing/empty-string markers, blank-row policy, type schema and configurable null/missing sentinels before changing behavior.

### D004-F02 — Marker-shaped mixed objects can collide with JSON special-value markers

**Severity:** medium correctness defect for arbitrary mixed object values.
**Status:** open; no serialization version change made in this draft.

ValueColumn and Series can carry mixed/object values. Table and Series JSON encode missing, non-finite numbers, BigInt and Date using reserved one-property marker objects. Their decoders interpret those marker shapes without first distinguishing a user object. For example, an ordinary object { __crossjsMissing: true } can be restored as undefined rather than as the original object; similar collisions exist for __crossjsNumber, __crossjsBigInt and __crossjsDate.

**Recommendation:** design a versioned tagged-value envelope or explicit object escaping scheme, keep readers for legacy versions, and add adversarial round-trip tests before claiming arbitrary mixed-object JSON fidelity.

### D004-F03 — Arrow cannot preserve missing separately from null

**Severity:** high interchange constraint; intentional.
**Status:** implemented, documented and tested.

Arrow primitive validity has one invalid state. CrossJS rejects buffer, chunked and record-batch export if a column contains missing values rather than silently collapsing missing into null. NaN remains valid. Import produces null masks and no missing mask.

### D004-F04 — Operation semantics are intentionally not uniform

**Severity:** low semantic clarification.
**Status:** documented and strengthened.

Series binary arithmetic gives missing precedence over null. Table aggregation excludes both null and missing, but counts NaN as valid. Sorting places null and missing in one stable nullish bucket while keeping NaN after ordinary values. Grouping and distinct preserve all three as separate categories. Join keys that are null or missing do not match; NaN keys match NaN under the current tokenization.

## Draft decisions

1. Keep null, missing and NaN as three distinct logical states.
2. Keep separate numeric Column masks; do not encode NaN in either mask.
3. Keep Arrow export rejection for missing values until a reversible extension or explicit normalization is defined.
4. Treat Table CSV as lossy text projection, not as a typed round-trip format.
5. Defer a versioned JSON escape/envelope for marker-shaped mixed objects to a focused serialization contract review.

## Declaration audit

The public declarations retain nullable distinctions:
- Numeric Column get and set: number | null | undefined.
- ValueColumn and Table values: generic/unknown values with null and undefined states.
- Series access and mapping: T | null | undefined.
- Numeric Column exposes both nullCount and missingCount.
- NDArray is non-nullable; nullable-to-NDArray conversion exposes only the explicit zero-fill policy.

## Evidence and verification

- src/util/column.cjs: independent null/missing masks, state transitions, counts, casts and JSON.
- src/util/table.cjs: ValueColumn, aggregation, sorting, groupBy, distinct, join, JSON, CSV and Arrow.
- src/util/series.cjs: alignment, arithmetic and JSON.
- types/util.d.ts: nullable Column, ValueColumn, Table and Series signatures.
- test/util/storage-column.test.mjs: Column state, Table aggregation/sorting/join/grouping/JSON/Arrow.
- test/util/series.test.mjs: Series nullable arithmetic and JSON.
- test/util/io-csv.test.mjs: generic CSV helper behavior, separate from Table's CSV projection.

The draft adds ESM/CommonJS tests for distinct grouping/join behavior, NaN aggregation, lossy Table CSV behavior, mixed primitive JSON round-trips and Series missing/NaN JSON/arithmetic behavior. Full CI passed on PR merge commit 451f89b2a4b4cee9b1337e183f42ca03a950d380, including the complete focused utility suite, Node 18/20/22/24, generated docs and declarations, Chromium/Firefox/WebKit/Edge, Node runtime, Cloudflare Worker, Arrow JS, PyArrow and Transformers.js. API accuracy also passed.
