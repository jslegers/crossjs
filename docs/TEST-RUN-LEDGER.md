# CrossJS test-run and milestone ledger

**Purpose:** Preserve an auditable link between each engineering milestone, its exact commit and the tests that actually ran.

## Recording rules

- Every material milestone is recorded against its final commit SHA.
- CI results are authoritative only for the exact commit shown in the run.
- The CI workflow publishes a test-run-ledger artifact and a GitHub Actions job summary for each run.
- Each command/job is classified as **PASS**, **FAIL**, **NOT RUN** or **NOT APPLICABLE**.
- A green aggregate job does not override a failed or skipped individual step. In particular, inspect steps marked continue-on-error.
- Do not infer test success from a workflow being queued or from a test being added.
- For local/manual runs, record the exact command, runtime version, date, result and relevant log/artifact location.

## Milestone history

| Milestone | Commit SHA | Verification status | Notes |
|---|---|---|---|
| Initial ledger baseline | — | NOT RUN | Earlier source-only milestones in this working session were not executed locally. Historical CI evidence must be tied to its exact run and SHA; no passing result is inferred. |
| QA-001 — Impact planner v3 (focused-test mapping and historical replay) | `6c1170267a0da39f0bc463e99c618c72df334136` — [CI run 53044196204](https://github.com/jslegers/crossjs/actions/runs/53044196204) | PASS | 17 planner regression tests and 4 replay-safety tests passed. Four historical parent/head diffs replayed successfully against exact successful full-CI runs (53037867988, 53040353458, 53043003113, 53043579969); no planner-selected job was absent and no recorded failed job would have been omitted. Exact-head full CI passed: documentation, Node 18/20/22/24, Chromium/Firefox/WebKit/Edge, Arrow JS, PyArrow, Transformers.js, alternate runtimes, Cloudflare Worker and report jobs. API accuracy passed ([run 53044196197](https://github.com/jslegers/crossjs/actions/runs/53044196197)). Planner/replay artifacts: [ci-impact-plan-53044196204](https://github.com/jslegers/crossjs/actions/runs/53044196204/artifacts/18362606057). The planner remains report-only; no jobs were skipped. Independent AI review failed due Copilot policy access denial and is not counted as successful. |
| F-ARCH-017 — Arrow BigInt export range validation | [CI run 53037867988](https://github.com/jslegers/crossjs/actions/runs/53037867988), commit `f3c91f16a6910dc2f874586cbf38208c1835b851` | PASS | Full CI matrix, including Node, browser, Apache Arrow JS, PyArrow, documentation and ledger publication jobs, completed successfully for this exact SHA. |
| F-ARCH-018 — Arrow integer descriptor validation | [CI run 53037867988](https://github.com/jslegers/crossjs/actions/runs/53037867988), commit `f3c91f16a6910dc2f874586cbf38208c1835b851` | PASS | Full CI matrix, including Node, browser, Apache Arrow JS, PyArrow, documentation and ledger publication jobs, completed successfully for this exact SHA. |
| F-ARCH-019 — Arrow timestamp boundary and semantic coverage | `d301c220e8ddca0bf1c99d8b02c4d06402a45c20` — [CI run 53039515747](https://github.com/jslegers/crossjs/actions/runs/53039515747) | NOT RUN | All documentation, browser, Node 18/20/22/24, runtime, Arrow JS, PyArrow and Transformers.js test jobs ultimately succeeded, but the workflow's report job was cancelled and the aggregate run conclusion is `cancelled`; therefore the full CI milestone is not promoted to PASS. AI review separately failed before producing a review due Copilot policy denial. |
| F-ARCH-020 — NumericStorage readonly declaration parity | Earlier head; superseded by current cumulative milestone | NOT RUN | Corrected public declaration options and transfer descriptor shape; emitted descriptors require a boolean readonly flag while imports accept the field optionally for backward compatibility. Added positive TypeScript fixture coverage. Runtime implementation unchanged. |
| F-ARCH-021 — Heterogeneous Table declaration parity | Implementation commit `c90f064de94a45bdbddc5fba88197c6da1a9a02d`; cumulative ledger commit pending CI | NOT RUN | Added structural TableColumn and TableDType declarations; widened Table construction, row, filter and column-access signatures to match primitive-value runtime behavior. Added positive type fixture coverage for string, boolean, BigInt and Date columns. |

## CI artifact contents

The JSON artifact records:
- repository, commit SHA, workflow name, run ID and attempt;
- triggering event and ref;
- timestamp when the ledger job ran;
- result of each required CI job.

It is a job-level record. For any job that tolerates step failures, inspect its step list and logs before promoting the result to PASS.

## Current milestone verification checklist

- [ ] Confirm latest CI run's head SHA equals the milestone commit SHA.
- [ ] Inspect documentation/generated-artifact and traceability checks.
- [ ] Inspect the Apache Arrow JS and PyArrow interoperability jobs.
- [ ] Inspect the relevant Node matrix jobs and any tolerated browser failures.
- [ ] Review failed, skipped or cancelled steps and preserve links to logs.
- [ ] Update the milestone row with exact run URL and PASS/FAIL/NOT RUN details.



| F-ARCH-020 / F-ARCH-021 — TypeScript declaration parity | [CI run 53040353458](https://github.com/jslegers/crossjs/actions/runs/53040353458), commit `624e079d864f9aaa7ade77a41ca444579e95bf3b` | PASS | Exact-head CI completed successfully. Documentation job passed generated-artifact, API documentation, audit catalog and API-to-test traceability checks; the TypeScript contract gate is included in traceability. Runtime matrix, Node 18/20/22/24, browser matrix, Arrow JS, PyArrow, Transformers.js and report jobs all succeeded. Independent AI review is a separate failed check due Copilot policy denial and is not represented as a successful review. API accuracy check also completed successfully for the same exact SHA ([run 53040353346](https://github.com/jslegers/crossjs/actions/runs/53040353346)). |


| F-ARCH-022 — Root capabilities declaration parity | Current claimed TS-022 work; exact commit pending | NOT RUN | Added RootCapabilities with required version and optional nullable ESM web report, tightened target to object, added positive/negative root TypeScript fixture and CJS/ESM runtime shape test. No test execution claimed yet. |

| F-ARCH-023 — Series arithmetic options declaration parity | Current claimed TS-022 work; exact commit pending | NOT RUN | Added optional dtype options to Series add/subtract/multiply/divide declarations; added positive TypeScript fixture and ESM/CommonJS runtime regression assertion. Tests not yet executed. |
| F-ARCH-024 — Series arithmetic generic result semantics | Open follow-up TS-025 | NOT RUN | Source inspection shows BigInt and string operator behavior is not represented by unconditional Series<number> declarations. Requires semantic audit before type changes. |

| QA-001 — Impact planner v4 (fail-closed utility scope and backend impact closure) | `89e3ef62d4125cb6c5a119bd90c913d088ebb048` — [CI run 53045445267](https://github.com/jslegers/crossjs/actions/runs/53045445267) | PASS | 19 planner regression tests and 4 replay-safety tests passed (23/23). Unmapped utility source paths now fail closed to the full job set. Area-derived rules ensure NumericStorage/dtype/NDArray impacts select Transformers.js as well as relevant Arrow/PyArrow checks. Four historical parent/head replays passed against exact successful full-CI runs; no selected job was absent and no recorded failed job would have been omitted. Exact-head full CI passed across documentation, Node 18/20/22/24, Chromium/Firefox/WebKit/Edge, Arrow JS, PyArrow, Transformers.js, alternate runtimes, Cloudflare Worker and report jobs. Planner/replay artifact: [ci-impact-plan-53045445267](https://github.com/jslegers/crossjs/actions/runs/53045445267). No jobs were skipped. Independent AI review failed due Copilot policy access denial and is not counted as successful. |


| QA-001 — Focused utility test execution and documentation-path safety | `37ac95886290d080e6d50399646b0d9456c8de1b` — [CI run 53061290527](https://github.com/jslegers/crossjs/actions/runs/53061290527); [API accuracy 53061290621](https://github.com/jslegers/crossjs/actions/runs/53061290621) | PASS (full CI and API accuracy) | Exact-head CI passed, including impact-plan regression/replay tests, documentation, Node 18/20/22/24, browser Chromium/Firefox/WebKit/Edge, Cloudflare Worker, runtimes, Apache Arrow, PyArrow and Transformers.js. Focused utility matrix was correctly skipped because this cumulative change includes planner/workflow/docs paths; full Node matrix ran instead. Planner regression/replay suite had previously shown 30/30 PASS on 1a774c2; the exact-head CI plan job also passed. API accuracy passed. Independent AI review failed due policy denial; no successful AI review report was produced. Focused-only execution on an eligible isolated utility-test change remains unverified. |


**Focused-only workflow evidence limitation:** The planner's isolated utility-test scenario is covered by regression tests, but no completed Actions run has yet exercised the `focused-node` matrix. Historical candidate test-only commits were checked; their associated exact-head runs were cancelled/incomplete and are not accepted as successful replay evidence. The latest full CI run correctly skipped `focused-node` and passed the full Node matrix instead.


**Focused runner parity correction:** Changed the focused job to reuse `scripts/run-util-tests.cjs`, preserving serial execution and the existing per-file timeout/open-handle handling. Added validation tests for unsupported, missing and nested test paths and planner fail-closed coverage. New changes are pending exact-head CI.

| F-ARCH-025 — NDArray.reverse() declaration parity | `2d68cbbc4108afd07e3ef2e10b036cd7c28f6ae7`; exact-head [CI run 53083191980](https://github.com/jslegers/crossjs/actions/runs/53083191980) and [API accuracy run 53083191937](https://github.com/jslegers/crossjs/actions/runs/53083191937) on `125797c338a2e5118ef4f4da664c28dde4d42039` | PASS | Added `reverse(axis?: number): NDArray` and a positive TypeScript fixture. Exact-head full CI and API accuracy passed after the correction was merged in PR #195. |

| F-ARCH-026 — PackedRTree.kNearest() declaration parity | Initial validation: `3b6fa276e29e79baa2ba86ef5da5ef66102390b7` — [CI run 53078950625](https://github.com/jslegers/crossjs/actions/runs/53078950625); corrected exact-head [CI run 53083191980](https://github.com/jslegers/crossjs/actions/runs/53083191980) and [API accuracy run 53083191937](https://github.com/jslegers/crossjs/actions/runs/53083191937) on `125797c338a2e5118ef4f4da664c28dde4d42039` | PASS after correction | The initial TypeScript gate correctly caught that kNearest() was absent inside PackedRTree (the RTree declaration already exposed it), producing TS2551. Added the method to the correct class. The corrected declaration and fixture passed exact-head full CI and API accuracy. |

| F-ARCH-027 — NDArray.toArray() nested result declaration | `9c953dbc92557cbea1d8a2240cbe07915a16d73e`; exact-head [CI run 53083191980](https://github.com/jslegers/crossjs/actions/runs/53083191980) and [API accuracy run 53083191937](https://github.com/jslegers/crossjs/actions/runs/53083191937) on `125797c338a2e5118ef4f4da664c28dde4d42039` | PASS | Added recursive `NDArrayNestedArray` and corrected `NDArray.toArray()` return type; the rank-two fixture passed exact-head TypeScript/CI and API accuracy. |

| F-ARCH-028 — TransformPipeline step declaration parity | `7a43f5d1a90d516a31f62ed09fd683832fa4dcbf`; exact-head [CI run 53083191980](https://github.com/jslegers/crossjs/actions/runs/53083191980) and [API accuracy run 53083191937](https://github.com/jslegers/crossjs/actions/runs/53083191937) on `125797c338a2e5118ef4f4da664c28dde4d42039` | PASS | Added TransformPipelineStep with forward/inverse operations and a positive TypeScript fixture. The corrected declaration and fixture passed exact-head CI and API accuracy. |

| GRAPH-001 — reproducible dependency graph extraction | Corrected exact head `134ce28d4716bee76f9a41fd9187b2362c554709` — [CI run 53158201820](https://github.com/jslegers/crossjs/actions/runs/53158201820) and [API accuracy run 53158201784](https://github.com/jslegers/crossjs/actions/runs/53158201784) | PASS, initial failure corrected; full CI passed after Node 18 rerun | The first run exposed duplicate reporting of `module.require()` as generic and member require; corrected the scanner and the fixture passed. The exact-head graph run generated 1,244 modules and 3,181 edges; it reported 169 unresolved/computed sites, 7 cycles and 142 platform-boundary candidates. Initial Node 18 CI attempt hit a 500 ms storage-persistence test wait timeout; rerunning the Node 18 job passed without source changes, indicating runner-timing flakiness. The graph counts remain provisional pending resolution/classification refinement; the artifact is [available here](https://github.com/jslegers/crossjs/actions/runs/53158201820/artifacts/18409456895). |


| QA-001 — Dependency-graph validation, focused-run attempt and historical replay qualification | PR impact-plan run [53198260627](https://github.com/jslegers/crossjs/actions/runs/53198260627), exact PR head `fd68a1d1ac1889495685e2db654c7c0b55877563`; isolated push run [53198255381](https://github.com/jslegers/crossjs/actions/runs/53198255381) | PARTIAL — planner/replay PASS; focused matrix NOT RUN; documentation FAIL | The impact-plan job generated the dependency graph and passed all 42 planner tests with zero skips. Historical replay passed all five registered cases: F-ARCH-017-018, F-ARCH-020-021, QA-001 v1, QA-001 v2 and isolated utility-test series 17de30a. Artifact: [ci-impact-plan-53198260627](https://github.com/jslegers/crossjs/actions/runs/53198260627/artifacts/18424188141). The PR run compared base `9da03de46fd0f42472e78da33de65b70e48383d2` to cumulative head `fd68a1d1ac1889495685e2db654c7c0b55877563`; it was not an isolated utility diff. Its documentation job failed at generated source/API documentation verification, focused-node was skipped, and broad downstream jobs were cancelled. The separate push run for the isolated utility-test commit was ultimately cancelled while queued and had no jobs, so no Node 18/20/22/24 focused result is claimed. Push API accuracy run [53198255389](https://github.com/jslegers/crossjs/actions/runs/53198255389) failed at documentation generation before `npm run test:api` or public API traceability; WebKit, Firefox and Chromium browser API parity jobs passed. The current workflow changes separate push and PR concurrency groups, preserve in-flight push checks, and make focused-node depend only on impact-plan; the intended decoupling still requires a real focused execution to prove. |


**Historical replay evidence recheck (run 53198260627):** Re-fetched workflow runs by each recorded historical head SHA and confirmed the expected CI run IDs were returned. Inspected job inventories for all five runs: 53037867988, 53040353458, 53043003113, 53043579969 and 53008726986. Every job in each recorded run completed successfully. The fifth case is a real isolated utility-test-only historical change and its successful full CI included Node 18/20/22/24, Chromium/Firefox/WebKit/Edge, documentation, Arrow JS, PyArrow, Transformers.js, alternate runtimes and Cloudflare Worker. This confirms historical replay safety against these five evidence sets; it does not prove that the current focused-node job executes.
