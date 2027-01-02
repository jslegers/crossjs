# TypeScript runtime signature audit

**Status:** Complete · source-backed declaration audit

This review compares declared TypeScript signatures with observable JavaScript behavior. It changes declarations and compile-time fixtures only; it does not alter runtime behavior to satisfy a type.

## Corrected source-backed findings

| Finding | Declaration | Runtime evidence | Disposition |
|---|---|---|---|
| F-ARCH-025 | `types/util.d.ts#NDArray.reverse` | `src/util/nd-array.cjs#NDArray.reverse` — Returns a reversed view along the selected axis; default axis is zero and negative strides share backing storage. | corrected |
| F-ARCH-026 | `types/util-spatial.d.ts#PackedRTree.kNearest` | `src/util/packed-rtree.cjs#PackedRTree.kNearest` — Returns up to k entries ordered by point-to-bounds distance, respecting optional maxDistance. | corrected |
| F-ARCH-027 | `types/util.d.ts#NDArray.toArray` | `src/util/nd-array.cjs#NDArray.toArray` — Rank-zero arrays return a scalar; higher-rank arrays return recursively nested arrays. | corrected |
| F-ARCH-028 | `types/util-geodesy.d.ts#TransformPipeline.steps` | `src/util/geodesy.cjs#createTransformPipeline` — Each public pipeline step exposes its name and callable forward/inverse operations. | corrected |
| F-ARCH-029 | `types/util-array.d.ts#zip` | `src/util/array.cjs#zip` — Each output row preserves the positional element type from each input iterable. | corrected |
| F-ARCH-030 | `types/util-array.d.ts#zipToObject` | `src/util/array.cjs#zipToObject` — Keys must be JavaScript property keys; array values are positional and may be short; scalar values and callback values are separate runtime forms. | corrected |
| F-ARCH-031 | `types/util-array.d.ts#indexOf,lastIndexOf,contains,forEach` | `src/util/array.cjs#array-like utilities` — Utilities materialize array-like inputs through Array.from; callbacks receive the original source object. | corrected |
| F-ARCH-032 | `types/util.d.ts#Arrays.sort` | `src/util/array.cjs#Arrays.sort` — Accepts comparator as second argument, comparator as third argument after fromIndex, or comparator as fourth argument after fromIndex/toIndex. | corrected |
| F-ARCH-034 | `types/util-geodesy.d.ts#createTransformPipeline` | `src/util/geodesy.cjs#createTransformPipeline` — Rejects empty step lists and steps without forward/project and inverse/unproject operations. | corrected |
| F-ARCH-035 | `types/util-array.d.ts#sortXY` | `src/util/array.cjs#sortXY` — Normalizes iterable x/y values into materialized arrays while preserving their element types. | corrected |
| F-ARCH-036 | `types/util.d.ts#TreeMap` | `src/util/collections.cjs#defaultCompare,TreeMap` — Built-in comparison handles homogeneous primitive/Date domains and nullish values; unsupported object keys and incompatible types throw unless a comparator is supplied. | corrected |
| F-ARCH-037 | `types/util.d.ts#TreeSet` | `src/util/collections.cjs#defaultCompare,TreeSet` — Uses the same built-in comparator and throws for unsupported object values unless a comparator is supplied. | corrected |
| F-ARCH-038 | `types/util.d.ts#when` | `src/util/when.cjs#when` — Returns Promise.resolve(value), or its then-chain when handlers are supplied; handler return values become the promise result. | corrected |
| F-ARCH-039 | `types/util-foundation.d.ts#mapLimit` | `src/util/async.cjs#mapLimit` — Awaits mapper return values and preserves source order in the result array. | corrected |
| F-ARCH-040 | `types/util-foundation.d.ts#retry` | `src/util/async.cjs#retry` — Awaits callback results, including thenables, and returns the resolved value. | corrected |

The machine-readable companion, `conformance/typescript-contracts/runtime-signature-audit.json`, records the full correction rationale, fixtures, and deferred ownership.

## Explicitly deferred

- **TS-023:** broad dynamic Web interoperability signatures. No blanket `any` to `unknown` rewrite is authorized without a runtime-supported narrowing contract.
- **TS-024:** CommonJS/ESM root differences in install/uninstall options, lazy Web helpers, and result shapes require module-conditional declaration policy.
- **TS-025:** Series arithmetic over BigInt and strings requires a source-backed operand/result matrix before changing declarations.

## Verification boundary

Positive and negative fixtures are maintained in `conformance/typescript-contracts/util.mts`. Exact-head API accuracy run 53242184863 passed, including `npm run test:types`: 128 scoped exports and 146 declaration targets passed; Core/Geodesy and all Earth strict contract suites passed. Full CI run 53242184825 remains pending. The TS-022 scope is complete: 20 source-backed findings were corrected and classified, and the 128-export/146-target traceability check passed. The full CI run 53242984775 and API accuracy run 53242984727 passed on the code head. Module-specific root, Series arithmetic and Web interop topics remain separately assigned to TS-024, TS-025 and TS-023.


## Intentionally dynamic and conservative signatures

- Function-capture wrappers use `any` only in generic callable constraints while preserving `T`, `Parameters<T>` and `ReturnType<T>` in their public result types.
- Open-ended combinators (`curry`, `pipe`, `compose`, `converge`, `mapArgs`, `ifElse`, `flowAsync`) remain explicitly dynamic pending a separate tuple-composition design.
- JSON decoding and external data parsing return `unknown` because runtime parsing does not validate application-specific schemas.
- Predicate callbacks use `unknown` because runtime semantics are truthiness-based, not boolean-only.
- `flatten` remains conservative because variable-depth nested iterable inputs do not currently expose a precise recursive result contract.

These are explicit classifications, not a blanket claim that every `any` or `unknown` in the declaration tree is intentional. The machine-readable audit lists the exact surfaces and rationale.
