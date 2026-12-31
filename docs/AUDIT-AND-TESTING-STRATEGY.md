# CrossJS audit and testing strategy

## Purpose

CrossJS has several complementary audits. They answer different questions and must not be collapsed into a single “compatibility passed” statement. This document defines the evidence hierarchy, explains the current audits, and records blind spots that need separate behavioral or runtime tests.

The machine-readable [audit catalog](../conformance/audit-catalog.json) is the checklist used by the meta-audit. The [implementation inventory](IMPLEMENTATION-INVENTORY.md) describes the capabilities being audited.

## Single development lane

All follow-on CrossJS changes for this workstream are kept on one development branch and one pull request:

- Branch: `dev/architecture-audit-quality`
- Pull request: [#193](https://github.com/jslegers/crossjs/pull/193), targeting `main`
- Do not open parallel implementation or documentation PRs for this workstream.
- Before adding a milestone, synchronize the branch with `main` and verify the merge base; preserve one review history and one CI gate.
- Keep the PR open until the combined scope is reviewed and all required checks pass for the exact latest head commit.

This is a repository workflow constraint for the current development stream, not a claim that the branch is protected by GitHub rulesets.

## Evidence hierarchy

1. **Source and package metadata** establish what files, exports, declarations and feature records are declared.
2. **Static audits** establish structural relationships: target existence, API classification, export-name parity and test-file mappings.
3. **Focused unit tests** establish only the behaviors their assertions execute.
4. **Runtime and browser tests** establish behavior in the named runtime/browser and version matrix.
5. **Independent interoperability fixtures and optional runtimes** establish the specific data-format or adapter cases they exercise.
6. **Benchmarks** establish measured performance for a defined runtime, host, workload and configuration—not general performance superiority.

A green result at one layer does not imply the layers above it. For example, an export-symbol match does not establish correct behavior; a mapped test file does not establish that every mapped symbol is asserted; and a Node process resolving a browser condition is not a browser test.

## Current audits

| Audit | Command | What it checks | Main limitation |
|---|---|---|---|
| Public API surface | `npm run audit:api` | All concrete package exports, conditional targets, declaration targets, documented symbols, test associations, classifications and source placeholder signals | Static evidence; does not execute every export or prove semantic completeness |
| Runtime export-symbol parity | `npm run audit:exports` | Compares CJS/ESM named exports, ESM default-object keys and resolved Promise-returning CJS bridges; skips JSON/data targets | Promise-returning CJS bridges are still asynchronous; browser-conditioned targets are still executed in Node; name parity is not behavioral parity |
| Declaration/runtime parity | `npm run audit:declarations` | Named export inventory for the browser-conditioned `crossjs/util` root | Current implementation is scoped to one declaration/runtime pair; no signature, overload or generic type checking |
| API-to-test traceability | `npm run test:traceability` | API-area mappings point to package exports and existing test files | File existence is not assertion-level coverage or proof of mapping completeness |
| Generated artifact/doc drift | `npm run test:generated` | Generated source, API references, feature inventories and documentation links | Generated-doc consistency does not validate manually maintained architecture prose or runtime semantics |
| Audit integrity (meta-audit) | `npm run audit:integrity` | Catalog IDs, command wiring, evidence-file existence, test-file structure and CI job references | Does not prove audit algorithms are correct or that referenced tests are sufficient |

The audit catalog records each audit's `scope`, `doesNotProve`, source/test files and CI jobs. Update it whenever an audit is added, renamed, moved or materially changes scope.

## Test layers

### Unit and regression tests

Focused tests under `test/` cover local behavior and regression cases. Important categories include:

- CJS/ESM and package export parity.
- Node native passthrough and explicit browser fallback behavior.
- Numeric storage, dtype/casting, NDArray, Tensor, Column/TableIndex and indexed Series semantics, including unique-index arithmetic alignment and duplicate-label selection.
- Null, missing and valid NaN distinction.
- Worker transfer, byte offsets, strided and broadcast views.
- Arrow-compatible primitive buffers, validity bitmaps and sliced offsets.
- Geodesy, projections and spatial indexes.
- I/O, serialization, runtime helpers, vendor boundaries and generated artifacts.

Coverage reports measure executed source lines/branches, not semantic completeness. A high percentage can still miss a behavior if the test suite does not encode the relevant invariant. Do not weaken assertions or exclude new core code simply to obtain a passing threshold.

### Node matrix

The CI Node matrix targets Node 18, 20, 22 and 24. It runs API checks, bundle checks, the full test suite, per-version coverage, Test262 subsets, compatibility reporting and performance comparisons. Failures must be triaged against the exact runtime and commit. A fix for a version-specific failure must preserve behavior on the other supported versions.

### Browser matrix

The browser matrix targets Chromium, Firefox, WebKit and Edge. It includes browser smoke tests, Web API checks, a bounded WPT subset and performance profiling. Some steps are explicitly configured with `continue-on-error`; their results are informative but are not blocking release gates. Reports must distinguish required failures from non-blocking observations.

### External-runtime and independent-reference tests

- NumPy/PyTorch fixtures are independently generated reference data, not a live Python bridge.
- Transformers.js runtime tests are optional outside CI and exercise a bounded CPU tensor surface.
- Apache Arrow JS and PyArrow are installed in dedicated CI jobs and exercise bounded primitive buffer exchange.
- These suites do not imply full upstream API, GPU, IPC, nested-type or cross-language zero-copy support.

### TypeScript public contracts

`npm run test:types` is a separate compile-time contract gate. It resolves declaration targets from `package.json` for every concrete ECMAScript shim, Node subpath, foundational Web polyfill and utility subpath, including wildcard fallbacks and browser-conditioned declarations. It fails on missing or nonexistent declaration targets and compiles the distinct declarations with pinned TypeScript 5.9.3. Explicit contract fixtures exercise positive signatures and selected negative cases with `@ts-expect-error`.

This closes a gap in the previous declaration/runtime audit: named-export parity alone did not check signatures, overloads, generic behavior or invalid-call rejection. The existing declaration/runtime export-name audit remains narrow and should not be described as a complete type audit. The new compile suite is still scoped: Node-specific subpaths and unexercised declarations require additional explicit contracts before they can be called covered.

### Generated artifacts and documentation

Generated outputs must be recreated by their owning scripts and verified with `npm run test:generated`. Do not hand-edit generated API reference output. When generation changes output unexpectedly, inspect the generator and source metadata first; do not normalize the generated diff blindly.

## Findings from the audit-of-audits

The existing audits provide useful complementary checks, but they have several structural blind spots:

1. **Audit scope was distributed across source comments and generated reports.** A machine-readable catalog now centralizes commands, script/test/documentation paths, CI jobs and explicit non-claims.
2. **Traceability can be mistaken for assertion coverage.** The API map links areas to files; it does not identify the exact assertions or branches that prove each symbol. This remains a manual review responsibility.
3. **Runtime export parity has a narrower browser scope than its name may suggest.** Browser-conditioned entry points are resolved and executed in Node. Real browser jobs remain necessary.
4. **Declaration/runtime export-name parity is intentionally narrow.** It compares named exports for one browser utility root, not every package subpath or TypeScript type shape. A separate TypeScript contract gate now covers declaration resolution and compilation for ECMAScript, Web polyfill and utility exports.
5. **Optional runtime tests can be skipped outside dedicated CI.** A skipped test is not a pass and should be reported as skipped/not run rather than as evidence of integration success.
6. **Coverage and compatibility matrices are not interchangeable.** Coverage shows execution; feature inventories show declared status; neither alone proves full standards conformance.
7. **Non-blocking browser steps must remain visibly non-blocking.** A successful workflow can still contain `continue-on-error` checks whose failures are not release blockers.

The meta-audit validates catalog wiring, executable test declarations, separate TypeScript contract-fixture references and CI-job references. It does not automatically solve these semantic limitations; future improvements should add assertion-level evidence and expand declaration/runtime coverage deliberately.

## Measured export-audit baseline

The runtime export audit on commit `6143cf4b982a5809ad52fd60443c96305437bbcb` reported:

- 257 concrete package exports; 255 JavaScript CJS/ESM comparisons.
- 52 Promise-returning CommonJS bridges, inspected after awaiting their namespace.
- 4 non-JavaScript package targets skipped.
- 0 environment-dependent probes and 0 unexpected load failures.
- 7 remaining CJS/ESM export-name differences, reported as **REVIEW**, not parity success.
- Audit catalog integrity passed with 10 catalogued audits, 112 mapped API areas and 79 distinct mapped API test files.

The remaining differences are concentrated in the package root, the browser entry, the Web root, and named aliases for the protobuf descriptor/protojson/textformat and feature-registry modules. They are intentionally left visible pending owner review; this document does not assert that they are harmless. In particular, awaiting a CommonJS Promise bridge only permits inspection of the resolved namespace—it does not make `require()` synchronous or equivalent to ESM import.

The audit is currently report-only for export-name differences. Do not describe the CJS/ESM surface as fully parity-verified until each remaining difference is either fixed or individually documented with a reviewed, exact allowlist entry.

## Required evidence for a new capability

Every public or architecture-significant addition should include, as applicable:

- A package export and runtime target review, including browser conditions.
- CJS and ESM behavior tests; native-first or host-specific behavior tests where relevant.
- Type declarations and declaration/runtime parity evidence.
- Positive, negative and boundary-case tests, including malformed inputs and error contracts.
- Ownership, copy/borrow/share, offset, stride and lifetime tests for data interop.
- Independent fixtures or a real optional runtime when claiming ecosystem interoperability.
- A feature-registry or ecosystem-matrix update with tested subset and known differences.
- API-to-test mapping and generated documentation verification.
- An example where it materially helps users.
- Benchmarks only when a performance claim is made; include runtime, hardware/backend, workload size, warm-up, allocation and transfer behavior.

## Failure triage protocol

1. Capture the exact commit SHA, Node/browser version, workflow and failing test name.
2. Reproduce the smallest failing test on that exact commit/runtime.
3. Decide whether the failure is production behavior, a faulty test/fixture, generated drift, environment setup or an audit defect.
4. Fix the source of truth. Avoid changing assertions to accept incorrect behavior.
5. Add or correct a regression test that captures the invariant and relevant boundary.
6. Run the focused test, relevant audit, generated checks and affected runtime matrix.
7. Inspect all checks for the exact new head SHA. Do not infer success from a prior commit or a merged PR.
8. Update documentation and catalog scope only after the behavior and evidence are clear.

## CI interpretation

The canonical workflow is `.github/workflows/ci.yml`. The documentation job runs both `npm run test:generated` and `npm run test:traceability`, so generated-artifact checks, the audit meta-check and the structural API audits gate downstream jobs. The Node matrix is the blocking cross-version regression gate. Dedicated external-runtime jobs are evidence for their bounded interoperability surface. Browser steps marked `continue-on-error` are explicitly non-blocking.

A PR should not be described as fully validated until all required checks for its exact head commit have completed. Report pending, skipped, non-blocking and failed checks separately.
