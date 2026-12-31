# ECMAScript compatibility inventory

> Generated from compatibility.json by node conformance/generate-ecmascript-inventory.cjs. This is a living implementation inventory, not a claim that the entire ECMAScript specification has been exhaustively enumerated.

## Registered CrossJS ECMAScript features

| Feature | Edition | Registry status | Normative reference | Focused implementation | Test262 directory |
|---|---|---|---|---|---|
| `es.array.at` | ES2022 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-array.prototype.at) | `src/es/array-at.cjs` | `built-ins/Array/prototype/at` |
| `es.array.classic` | ES2015 | partial | [ECMA-262](https://tc39.es/ecma262/#sec-indexed-collections) | `src/es/array-classic.cjs` | Not mapped |
| `es.array.toReversed` | ES2023 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-array.prototype.toreversed) | `src/es/array-to-reversed.cjs` | `built-ins/Array/prototype/toReversed` |
| `es.array.toSorted` | ES2023 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-array.prototype.tosorted) | `src/es/array-to-sorted.cjs` | `built-ins/Array/prototype/toSorted` |
| `es.array.toSpliced` | ES2023 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-array.prototype.tospliced) | `src/es/array-to-spliced.cjs` | `built-ins/Array/prototype/toSpliced` |
| `es.array.with` | ES2023 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-array.prototype.with) | `src/es/array-with.cjs` | `built-ins/Array/prototype/with` |
| `es.core-js` | multiple | implemented | [Upstream reference](https://github.com/zloirock/core-js) | `src/es/core-js.cjs` | Not mapped |
| `es.function.bind` | ES5.1 | partial | [ECMA-262](https://tc39.es/ecma262/#sec-15.3.4.5) | `src/es/function-bind.cjs` | Not mapped |
| `es.iterator-helpers` | ES2025 | partial | [ECMA-262](https://tc39.es/ecma262/#sec-iterator-helpers) | `src/es/iterator-helpers.cjs` | Not mapped |
| `es.iterator.chunks` | ES2026 | planned | [ECMA-262](https://tc39.es/ecma262/2026/multipage/control-abstraction-objects.html#sec-iterator.prototype.chunks) | — | `built-ins/Iterator/prototype/chunks` |
| `es.iterator.includes` | ES2026 | planned | [ECMA-262](https://tc39.es/ecma262/2026/multipage/control-abstraction-objects.html#sec-iterator.prototype.includes) | — | `built-ins/Iterator/prototype/includes` |
| `es.iterator.join` | ES2026 | planned | [ECMA-262](https://tc39.es/ecma262/2026/multipage/control-abstraction-objects.html#sec-iterator.prototype.join) | — | `built-ins/Iterator/prototype/join` |
| `es.iterator.windows` | ES2026 | planned | [ECMA-262](https://tc39.es/ecma262/2026/multipage/control-abstraction-objects.html#sec-iterator.prototype.windows) | — | `built-ins/Iterator/prototype/windows` |
| `es.map.groupBy` | ES2024 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-map.groupby) | `src/es/map-group-by.cjs` | `built-ins/Map/groupBy` |
| `es.number.math` | ES2015 | partial | [ECMA-262](https://tc39.es/ecma262/#sec-number-objects) | `src/es/number-math.cjs` | Not mapped |
| `es.object.classic` | ES5.1, ES2015, ES2017 | partial | [ECMA-262](https://tc39.es/ecma262/#sec-properties-of-the-object-constructor) | `src/es/object-classic.cjs` | Not mapped |
| `es.object.groupBy` | ES2024 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-object.groupby) | `src/es/object-group-by.cjs` | `built-ins/Object/groupBy` |
| `es.object.hasOwn` | ES2022 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-object.hasown) | `src/es/object-has-own.cjs` | `built-ins/Object/hasOwn` |
| `es.promise.try` | ES2025 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-promise.try) | `src/es/promise-try.cjs` | `built-ins/Promise/try` |
| `es.promise.withResolvers` | ES2024 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-promise.withresolvers) | `src/es/promise-with-resolvers.cjs` | `built-ins/Promise/withResolvers` |
| `es.string.classic` | ES5.1, ES2015, ES2019 | partial | [ECMA-262](https://tc39.es/ecma262/#sec-text-processing) | `src/es/string-classic.cjs` | Not mapped |
| `es.string.replaceAll` | ES2021 | implemented | [ECMA-262](https://tc39.es/ecma262/#sec-string.prototype.replaceall) | `src/es/string-replace-all.cjs` | `built-ins/String/prototype/replaceAll` |

### Registry totals

| Status | Features |
|---|---:|
| Implemented (implementation exists; not a blanket conformance claim) | 12 |
| Partial (deliberately limited surface) | 6 |
| Planned | 4 |
| **Total registered** | **22** |

The optional es.core-js entry is an aggregate, realm-global fallback bundle. It is not equivalent to individually maintained, tree-shakeable CrossJS modules and does not upgrade the status of other entries.

## core-js comparison baseline

The audit uses core-js 3.51.0 as a feature-discovery and compatibility-data reference, not as implementation code to copy. Its documented ECMAScript surface extends through 2026. In particular, its current Iterator coverage includes `Iterator.prototype.chunks`, `windows`, `includes`, and `join`; these are now explicit planned entries in the CrossJS registry because the existing focused Iterator Helpers module does not yet expose them.

## Specification areas requiring systematic inventory

The following domains are the initial audit worklist. “Not individually tracked” means the current compatibility registry has no sufficiently granular feature record; it does not prove that the behavior is absent from the host engine or the optional core-js bundle.

| Specification area | Initial priority | Audit scope |
|---|---|---|
| Language syntax and grammar | P0 | Parser/engine capability; cannot generally be supplied by a library polyfill. Track separately from built-in polyfills. |
| Object and Reflect | P0 | Foundational reflection, property descriptors, object creation, integrity levels, and proxy-related built-ins. |
| Function and global operations | P0 | Call/bind/construct semantics, globalThis, eval-related host behavior, and abstract-operation-dependent APIs. |
| Array and indexed collections | P0 | Array constructors and prototype methods, species, iterators, sparse arrays, and generic method semantics. |
| TypedArray, ArrayBuffer, DataView | P0 | Binary data model, typed-array constructors/methods, species, resizable/growable buffers, and transfer operations. |
| Map, Set, WeakMap, WeakSet | P0 | Collection constructors, iteration, weak-key semantics, and newer set-composition methods. |
| String, RegExp, Unicode | P0 | String methods, regexp protocol hooks, Unicode escapes/properties, well-formed strings, and symbol integration. |
| Number, Math, BigInt | P1 | Numeric predicates/constants, mathematical functions, BigInt operations, and exact coercion/rounding behavior. |
| Promise and asynchronous iteration | P0 | Promise constructor/combinators, species, job ordering, async functions, and async iterator protocols. |
| Date, JSON, Symbol | P1 | Date algorithms, JSON serialization/parse edge cases, symbols and well-known symbol protocols. |
| Intl | P1 | ECMA-402 locale-sensitive formatting, collation, segmentation, plural rules, and newer Intl APIs. |
| Recent edition additions (ES2021+) | P1 | Audit every yearly addition and proposal that has reached the standard; distinguish shipped language syntax from polyfillable built-ins. |

## Prioritization policy

- **P0 — foundational:** high-frequency built-ins and semantics on which many applications and other polyfills depend; correctness bugs can affect broad code paths.
- **P1 — broad modern compatibility:** standardized additions with meaningful ecosystem adoption, plus language/library areas that frequently cause cross-runtime differences.
- **P2 — specialized compatibility:** less common APIs, locale/host-sensitive behavior, and expensive features whose implementation requires substantial external data or engine support.
- **Not polyfillable:** syntax, parsing, execution semantics, and host capabilities that require engine/runtime changes must be reported as runtime requirements, not represented as successful polyfills.

Priorities are for audit and implementation sequencing, not a statement that every feature in a domain is missing.

## Conformance evidence and known limitations

- conformance/run-test262.cjs derives its feature directories from compatibility.json; only entries with both module and test262 metadata are executed against the current focused implementation.
- The runner compares native, ESM, and CommonJS variants. Its current harness does not support Test262 module-goal tests and has explicit skips for unsupported runtime capabilities. A green run is therefore evidence for the selected mapped subset, not full Test262 conformance.
- Every feature should have focused unit tests, native differential tests where a native reference exists, and Test262 mapping for applicable normative behavior.
- Browser testing must use real Chromium, Firefox, WebKit, and Edge engines where available. Node matrix results must be recorded per supported major version; native feature presence is not behavioral conformance.
- Test262 results should be reported by feature, module format, runtime, pass/fail/skip counts, and pinned upstream commit. Skips must remain visible and must not be silently counted as passes.
- compatibility.json remains the canonical feature metadata source. Generated documentation and runtime feature registries must be regenerated and checked in CI after metadata changes.

## Contribution workflow

1. Identify the exact normative clause and edition in ECMA-262 (or ECMA-402 for Intl).
2. Add a granular feature record to compatibility.json; avoid broad “classic” buckets for new work.
3. Implement the CommonJS module, generate the ESM counterpart, and preserve selective imports/tree-shaking.
4. Add focused tests and map the relevant Test262 directory (or document why the feature cannot be tested by Test262).
5. Run native differential tests and the Node/browser runtime matrix; record unsupported capabilities as skips with reasons.
6. Regenerate docs and feature metadata, then run npm run test:generated, npm run test:test262, npm run test:browser, and the applicable runtime suites.
