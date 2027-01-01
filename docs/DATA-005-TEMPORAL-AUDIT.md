# DATA-005 temporal and high-precision timestamp audit — first draft

**Status:** verified first draft; provisional, not a 1.0.0 contract approval.
**Work item:** DATA-005
**Branch / PR:** dev/architecture-audit-quality / PR #196

## Scope and method

This audit traces the logical date dtype, ValueColumn Date storage, TableIndex Date labels, JSON encoding, Table CSV projection, Arrow timestamp import/export, Date range/precision, timezone behavior, declarations and tests. It distinguishes JavaScript Date instants from future timestamp, duration, time-of-day and timezone-aware types.

## Verified temporal contract

- Current date values are JavaScript Date objects and represent epoch-millisecond instants.
- JavaScript Date has millisecond precision and a bounded valid range of ±8.64e15 milliseconds.
- Date has no stored timezone identity. ISO serialization emits UTC text; the original local timezone or IANA zone is not represented.
- The logical dtype registry names date as kind timestamp, 64 bits, with no typed-array mapping. Date is stored in ValueColumn, not NumericStorage.
- TableIndex clones Date labels, rejects invalid Date labels, and compares valid dates by epoch milliseconds.
- Arrow export emits timezone-null millisecond timestamp values from Date epoch milliseconds.
- Arrow import accepts only millisecond timestamps with no timezone metadata and rejects values outside the JavaScript Date range.
- Microsecond/nanosecond Arrow units and timezone-bearing Arrow descriptors are rejected; there is no silent truncation or timezone stripping.
- Table JSON encodes Date as ISO UTC marker; Table CSV stringifies Date to ISO text and does not restore date dtype.

## Findings

### D005-F01 — ValueColumn Date values were mutable aliases and invalid dates were accepted

**Severity:** medium correctness and mutability.
**Status:** fixed in this draft.

ValueColumn previously stored Date references directly and returned the same objects from get/toArray. Mutating a caller's original Date or a returned Date could silently change a table cell, including through a read-only ValueColumn. Invalid Date objects were accepted at construction and failed later during JSON/Arrow serialization.

The draft snapshots Date inputs on construction/set, returns clones from get/toArray, validates Date range at entry, and recognizes genuine cross-realm Date objects using the intrinsic Date getTime brand operation. The public raw values array remains an alias, so this is not deep immutability. TableIndex also exposes a frozen labels array whose Date elements are still mutable through direct labels access; getAt/toArray return clones, but direct labels is a shallow alias.

### D005-F02 — Date and Arrow timestamp precision/timezone boundaries are explicit

**Severity:** high interoperability boundary; intentional.
**Status:** documented and covered by tests.

CrossJS does not claim arbitrary Arrow timestamp compatibility. Only timezone-null millisecond timestamps are accepted. Microsecond/nanosecond and timezone-bearing descriptors are rejected. Import checks safe integer milliseconds and JavaScript Date range. Export writes epoch milliseconds. Date JSON is ISO UTC. These semantics preserve the represented instant at millisecond precision but not a display timezone.

### D005-F03 — Temporal types beyond Date are absent

**Severity:** roadmap gap.
**Status:** deferred.

There is no first-class duration, time-of-day, timezone-aware/zoned timestamp, calendar-aware date, or sub-millisecond timestamp type. The logical date dtype is not a general timestamp storage primitive and must not be extended to claim those semantics.

### D005-F04 — Arrow timestamp type declarations are canonical-output shaped

**Severity:** low declaration nuance.
**Status:** documented for TS-022 review.

The runtime importer accepts timezone omitted or null, while the declared Arrow timestamp shape uses timezone:null. The exporter always emits timezone:null. This may be an intentional distinction between permissive runtime input and canonical output, but should be recorded in the declaration audit.

## Draft decisions

1. Keep JavaScript Date as a millisecond instant type and do not conflate it with zoned timestamps or durations.
2. Snapshot and validate Date values in ValueColumn; clone Date values returned by get/toArray.
3. Preserve strict Arrow rejection for unsupported timestamp units and timezone metadata.
4. Keep high-precision and timezone-aware timestamp proposals separate until a representation, conversion and timezone contract is designed.
5. Keep Table CSV explicitly lossy for Date values.

## Evidence and verification

- src/util/dtype.cjs: logical date descriptor with no typed-array mapping.
- src/util/table.cjs / generated ESM: ValueColumn, TableIndex, Date JSON/CSV and Arrow timestamp conversion.
- types/util.d.ts: TableDType and Arrow timestamp descriptor.
- docs/ARROW-INTEROPERABILITY.md: supported timestamp subset and explicit exclusions.
- test/util/storage-column.test.mjs: Date boundaries, Arrow precision/timezone rejection, out-of-range import, and new Date snapshot/invalid/cross-realm tests.

The draft adds ESM/CJS tests for valid Date snapshot behavior, invalid Date rejection and cross-realm Date recognition.

## Verification

- **CI:** [run 53158201820](https://github.com/jslegers/crossjs/actions/runs/53158201820), attempt 2 passed on PR merge commit `4a4ddd50fb1c2b97d89a6c8ca0b6da775d28c153`, testing PR head `134ce28d4716bee76f9a41fd9187b2362c554709`.
- **API accuracy:** [run 53158201784](https://github.com/jslegers/crossjs/actions/runs/53158201784) passed.
- The full Node 18, 20, 22 and 24 suites passed, as did Chromium, Firefox, WebKit, Edge, Node runtime, Cloudflare Worker, Apache Arrow JS, PyArrow and Transformers.js integration jobs. The focused utility job was skipped because source changes retained the full matrix; `test/util/storage-column.test.mjs` ran within the full Node suites.
- Test-run ledger artifact: `test-run-ledger-53158201820-2` (artifact ID `18408239379`).
- Node 18 attempt 1 had an unrelated intermittent file-storage persistence timeout; attempt 2 passed. The unsequenced asynchronous write issue is tracked separately as WEB-001 and does not alter this temporal audit's result.



### D005-F05 — TableIndex labels and ValueColumn values remain shallow public aliases

**Severity:** low mutability caveat.
**Status:** documented; no public property redesign in this draft.

ValueColumn.values remains a public raw array. TableIndex.labels is a frozen array, but Date elements themselves are mutable. Direct mutation through these raw properties can bypass the safer get/toArray/getAt accessors. The draft keeps the existing public properties for compatibility and documents their shallow-alias behavior rather than silently changing property identity or shape.

**Recommendation:** treat raw arrays as low-level escape hatches. A future encapsulation change should be evaluated as an observable API change and may need a new accessor or major-version policy.
