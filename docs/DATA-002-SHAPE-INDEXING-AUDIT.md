# DATA-002 shape, strides, views and indexing audit — first draft

**Status:** first evidence-backed audit draft; not a 1.0.0 contract approval.
**Work item:** DATA-002
**Branch / PR:** `dev/architecture-audit-quality` / [PR #196](https://github.com/jslegers/crossjs/pull/196)

## Scope and method

This audit traces NDArray shape validation, element strides, offset and backing-storage bounds; view construction; transpose, reshape, slicing and reverse; broadcasting; advanced indexing; aliasing and copying; TypeScript declarations; and runtime tests in both ESM and CommonJS.

## Verified observable contract

| Area | Runtime-backed behavior |
|---|---|
| Shape | Array of non-negative safe-integer dimensions; non-empty element count must be safe; any zero axis makes size zero |
| Layout | Strides are element-based; offset is an element offset into NumericStorage |
| Bounds | Constructor checks the complete reachable span, including negative stride extents; zero-sized arrays only require offset within storage |
| Views | view, transpose, slice, reverse, broadcastTo and contiguous reshape share the NumericStorage |
| Negative strides | Supported for slice/reverse; reachable minimum and maximum are validated |
| Reshape | Preserves element count and requires contiguity; no implicit copy |
| Broadcasting | Trailing-axis alignment; zero strides repeat singleton dimensions; broadcast views are high-level read-only |
| Advanced indexing | take and takeAlongAxis materialize new arrays; negative indices are normalized; index arrays must be safe integers |
| Copying | copy materializes a new NumericStorage in logical iteration order |
| Aliasing | Mutations through writable views are visible through other aliases; copy and advanced-index outputs are independent |
| Declarations | NDArrayIndexInput includes number, ArrayLike<number>, NDArray and nested index arrays; method return types are NDArray |

## Findings

### D002-F01 — Empty shapes with leading zero axes can overflow generated strides

**Severity:** high correctness defect for valid zero-sized shapes.
**Status:** fixed in this draft.

`normalizeShape()` deliberately accepts any shape containing a zero dimension and assigns size zero without multiplying the other dimensions. However, `makeStrides()` previously multiplied suffix dimensions unconditionally. A valid shape such as `[0, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]` therefore generated an unsafe stride for its leading axis and failed constructor validation despite containing no elements. More trailing large dimensions could also produce unsafe intermediate strides.

The stride builder now resets an overflowing suffix stride to zero. This preserves existing safe suffix strides and ensures every exposed stride remains a safe integer. ESM and CommonJS regression tests cover leading-zero shapes, multiple overflowing suffix dimensions and empty reshape.

### D002-F02 — View and materialization boundaries are explicit and mostly well tested

**Severity:** low coverage/documentation gap.
**Status:** strengthened in this draft.

Transpose, negative slicing and broadcast tests already establish zero-copy aliasing; the implementation shows `copy`, `take` and `takeAlongAxis` allocate independent storage. Added ESM/CJS tests now assert both sides directly: writes through a view reach the source, while writes through copy and advanced-index results do not.

### D002-F03 — Low-level view offsets are storage-relative, not constrained to the source view span

**Severity:** medium semantic clarification.
**Status:** open; behavior retained.

`view(shape, { offset, strides })` constructs a new NDArray over the same NumericStorage and validates against the backing storage bounds. It does not additionally restrict the requested view to the source NDArray's current reachable subspan. This is useful for low-level layout reinterpretation, but callers may assume a view is restricted to the parent view.

**Recommendation:** retain this as a storage-relative view only if the contract names that behavior explicitly; otherwise introduce a separately named storage-view operation and constrain ordinary view creation. Do not silently change existing offsets before consumer review.

### D002-F04 — Read-only views are access guards, not immutable aliases

**Severity:** medium safety clarification.
**Status:** documented.

Broadcast views are marked read-only and high-level mutators reject writes. Their public `data` typed-array reference and other writable aliases can still mutate backing storage. This matches the shared memory contract: read-only metadata does not make JavaScript memory physically immutable.

## Draft decisions

1. Preserve support for negative strides and validate the full reachable storage span.
2. Define any zero-dimension shape as size zero, regardless of the product of other safe dimensions; generated strides remain safe integers.
3. Preserve zero-copy view operations and explicit materialization boundaries.
4. Keep broadcast views high-level read-only while documenting that raw aliases remain mutable.
5. Keep `view()` storage-relative offset semantics provisional until the consumer contract decides whether parent-span confinement is required.

## Evidence and verification

- `src/util/nd-array.cjs` and generated `src/util/nd-array.mjs`: shape normalization, stride generation, bounds validation, view/index operations.
- `src/util/storage.cjs`: backing NumericStorage and typed-array allocation.
- `types/util.d.ts`: NDArray constructor, shape, stride, view, indexing and return declarations.
- `test/util/nd-array.test.mjs`: ESM/CJS tests for shape, views, negative strides, broadcasting, indexing and aliasing.
- `test/util/storage-column.test.mjs`: additional CommonJS, table and storage integration checks.

The targeted regression tests and generated ESM counterpart are included in this draft. Full CI passed on PR merge commit `e3b3f064238bd6646844d3a27abcd517b4f8fd87`: Node 18/20/22/24 full tests and coverage, generated source/API documentation, TypeScript contracts, browser jobs on Chromium/Firefox/WebKit/Edge, Node/runtime, Cloudflare Worker, Apache Arrow JS, PyArrow and Transformers.js integration. API accuracy also passed.
