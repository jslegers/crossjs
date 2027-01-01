# CrossJS engineering roadmap — evidence-driven quality and architecture

**Status:** Active working sequence, not a release commitment  
**Integration lane:** dev/architecture-audit-quality → PR #197 → main

## Governing architecture

All roadmap milestones are subordinate to the normative [CrossJS core architecture](CORE-ARCHITECTURE.md), its [ChatGPT agent instructions](CHATGPT-CORE-ARCHITECTURE.md), and the [architecture evolution protocol](ARCHITECTURE-EVOLUTION-PROTOCOL.md). Every milestone must identify its layer ownership, dependency direction, shared-root usage, JavaScript internalization/non-JavaScript provider eligibility, compatibility implications, security/licensing constraints and validation evidence. Architectural additions or changes must follow the synchronized top-down/bottom-up process; do not reorganize source trees before inventory and migration planning.

## Objective

Reduce architectural ambiguity and close quality gaps in a sequence that preserves current public behavior. Prioritize verifiable contracts and foundational reliability before adding new platform or ecosystem surface area.

## Priority 0 — Establish the actual package surface

**Goal:** Know exactly what consumers can import and which implementation/type file each condition resolves to.

Work:
- Expand all concrete package export entries, including wildcard patterns.
- Validate types, require, import, browser and fallback targets independently.
- Report missing, duplicate and unreachable targets and inconsistent conditional branches.
- Compare generated export inventories with documentation and feature registries.

Acceptance:
- Every concrete export/condition resolves to an existing file or is explicitly classified as intentionally unavailable.
- The report lists each public subpath and its runtime/type target.
- Static resolution is not described as runtime conformance.

## Priority 1 — Close foundational data-contract questions

**Goal:** Make memory, shape, mutability and tabular semantics unambiguous.

Work:
- Trace NumericStorage → NDArray → Tensor.
- Trace Column / ValueColumn → TableIndex → Series → Table.
- Verify copy, borrowed/shared ownership, views, transfer, detachment and lifetime.
- Test readonly behavior through high-level mutators and raw data, buffer, toTypedArray() and mask aliases.
- Verify dtype promotion, overflow/casting, zero-sized shapes, strides, broadcasting and alignment.
- Preserve null, missing and NaN distinctions through arithmetic, joins, serialization and interchange.

Acceptance:
- Each contract has a source reference and focused positive/negative tests.
- Any intentional raw-memory escape hatch is documented.
- No public behavior changes without a compatibility decision.

## Priority 1 — Build the complete dependency graph

**Goal:** Replace a hand-selected dependency sample with a reproducible repository graph.

Work:
- Extract static CJS require, ESM import and re-export edges.
- Extract dynamic import and computed require sites separately; unresolved expressions must not be silently treated as static edges.
- Label generated bridges, optional dependencies, platform conditions and vendor boundaries.
- Detect cycles and paths from browser entry points to Node-only modules and vice versa.
- Compare generated output with the source tree and record parser blind spots.

Acceptance:
- Graph is reproducible from a documented command.
- Static and unresolved/dynamic edges are distinguishable.
- Every reported cycle or platform leak is verified against source before remediation.

## Priority 2 — Strengthen declaration and module-system contracts

**Goal:** Ensure the public type surface tracks actual package exports.

Work:
- Expand declaration/runtime parity from the browser-conditioned util root to all concrete export targets.
- Keep symbol-name parity distinct from signature/overload/generic validation.
- Extend positive and negative TypeScript fixtures for high-risk public APIs.
- Compare CJS and ESM behavior for representative utility, data, runtime and platform modules.
- Measure cold import and evaluation costs for the CJS and ESM utility roots before changing loading strategy.

Acceptance:
- Every export has a resolved declaration target or an explicit untyped/unsupported classification.
- Type fixtures compile and negative fixtures fail for the intended reason.
- CJS/ESM differences are classified as intentional, fixed or unresolved with evidence.

## Priority 2 — Compute and interoperability contracts

**Goal:** Make backend selection and data exchange truthful and predictable.

Work:
- Define whether compute memoryDomains describe execution location or storage location.
- Specify mapping from host/shared storage to CPU or accelerator execution.
- Test capability matching, priority/tie behavior and failure semantics.
- Trace copies, materialization, synchronization and resource lifetime in WebGPU/GPU.js adapters.
- Keep Arrow, pandas, Transformers.js and other ecosystem claims bounded to independent fixtures actually exercised.

Acceptance:
- Capability vocabulary and adapter mappings are documented and typed.
- Backend execution failures do not silently fall back unless a deliberate policy says otherwise.
- Every zero-copy claim identifies ownership and lifetime conditions.

## Priority 3 — Remediation and performance

**Goal:** Fix confirmed defects and optimize only where measurements justify it.

Work:
- Convert confirmed findings into focused changes with regression tests.
- Keep architectural questions separate from demonstrated defects.
- Add benchmark baselines for representative cold imports, array operations and tabular workloads.
- Track performance by runtime, host, workload and configuration.

Acceptance:
- Every optimization has before/after measurement and correctness evidence.
- No benchmark is generalized beyond the measured workload.
- Public API and generated artifacts remain synchronized.

## Current evidence-backed backlog

| ID | Priority | Finding | Current status |
|---|---|---|---|
| F-ARCH-001 | P2 | Compute and storage memory-domain vocabularies differ | Open contract question |
| F-ARCH-002 / F-ARCH-006 | P2 | CJS and ESM utility-root loading strategies differ | Open; measure before changing |
| F-ARCH-004 | P1 | Readonly guards can be bypassed through exposed backing memory | Open contract clarification |
| F-ARCH-005 | P2 | Declaration/runtime parity audit is scoped to one browser util root | Known audit limitation |
| F-ARCH-008 | P1 | ValueColumn.slice() dropped readonly on Arrow-imported value columns | Fixed in source; tests not yet run |
| F-ARCH-009 | P2 | Browser-reachable Web entry exposes guarded node:worker_threads dynamic import | Open; verify bundler behavior |
| F-ARCH-010 | P1 | NDArray.reshape() dropped instance-level readonly state | Fixed in source; tests not yet run |
| F-ARCH-011 | P1 | NumericStorage transfer round-trip discarded readonly metadata | Fixed in source; tests not yet run |
| F-ARCH-012 | P1 | Table joins matched undefined keys despite missing-value semantics | Fixed in source; tests not yet run |
| F-ARCH-013 | P1 | Table join key tokenization threw on supported BigInt values | Fixed in source; tests not yet run |
| F-ARCH-014 | P1 | Table aggregation mishandled missing and BigInt values | Fixed in source; tests not yet run |
| F-ARCH-015 | P1 | Table sorting comparator inconsistent for missing and NaN values | Fixed in source; tests not yet run |
| F-ARCH-016 | P1 | Table JSON did not preserve BigInt value columns | Fixed in source; tests not yet run |
| F-ARCH-017 | P1 | Arrow BigInt export could silently wrap values outside signed/unsigned 64-bit domains | Fixed in source; tests not yet run |
| F-ARCH-018 | P1 | Arrow integer import accepted missing signedness and incompatible uint8clamped metadata | Fixed in CJS/ESM source; runtime verification pending |
| F-ARCH-019 | P2 | Arrow timestamp precision, timezone and JavaScript Date boundaries need explicit regression coverage | Coverage added; exact-commit CI pending; no defect established |
| F-ARCH-020 | P1 | NumericStorage readonly transfer behavior was missing from public TypeScript option and descriptor types | Declaration and positive type fixture corrected; exact-commit type/CI verification pending |
| F-ARCH-021 | P1 | Heterogeneous Table runtime columns were declared as numeric-only | Structural TableColumn/TableDType declarations and positive type fixture corrected; exact-head verification pending |
| F-ARCH-003 | Closed | Audit strategy's stale PR #193 reference | Corrected |

## Operating constraints

- Keep all work on the existing shared development branch and PR #196.
- Do not create a feature branch or another PR.
- Do not merge or mark the PR ready merely because documentation milestones are complete.
- Run tests where an execution environment is available; otherwise report NOT RUN.
- Update this roadmap when findings are resolved, reprioritized or superseded by evidence.



## Impact-aware validation and CI efficiency

**Goal:** Reduce routine test duration by selecting all tests and audits affected by a change, while retaining full integration and release evidence.

Work:
- Build a deterministic impact planner from changed paths, package exports, generated-file relationships, dependency edges, API-to-test traceability and audit catalog metadata.
- Classify changes into validation tiers T0–T4 as defined in [AUDIT-AND-TESTING-STRATEGY.md](AUDIT-AND-TESTING-STRATEGY.md).
- Emit an explainable plan listing matched rules, selected tests/jobs, unresolved impact and fallback reasons.
- Add conservative GitHub Actions job selection only after planner results are validated; unknown impact must run the broader suite.
- Keep periodic/integration full-matrix runs and exact-head release gates.

Acceptance:
- Planner is deterministic and tested against representative historical diffs.
- Every changed path is classified or triggers a fail-closed broad fallback.
- Transitive dependencies and CJS/ESM plus browser/Node boundaries are covered.
- Selected jobs match the plan; skipped jobs and reasons are recorded in the ledger.
- No focused run is labelled as full-suite validation.

### QA-001 implementation status — report-only planner and historical replay

- Added `scripts/impact/plan-ci.cjs`, `scripts/impact/replay-history.cjs`, `test/scripts/impact/plan-ci.test.cjs`, `test/scripts/impact/replay-history.test.cjs` and `conformance/impact-history.json`.
- The planner resolves conditional/wildcard package export targets, audit-catalog script/test mappings, API-to-test areas from `conformance/api-test-map.json`, override mappings from `conformance/public-api-overrides.json`, and compatibility feature modules from `compatibility.json`.
- It emits affected API areas, focused test files, TypeScript/conformance fixtures, explicit source-dependency rules and selected CI jobs. Known generated GLTF source/output relationships are included.
- Bounded source-verified dependency rules cover NumericStorage, dtype, NDArray, Column, Table, Series, Tensor and compute relationships. Area-derived job rules select Arrow/PyArrow for tabular/storage impacts and Transformers.js when foundation changes reach Tensor/ML. Unmapped utility source paths fail closed to the full CI job set until their dependency impact is verified. These rules are not a complete graph; `GRAPH-001` remains responsible for broader dependency coverage.
- The report-only CI job replays four historical parent/head diffs against exact full-CI runs for F-ARCH-017/018, F-ARCH-020/021 and planner v1/v2. All four replay entries passed; selected jobs existed in the historical full matrix and no recorded failed job was omitted. The replay is a regression check, not proof that all unobserved future dependencies are safe.
- A cross-layer review identified and closed an impact gap: NumericStorage/dtype/NDArray dependency areas reach Tensor/ML, so area-derived job rules now select Transformers.js in addition to Arrow/PyArrow where relevant.
- **19 planner regression tests and 4 replay-safety tests passed (23/23).** Exact-head full CI: **PASS** on `89e3ef62d4125cb6c5a119bd90c913d088ebb048` ([run 53045445267](https://github.com/jslegers/crossjs/actions/runs/53045445267)). Planner/replay artifact: [ci-impact-plan-53045445267](https://github.com/jslegers/crossjs/actions/runs/53045445267/artifacts/18361763745).
- The planner remains report-only: the existing full CI matrix still runs and no jobs are skipped. QA-001 remains in progress for broader historical coverage, full dependency graph integration, focused-test execution prerequisites and a safe conditional-CI rollout.

## Explicit multi-session TODO backlog

The machine-readable registry at `docs/ROADMAP-WORK-REGISTRY.json` is the canonical task list and claim state. Each item below has a stable ID, scope, dependencies and acceptance criteria in that registry. Agents must claim an item there before implementation.

| TODO ID | Priority | Work item | Dependencies |
|---|---|---|---|
| TS-022 | P1 | Complete declaration-to-runtime signature, overload, callback and return-value audit | TS-021 |
| TS-023 | P1 | Define and apply the `unknown` / generics / structural types / bounded `any` policy | TS-022 |
| TS-024 | P1 | Resolve CommonJS and ESM root declaration differences | TS-022 |
| TS-025 | P1 | Audit Series arithmetic generic result types and BigInt semantics | TS-022 |
| QA-001 | P1 | Build impact-aware test planning and conservative CI job selection | — |
| DATA-001 | P1 | Audit dtype taxonomy, promotion, casting, precision and overflow | — |
| DATA-002 | P1 | Audit shape, strides, views, broadcasting and indexing | — |
| DATA-003 | P1 | Audit ownership, readonly, memory domains, transfer and lifetime | — |
| DATA-004 | P1 | Audit null, missing, NaN and nullable semantics across operations | — |
| DATA-005 | P2 | Audit temporal precision, timezone and high-precision timestamp requirements | — |
| GRAPH-001 | P1 | Generate the complete static/dynamic dependency graph | — |
| GIS-001 | P2 | Inventory geometry and CRS contracts against GIS requirements | — |
| DF-001 | P2 | Inventory DataFrame, Series and index semantics against pandas/Polars concepts | DATA-004 |
| SCI-001 | P2 | Inventory scientific-computing foundations against NumPy/SciPy concepts | DATA-001, DATA-002 |
| ML-001 | P2 | Audit tensor and compute execution contracts | DATA-001, DATA-002, DATA-003 |

This is a research and contract-audit backlog, not a declaration of ecosystem parity or a commitment to implement every upstream feature.

## TypeScript compatibility rule

TypeScript is a description layer over the JavaScript contract. Use custom structural types, generics, overloads, unions and `unknown` where they accurately model runtime behavior. A narrowly scoped `any` is permitted when the runtime is intentionally dynamic or the contract cannot honestly be represented more precisely; document why and avoid allowing it to spread. Never distort or change a valid JavaScript contract merely to make declarations easier to author or compile.

## Agent coordination

See [ROADMAP-WORKFLOW.md](ROADMAP-WORKFLOW.md) for the claim/lease protocol and [ROADMAP-WORK-REGISTRY.json](ROADMAP-WORK-REGISTRY.json) for live task status. A task is not owned until its registry claim succeeds. Expired claims are stale candidates and must be checked against recent commits and the live PR before reassignment.


| F-ARCH-022 | Fixed in declarations; exact-head CI pending | Root capabilities declaration omitted the always-present version and did not express the ESM-only optional web report | Added RootCapabilities, root TypeScript fixture and CJS/ESM runtime regression test |

| F-ARCH-023 | Fixed in declarations; exact-head CI pending | Series arithmetic accepted a dtype options argument at runtime but declarations omitted it | Added optional dtype options to add/subtract/multiply/divide and regression coverage |
| F-ARCH-024 | Open | Series arithmetic return declarations always said Series<number> although runtime can preserve BigInt and string values in supported operations | Audit operator/result semantics and design honest generic overloads or a bounded escape hatch (TS-025) |


### QA-001 implementation status — focused utility test execution

- The planner now recognizes a deliberately narrow case: all changed paths are isolated `test/util/*.test.cjs` or `test/util/*.test.mjs` files, and all mapped focused tests are within that same supported path class.
- For that case, the execution plan replaces the full Node suite with a focused Node test job across Node 18, 20, 22 and 24. It retains all other impact-selected jobs, including alternate-runtime and relevant interoperability checks.
- The focused job installs locked dependencies, builds URLPattern/protobuf/GLTF generated prerequisites, validates every planner-provided path, and executes only the selected test files through Node's test runner.
- Mixed changes, implementation changes, browser/I/O/script/conformance tests, unknown paths, missing files, malformed metadata and planner failures continue to fail closed to the full matrix.
- Added planner regression tests for the eligible utility-only case and mixed/unsupported fallback cases.
- The full Node matrix is skipped only for the narrowly eligible case; this is not yet a general source-change selector. Full integration/release checkpoints remain full-matrix.
- Verification for this milestone is pending exact-head CI. No focused-runner or workflow success is claimed until that run completes.


**Planner safety correction:** Removed the extension-only Markdown shortcut from both path classification and selective docs/type eligibility. Only files under `docs/` and explicitly recognized root documentation files (extensionless or `.md`) qualify for the docs-only path; source-path Markdown and root lookalikes such as `README.cjs` fail closed. Added regression tests for both cases.


### Exact-head full CI checkpoint — QA-001

- Exact head `37ac95886290d080e6d50399646b0d9456c8de1b` passed the full CI workflow (`53061290527`) and API accuracy (`53061290621`).
- Passed jobs included planner and documentation gates, Node 18/20/22/24, Chromium/Firefox/WebKit/Edge, Cloudflare Worker, alternate runtimes, Apache Arrow, PyArrow, Transformers.js, report and test-ledger publication.
- The focused utility job was skipped as intended because the cumulative diff included planner/workflow/docs changes; full Node jobs ran instead.
- The focused-only path remains unverified at workflow execution level. Candidate historical utility-test-only commits were inspected, but their exact-head CI runs were cancelled/incomplete, so they are excluded from successful historical replay evidence.
- Independent AI review failed due policy denial and did not produce a report.


**Focused runner parity correction:** The focused CI path now delegates to `scripts/run-util-tests.cjs` rather than calling `node --test` directly. This preserves the repository's existing serial per-file execution, timeout and open-handle isolation. The runner accepts only existing flat utility test paths; nested/missing/unsupported inputs fail closed. Added impact-planner and runner validation tests. Exact-head CI for this correction is pending.

### TypeScript signature audit — F-ARCH-025

- Added the missing `NDArray.reverse(axis?: number): NDArray` declaration for the existing negative-stride view operation.
- Added a positive TypeScript contract fixture. Existing runtime tests already exercise reverse views and storage sharing.
- No runtime behavior changed. Exact-head TypeScript/CI verification is pending.

### Spatial TypeScript signature audit — F-ARCH-026

- Added the missing generic `PackedRTree.kNearest(x, y, k, maxDistance?)` declaration and a positive TypeScript fixture.
- Existing runtime tests already validate k-nearest ordering and edge cases for ESM and CommonJS.
- No runtime change; exact-head TypeScript/CI verification is pending.

### NDArray result-shape declaration audit — F-ARCH-027

- Corrected `NDArray.toArray()` from `number | number[]` to the recursive `NDArrayNestedArray` contract, matching runtime rank-based nested output.
- Added a positive TypeScript fixture using a rank-two array. No runtime behavior changed; exact-head CI is pending.

### Geodesy declaration audit — F-ARCH-028

- Added `TransformPipelineStep` to describe the runtime `name`, `forward()` and `inverse()` members exposed by `TransformPipeline.steps`.
- Added a positive TypeScript fixture invoking a pipeline step. No runtime change; exact-head CI is pending.

**F-ARCH-026 verification correction:** The first TypeScript gate correctly failed because `kNearest()` had not actually been inserted into the `PackedRTree` declaration. The method is now present in the correct class. The failure is retained in the test ledger and a new exact-head CI run is pending.

## Layered architecture migration — active roadmap

The normative architecture is defined in [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md). The detailed migration sequence and exit criteria are in [ARCHITECTURE-MIGRATION-PLAN.md](ARCHITECTURE-MIGRATION-PLAN.md), with machine-readable milestone contracts in [architecture-migration-plan.json](../conformance/architecture-migration-plan.json).

| Milestone | Priority | Objective | Dependencies |
|---|---|---|---|
| ARCH-MIG-001 | P1 | Report-only module/layer inventory, boundary audit, fixtures and CI artifact | — |
| ARCH-MIG-002 | P1 | Evidence-backed bottom-up module ownership classification | 001, GRAPH-001 |
| ARCH-MIG-003 | P1 | JS internalization, vendor provenance and native-provider audit | 001, GRAPH-001 |
| ARCH-MIG-004 | P1 | Reconcile top-down contracts with bottom-up module ownership | 002, 003, data/ecosystem audits |
| ARCH-MIG-005 | P1 | Establish L0 env and optional hardware/native providers | 004 |
| ARCH-MIG-006 | P1 | Establish L1 compat for ECMAScript, Node, Web and justified languages | 004, 005 |
| ARCH-MIG-007 | P1 | Establish layerless shared root | 004 |
| ARCH-MIG-008 | P1 | Extract L2 foundation contracts | 004, 005, 007 |
| ARCH-MIG-009 | P1 | Extract L3 domain engines | 004, 008 |
| ARCH-MIG-010 | P1 | Extract L4 interoperability adapters | 004, 008, 009 |
| ARCH-MIG-011 | P2 | Establish L5 ecosystem compatibility | 004, 006, 009, 010 |
| ARCH-MIG-012 | P1 | Preserve exports, declarations and runtime behavior throughout migration | Incremental across 005–011 |
| ARCH-MIG-013 | P1 | Ratchet report-only architecture checks to blocking enforcement | 001–004, 012 |
| ARCH-MIG-014 | P1 | Production-readiness qualification and closeout | 002–013 |

No physical source moves occur before ARCH-MIG-004 reconciles ownership. `src/util` remains unclassified until module-level evidence exists. Existing vendor and peer integrations must be audited before policy compliance is claimed. Package facades and declarations are updated continuously. Every milestone follows the [human–AI iterative delivery protocol](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md): first draft before ordinary review, then evidence-based dialogue and iterative production qualification.

## Post-migration ecosystem research — WebXR and Hyparam

**Timing:** Deferred until the CrossJS migration is complete. These are investigation tasks, not commitments to add dependencies or expand core scope.

- **WEBXR-001:** Continue the native WebXR and WebXR Layers ecosystem investigation documented in [WEBXR-ECOSYSTEM-RESEARCH.md](WEBXR-ECOSYSTEM-RESEARCH.md). Revalidate browser/runtime support, session lifecycle, WebGL/WebGPU binding differences, compositor layer types, and adapter boundaries before designing APIs.
- **ECO-002:** Investigate Hyparam's browser-first data infrastructure documented in [HYPARAM-ECOSYSTEM-RESEARCH.md](HYPARAM-ECOSYSTEM-RESEARCH.md). Prioritize range-backed asynchronous byte sources, streaming/cancellation contracts, optional codecs/WASM, and interoperability with CrossJS tabular/data contracts.

The Hyparam review found no direct WebXR/rendering implementation. Its potential contribution is complementary infrastructure for large assets and datasets. Keep all candidates optional; require source-level, license, compatibility, security and benchmark evidence before adoption. The detailed research documents are discovery notes, not normative architecture decisions.

