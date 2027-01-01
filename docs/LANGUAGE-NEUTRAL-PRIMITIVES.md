# Language-neutral primitives — exploratory first draft

**Status:** implementation draft; provisional, not a v1.0.0 commitment.

This layer supplies small value and protocol building blocks shared by higher-level data, numerical, ML and adapter layers. It does not replace JavaScript primitives, existing CrossJS collections, NumericStorage, NDArray, Column masks or provider-specific types.

## Draft inventory

| Family | First-draft choice | Observable contract | Implementation freedom / open work |
|---|---|---|---|
| Algebraic values | Option, Result, Variant, UNIT | Explicit discriminants; Option.some(undefined) differs from none; Result preserves arbitrary error values; combinators validate callback results | Frozen records are sufficient; classes or symbols may be reconsidered if cross-realm needs emerge |
| Byte memory | ByteSpan | Byte offset/length preserved; borrowing is default; copying is explicit; slices are bounded views | Backing storage is a Uint8Array view; shared memory does not imply synchronization or immutability |
| Validity bits | BitSet | Bounds-checked indexing, count, boolean algebra and packed byte export | Uint32Array words; independent from current byte-per-element Column masks |
| Index descriptors | Range, Slice, Interval | Range is half-open; Slice uses Python-like omitted/negative bounds; Interval endpoint closure is explicit | Normalized descriptors do not dictate downstream array layout |
| Numeric safety | numericLimits and checked operations | Integer bounds and finite float domain checked; overflow is returned as Result.err | Existing CrossJS numeric dtypes only; no promotion or implicit casting policy changed |
| Iteration | enumerate, zipIterables, closeIterator | Lazy iteration; zip stops at shortest input and closes acquired iterators | Uses native iterator protocol; no custom collection hierarchy |
| Records / maps | Native records and Map; existing TreeMap | No duplicate wrapper API | Revisit only when a consumer requires additional observable semantics |
| Capability / conversion | Reuse existing structural traits and adapter-specific conversion contracts | No generic capability registry or conversion descriptor is introduced in this draft | Revisit after MID-001 assigns ownership and a concrete consumer demonstrates shared semantics |
| Temporal / identifiers | Deferred | No new public contract | Precision, timezone, UUID/ID representation and collision requirements need concrete consumers |
| Provider-dependent numbers | Deferred | No fake Decimal, Rational, Complex, Float16/BFloat16 or device-memory placeholders | Add only with sound representation, provider contract and tested consumer |

## Composition guidance

The public algebraic surface is namespaced as Option, Result and Variant. This avoids taking over existing top-level utility names such as the established util.some helper.

- Option models presence, not nullable-column validity. Do not collapse null, undefined, NaN or invalidity into one state.
- Result models an operation outcome; it is synchronous and does not replace Promise rejection or existing CrossJS errors.
- ByteSpan is byte-oriented. Ownership is descriptive, not an enforceable exclusivity guarantee.
- BitSet must not silently replace Column.nullMask or Column.missingMask.
- Range is half-open and must not change the existing inclusive range() helper.
- Checked arithmetic is opt-in and does not change NDArray promotion, casting or overflow behavior.
- zipIterables closes acquired iterators when exhausted or externally closed; iterator return() failures can propagate during early termination.
- Existing structural traits remain the mechanism for capability contracts. Provider capability is distinct from operation meaning; conversion details remain explicit at adapter boundaries until shared semantics are justified.

## Observable compatibility vs internal implementation freedom

**Observable requirements:** discriminants and return shapes, exact boundary behavior, view/copy behavior, thrown validation errors, laziness and iterator cleanup described above.

**Implementation freedom:** internal object layout, word packing, private field names, helper decomposition and optimized bitwise/count loops, provided observable contracts remain unchanged.

## Draft questions for the next iteration

1. Should algebraic values use tag/value or kind/value in all public unions? Current records expose kind plus isSome/isOk.
2. Should ByteSpan expose ownership or use explicit borrow()/copy() constructors only?
3. Should BitSet support mutation-in-place boolean operations and zero-copy bitmap import/export?
4. Should Range expose length or iterator-only semantics for extremely large ranges?
5. Should checked arithmetic support BigInt and saturating/wrapping policies as separate named operations?
6. Should Interval permit infinities and non-number ordered scalar domains?
7. Do conversion descriptors merit a public abstraction, or should each adapter expose a concrete conversion report?

## Evidence and promotion gate

The first draft is based on existing CrossJS runtime contracts and tests for byte views, typed numeric dtypes, collections, NDArray indexing and nullable-column behavior. The implementation is additive. Before stable promotion, reconcile DATA-001 through DATA-004 and MID-001, add declarations, verify CJS/ESM and package-root exports, run targeted and full suites, and collect consumer evidence.
