# DATA-001 dtype and numeric-promotion audit — first draft

**Status:** first evidence-backed audit draft; not a 1.0.0 contract approval.
**Work item:** DATA-001
**Branch / PR:** `dev/architecture-audit-quality` / [PR #196](https://github.com/jslegers/crossjs/pull/196)

## Scope and method

This audit traces the canonical dtype registry, NumericStorage, NDArray, numeric Column, Table's logical value columns and Arrow mapping, Series arithmetic, public TypeScript declarations, and existing tests/fixtures. It distinguishes runtime storage support from logical table types and external interchange types.

The audit is based on the source and tests in the same branch revision as this document. The independent casting fixture identifies NumPy 2.3.5 as its reference. CrossJS promotion remains its own documented policy; no complete NumPy promotion parity is claimed.

## Verified runtime inventory

| Layer | Verified contract |
|---|---|
| NumericStorage / NDArray | Nine numeric dtypes: float64, float32, int32, uint32, int16, uint16, int8, uint8 and uint8clamped |
| Logical table values | bigint, string, boolean, date and mixed are logical TableDType values; they are not NumericStorage dtypes |
| BigInt typed arrays | BigInt64Array and BigUint64Array are not accepted as NumericStorage/NDArray numeric dtypes |
| Casting | no, safe, same-kind and unsafe; safe is a dtype-domain guarantee, not a sample-value check |
| Promotion | explicit CrossJS promotion; NDArray arithmetic keeps its legacy float64 default unless dtype:'promote' is requested |
| Declarations | NDArrayDType matches the nine numeric runtime dtypes; TableDType adds the logical types; DTypeInfo exposes logical and numeric descriptors |
| Interchange | Arrow integer storage is fixed-width; BigInt values outside the selected signed/unsigned 64-bit domain are rejected |

## Findings

### D001-F01 — NumericStorage accepts inherited object-property names as dtype values

**Severity:** high correctness / API validation defect.
**Status:** fixed in this draft.

`dtypeOf()` previously validated with `if (!TYPES[dtype])`. Because the frozen dtype map is an ordinary object, inherited names such as `constructor`, `toString`, `valueOf`, `hasOwnProperty` and `__proto__` were truthy and could pass the whitelist. For array input, this could create a NumericStorage whose `data` was not a supported typed array, violating the central storage invariant.

The validator now uses the canonical `isNumericDType()` own-property check. Regression tests exercise the inherited names in both ESM and CommonJS.

### D001-F02 — Logical dtype width metadata needs a clearer representation contract

**Severity:** medium semantic ambiguity.
**Status:** open; no public metadata change made in this draft.

`DTYPE_INFO.bigint` currently reports `bits: 64` and `bytesPerElement: 8`, while Table's ValueColumn stores JavaScript BigInt values, which are arbitrary precision. Arrow interchange is fixed to signed/unsigned 64-bit and rejects values outside that range. The descriptor does not say whether width means logical value domain, in-memory representation, or a particular interchange encoding.

The `date` descriptor likewise reports a 64-bit / 8-byte width while the logical column stores JavaScript Date objects and Arrow maps the type to a 64-bit timestamp. These values may be useful as interchange metadata, but they must not be mistaken for the actual ValueColumn representation.

**Recommendation for the next draft:** separate logical type identity from representation-specific width (for example, explicit storage/encoding descriptors), or document the exact meaning of `bits` and `bytesPerElement`. Do not add BigInt64Array to NumericStorage as a shortcut.

### D001-F03 — Floating-point signed metadata is ambiguous

**Severity:** medium metadata correctness.
**Status:** open.

Numeric descriptors currently derive `signed` from `name.startsWith('int')`, which means float32 and float64 report `signed: false`. If this field means integer signedness, `null` is more accurate for floating types; if it means whether negative values are representable, `false` is incorrect. Current numeric algorithms do not rely on this field for floats, but it is public metadata and may guide adapters.

**Recommendation:** define `signed` as applicable only to integer kinds and use `null` for floats, or rename/restructure the field before widening adapter use. Treat any correction as an observable metadata change and add compatibility notes.

### D001-F04 — Promotion has no documented staged-composition guarantee

**Severity:** medium semantic question.
**Status:** open; current behavior retained.

The variadic policy evaluates the complete input dtype set. A staged operation instead promotes an intermediate result dtype. For example, `promoteNumericDTypes('int16', 'uint16')` is `int32`; promoting that intermediate with `float32` gives `float64`, while `promoteNumericDTypes('int16', 'uint16', 'float32')` gives `float32`. The two outcomes reflect different intermediate domains; the API currently does not promise associativity or equivalence between a variadic call and staged promotion.

**Recommendation:** make operation-level promotion semantics explicit in MID-001 / OperationSpec. Do not change the existing policy solely to force associativity without testing actual chained arithmetic and compatibility expectations.

### D001-F05 — Existing casting conformance is useful but intentionally bounded

**Severity:** low coverage limitation.
**Status:** partially strengthened in this draft.

The independent NumPy 2.3.5 fixture covers representative dtype-level `can_cast` cases, including signed-to-unsigned same-kind rejection. It is not exhaustive and does not claim NumPy scalar promotion parity. This draft adds exhaustive pairwise checks across all nine CrossJS numeric dtypes for promotion commutativity and output-domain coverage. The fixture remains the independent reference for casting.

## Draft decisions

1. Keep the nine numeric dtypes as the only NumericStorage/NDArray numeric set. Logical BigInt remains a Table value type, not a numeric-storage dtype.
2. Fix NumericStorage's dtype whitelist to use the canonical own-property validator.
3. Preserve the existing default NDArray arithmetic output dtype (`float64`) and opt-in CrossJS promotion policy while the middle-layer operation contract is unresolved.
4. Defer changes to logical width and signed metadata until their meaning is agreed and all consumers are inventoried.
5. Treat promotion grouping as an explicit open operation-semantics question rather than silently promising associativity.

## Evidence and verification

- `src/util/dtype.cjs` / generated `dtype.mjs`: canonical numeric and logical dtype descriptors, promotion and casting rules.
- `src/util/storage.cjs`: NumericStorage dtype validation and typed-array allocation.
- `src/util/nd-array.cjs`: numeric dtype validation, explicit casts and opt-in promotion.
- `src/util/column.cjs` / `src/util/table.cjs`: numeric Column versus logical ValueColumn and Arrow mapping.
- `src/util/series.cjs`: Series arithmetic and promotion behavior.
- `types/util.d.ts`: NDArrayDType, TableDType, DTypeInfo and casting declarations.
- `conformance/numeric-casting/reference-fixtures.json`: pinned NumPy 2.3.5 dtype-casting cases.
- `test/util/storage-column.test.mjs`: ESM/CJS parity, promotion and casting tests.

The targeted regression and pairwise promotion tests are included in this draft. The generated ESM counterpart is synchronized with the CommonJS source. Full CI passed on the PR merge commit (Node 18/20/22/24; generated documentation and declarations; Chromium, Firefox, WebKit and Edge; Node/runtime, Cloudflare Worker, Apache Arrow JS, PyArrow and Transformers.js integration). API accuracy passed separately. See the roadmap registry and test-run ledger for run evidence.
