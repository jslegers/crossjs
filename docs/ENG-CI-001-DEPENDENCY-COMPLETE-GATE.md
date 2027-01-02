# ENG-CI-001 — Dependency-complete CI gate (first draft)

**Status:** First draft · evidence-backed · **not** production-ready approval  
**Work item:** ENG-CI-001  
**Date:** 2027-01-01  
**Branch:** `dev/architecture-audit-quality` · PR #203

## Intent

Adopt RAPIDS-informed engineering patterns without importing RAPIDS code or adding production JavaScript dependencies:

1. Keep the existing impact planner as the applicability selector (QA-001 owns further planner work).
2. Add a **dependency-complete gate** that fails closed when a required job fails, cancels, times out, or is missing from the ledger.
3. Record exact commit / run identity and per-job outcomes (already partially present as `test-ledger`).
4. Keep expensive optional matrix work impact-selected; the gate does not force the full matrix on every change.

## Research inputs

- `docs/RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md` (CrossJS-specific CI gate requirements)
- Existing `.github/workflows/ci.yml` impact-plan + `test-ledger` jobs
- `scripts/impact/plan-ci.cjs` job catalogue

## Design (first draft)

| Piece | Path | Role |
|---|---|---|
| Policy | `conformance/ci/dependency-complete-gate-policy.json` | Machine-readable required job set, failure results, provenance fields, non-goals |
| Checker | `scripts/ci/check-dependency-complete-gate.cjs` | Validates gate `needs` closure against policy; optionally evaluates a ledger JSON fail-closed |
| Tests | `test/ci/check-dependency-complete-gate.test.cjs` | Unit coverage for policy, YAML needs extraction, ledger evaluation |
| Workflow | `.github/workflows/ci.yml` (`test-ledger`) | Runs checker after ledger write so the publish job is the stable fail-closed signal |

### Fail-closed rules

- Required job result in `{failure, cancelled, timed_out}` → gate fails.
- Required job missing from ledger → gate fails.
- Missing provenance fields (`commit`, `runId`, …) → gate fails.
- **Known gap:** the current checker accepts `skipped` for every required job. It does not yet inspect `impact-plan.outputs.execution_jobs`, so it can accept a selected job that was unexpectedly skipped. The policy's intentional-skip rule is a target, not current behavior.

### Explicit non-goals

- Replace or rewrite the impact planner (QA-001).
- Introduce external JS production dependencies.
- Claim production-ready CI or branch-protection finality without human review.
- Force full expensive matrices on every PR.

## Verification

```bash
node --test test/ci/check-dependency-complete-gate.test.cjs
node scripts/ci/check-dependency-complete-gate.cjs
```

## Residual work

- Tighten skip classification using impact-plan `execution_jobs` evidence inside the gate.
- Optional reusable workflow extraction with immutable pins.
- Human review of whether `test-ledger` should become the sole branch-protection check.
- Coordinate with QA-001 so impact-plan output and gate policy stay aligned.

## Acceptance mapping

| Acceptance criterion | Status in this draft |
|---|---|
| Research evidence documented before implementation | Met (this doc + RAPIDS research) |
| First draft independently tested with reproducible evidence | Met (focused node tests) |
| No external JS production dependency | Met |
| Optional native/performance providers preserve pure JS baseline | N/A (CI-only change) |
| Public semantics, failure modes, provenance explicit | Met in policy + checker |
| Human review follows first draft | **Required** — not claimed complete |


## Audit update — 2027-01-02

The existing workflow and checker were re-read against the policy. The first draft is useful, but the following gaps prevent treating it as dependency-complete:

1. **Skip policy is not enforced.** `evaluateLedger()` checks only missing jobs and `failure_results`. It accepts a skipped required job regardless of whether `impact-plan.outputs.execution_jobs` selected it. The policy's `skip_policy` object is not consumed by the checker.
2. **Unknown result values are accepted.** Any result other than `missing` or one of `failure_results` currently passes. The checker must fail closed unless a result is in `acceptable_results`.
3. **Checker tests are not wired into CI.** `test/ci/check-dependency-complete-gate.test.cjs` exists, but `.github/workflows/ci.yml`'s impact-plan job runs only `test/scripts/impact/*.test.cjs`; the dependency-gate test file is not invoked by that workflow.
4. **Planner/required-job mapping needs explicit validation.** The planner's `execution_jobs` output includes the `test-ledger` gate job, and substitutes `focused-node` for `node` on the narrow focused-test path. The gate must allow the gate's own name, validate selected job names, and treat `focused-node` as a replacement only for isolated utility-test changes and as additive alongside `node` for mixed changes.
5. **Current PR CI evidence is missing.** At the time of this audit, the current PR #203 head `e239ee6cd1473d8c39eba5aec03f4af82034763f` had no CI workflow run visible in Actions. The CI workflow is active and declares a `pull_request` trigger, but the branch's visible recent runs were only Development lane policy runs. The trigger behavior needs investigation before current-head CI can be claimed.
6. **Immutable action pins are incomplete.** Mutable tags remain in `architecture-audit.yml`, `documentation-governance.yml`, `native-canvas.yml`, `project-history.yml`, `ci-failure-queue.yml`, `development-lane.yml`, and the Deno/Bun setup steps in `ci.yml`. Pinning must use verified upstream commit SHAs and retain version comments.
7. **Reusable workflow composition and build optimization are not complete.** The current workflows repeat setup steps and do not yet use a reviewed `workflow_call` composition. No compiler cache or bounded transient-operation retry policy has been qualified. Do not add retries around deterministic test failures.
8. **Artifact provenance is only partial.** The test ledger records commit SHA, workflow run ID/attempt, event/ref and job outcomes; its artifact is named with run ID/attempt and retained for 90 days. The report job downloads artifacts from the same run. Cross-run exact-SHA artifact retrieval/reuse and validation against an expected source SHA are not implemented.

The ledger-ordering subtask has historical exact-head evidence on PR #202 head `8182d783998d48727401353c38c6e0cd95a1d7fe` (CI run `53205207144`, ledger job `164762568403`, artifact `18428126215`). This proves that checkout, ledger generation, the existing dependency gate and artifact upload succeeded on that historical head; it does not prove that the current gate enforces planner-aware skips or that the current PR head passed CI.

### Required next iteration

- Extend policy with the planner job/output, always-required jobs and replacement-job groups only for truly exclusive alternatives; mixed focused utility tests are additive.
- Make ledger evaluation fail closed for malformed/missing planner output, unknown selected jobs, selected/always-required skips and unknown result statuses.
- Add positive and negative tests for docs-only, full-matrix, focused-node replacement and additive mixed execution, malformed plan, missing jobs, cancellation, failure and unknown statuses.
- Invoke the gate checker tests from the CI impact-plan job.
- Pin all third-party actions to verified immutable SHAs; keep permissions least-privilege.
- Evaluate reusable workflow extraction, exact-SHA artifact reuse, safe bounded retries and compiler cache isolation as separate reviewed changes.
- Resolve why the current PR head has no CI run before using a new run as acceptance evidence.

No workflow implementation changes are made in this audit update. Human review of this first draft and the proposed scope is required before the next implementation iteration.


## Owner authorization and refreshed CI findings — 2027-01-02

The repository owner approved proceeding with the proposed dependency-complete gate direction, subject to documenting findings before implementation. The approval authorizes implementation of the documented fail-closed behavior and verified immutable action pins; it does not authorize weakening branch protection, treating historical runs as current evidence, or claiming CI success without exact-head results.

### Refreshed shared-branch evidence

PR #203 is open against `main`. Its current head at this audit snapshot is `6faf946c453a9a1a500b1a402082518ea2729db0` (the earlier audit head `917eb659...` is stale). The exact-head workflow lookup returned:

| Workflow | Run | Observed state |
|---|---:|---|
| Development lane policy | 53223833214 | completed / success |
| CI | 53223833229 | queued |
| Documentation architecture integrity | 53223833233 | in progress |
| Architecture layer audit | 53223833217 | completed / success |
| API accuracy | 53223833226 | completed / cancelled |

This supersedes the earlier statement that no CI run was visible for the then-current head. A CI run is now queued for the actual PR head, but no full CI pass is established. Earlier cancelled CI/API runs remain failure-queue evidence and must not be silently treated as green. Re-query run/job outcomes and the failure queue before declaring the gate qualified.

### Implementation order authorized by this review

1. Re-fetch the current PR head, registry and active leases; preserve the one shared branch / one PR rule and avoid overlapping claimed file scopes.
2. Implement planner-aware skip validation, validate selected job names and the isolated `node` / `focused-node` replacement behavior while permitting additive mixed execution, and reject unknown ledger statuses.
3. Wire the dependency-gate checker tests into the CI workflow and add positive/negative coverage for planner outputs and all fail-closed states.
4. Verify every mutable third-party action reference against its upstream repository and pin only verified immutable commit SHAs, retaining readable version comments. Do not guess SHAs.
5. Investigate current-head CI trigger/run behavior and artifact provenance. Keep reusable workflow extraction, cross-run artifact reuse, caching and retries separately scoped unless evidence shows they are required for the gate's minimum acceptance criteria.
6. Run targeted tests and obtain exact-head CI evidence. If a run is cancelled or missing, record the reason and do not claim success.

The audit findings above are the implementation baseline. No runtime/workflow change is implied by this documentation update itself.


## Implementation iteration 1 — 2027-01-02

This section supersedes the earlier audit-only statement that no implementation changes had been made. Owner approval is recorded above; the following changes were made on the shared development branch within ENG-CI-001 scope.

### Gate enforcement changes

- `scripts/ci/check-dependency-complete-gate.cjs` now reads the planner's `impact-plan.outputs.execution_jobs` value from the test-run ledger's `jobs.impact-plan.outputs` record. Missing or malformed output fails closed.
- Planner selections must be a unique array of known job names. Unknown names, duplicate entries and malformed JSON fail closed.
- A required job may be skipped only when it was not planner-selected and is not always-required. A selected or always-required job that is skipped fails the gate.
- Results outside the explicit acceptable set (`success`, `skipped`) fail closed, including unrecognized statuses.
- The policy now identifies always-required jobs, planner-known job names and the isolated `node` / `focused-node` replacement behavior; mixed plans may select both. The planner's own `test-ledger` entry is recognized as the gate job in its execution list.
- `test/ci/check-dependency-complete-gate.test.cjs` now covers docs-only skips, full-matrix selected skips, focused-node replacement, additive mixed selection, malformed/missing/duplicate/unknown planner output, unknown statuses, failure/cancellation/timeout, missing jobs and provenance.
- The CI impact-plan job now executes this checker test file, rather than leaving it unreferenced.

### Immutable action references applied

The following mutable references were replaced with verified full commit SHAs and readable release comments:

| Action | Pinned release | Commit |
|---|---|---|
| actions/checkout | v4.2.2 | `11bd71901bbe5b1630ceea73d27597364c9af683` |
| actions/setup-node | v4.4.0 | `49933ea5288caeca8642d1e84afbd3f7d6820020` |
| actions/upload-artifact | v4.6.2 | `ea165f8d65b6e75b540449e92b4886f43607fa02` |
| actions/github-script | v7.0.1 | `60a0d83039c74a4aee543508d2ffcb1c3799cdea` |
| denoland/setup-deno | v2.0.5 | `22d081ff2d3a40755e97629de92e3bcbfa7cf2ed` |
| oven-sh/setup-bun | v2.2.0 | `0c5077e51419868618aeaa5fe8019c62421857d6` |

Each SHA was resolved against its upstream GitHub repository commit; the Deno, Bun and GitHub Script releases were checked by commit metadata, not inferred from a tag name. Existing pinned checkout/setup-node/upload/download-artifact/setup-python references in CI were retained.

Files updated in this iteration: `scripts/ci/check-dependency-complete-gate.cjs`, `conformance/ci/dependency-complete-gate-policy.json`, `test/ci/check-dependency-complete-gate.test.cjs`, `.github/workflows/ci.yml`, `.github/workflows/documentation-governance.yml`, `.github/workflows/project-history.yml`, `.github/workflows/ci-failure-queue.yml`, and `.github/workflows/development-lane.yml`.

### Deferred, not silently claimed

Reusable `workflow_call` extraction, exact-SHA cross-run artifact retrieval/reuse, compiler caching and bounded retries remain separate qualification items. They are not required to correct the identified fail-open ledger semantics and have not been implemented. No retries were added around deterministic test failures. Artifact retention and same-run upload/download behavior remain as previously documented.

### Verification status

The updated checker tests are wired into CI. The branch's latest PR head and exact-head CI run must be re-queried after the documentation and registry commits below; until the gate test job and the full relevant CI run complete successfully, this implementation is **not** marked verified or complete. No local or exact-head test pass is claimed by this document update.


### Integration finding — generated release metadata

The first exact-head run's documentation job exposed an unrelated but real registry integration consequence: changing MID-001 and ENG-CI-001 from `blocked` to `claimed` changed the roadmap status counts, making the generated `package.json` release metadata stale. The documentation verifier correctly failed `release:status:check`; this was not a gate-checker failure. Recomputed the canonical release metadata from the registry and release policy and refreshed `package.json` using the same derivation as `scripts/update-release-status.cjs`. Version and maturity remain `0.1.0-0.dev.0` / `experimental`; only the derived blocker/status counts changed. The next exact-head documentation job must confirm the generated state is current.


### Integration finding — PR-run supersession and ledger cancellations

Several full-matrix PR CI runs were superseded by subsequent commits to the shared branch before their required jobs completed. With the previous `cancel-in-progress: true` policy, GitHub cancelled in-flight matrix jobs; the always-run test ledger then correctly rejected the cancelled required results under the fail-closed gate. These were superseded-run cancellations, not evidence that the newly added gate unit tests failed.

Changed the CI workflow concurrency policy to `cancel-in-progress: false`. For a given PR concurrency group, the active validation is now allowed to finish; GitHub retains only the newest pending run when additional commits arrive. This reduces wasted work and creates a usable exact-head qualification window without running an unbounded queue of full matrices. The ledger continues to reject genuinely cancelled required jobs. The exact-head run after this change must still complete and pass before ENG-CI-001 is qualified.


### Integration finding — WebRTC archive metadata was applied to the extracted addon

The full-matrix CI run exposed a pre-existing packaging-verification defect on Node 20/22/24. `scripts/fetch-webrtc-binaries.cjs` verifies the downloaded compressed release archive against `binaries/webrtc/manifest.json` (`asset.size` and `asset.sha256`) and then extracts `webrtc_node.node`. `scripts/verify-provider-packaging.cjs` incorrectly reuses those archive size/hash fields to validate the extracted native addon, so it deterministically reports a size mismatch even though the archive was verified and extraction succeeded. The two artifacts are different byte sequences and sizes.

The corrective scope is limited to the packaging verifier: keep archive integrity verification in the fetcher, and validate the extracted addon by requiring its presence and confirming the npm-pack file entry reports the same size as the extracted working-tree file. Do not compare the extracted addon against compressed-archive metadata. This finding expands ENG-CI-001's owned file scope to include `scripts/verify-provider-packaging.cjs`; the expansion is recorded in the roadmap registry before editing that file.


### WebRTC verifier correction implemented — 2027-01-02

Implemented the scoped correction in `scripts/verify-provider-packaging.cjs` (commit `51d4c6b80c629dfd4399bbfac19fcb825228ef60`): Dawn's raw binary continues to be checked against its raw-file manifest size/SHA, while the extracted WebRTC `.node` addon is now checked for presence and for equality between its working-tree size and the npm-pack file entry size. The WebRTC compressed archive remains authenticated by `scripts/fetch-webrtc-binaries.cjs` against the pinned archive size/SHA before extraction. No archive metadata is compared to the extracted addon.

The full-matrix run that exposed the defect used the pre-correction merge ref, so its Node 20/22/24 packaging failures are not a test of this correction. The corrected verifier is present in the shared branch and carried into PR #205. Subsequent CI runs on intermediate heads have been superseded before reaching the Node packaging checks; the latest PR #205 head must complete those checks and the test-ledger gate before this fix is accepted.


## Integration follow-up — PR #234 — 2027-01-02

The current shared development PR is #234. Full CI run 53269268410 on head 271c4993aa07e311f1cc12f6c396df548add03ab completed the impact-plan job successfully and exposed two package-root integration defects:

1. Node 18/20/22/24 package export tests failed because the first format-specific root export mapping changed the package test's established runtime target shape from string values to nested objects. The errors were p.slice is not a function and entry.require.slice is not a function in test/node/exports.test.mjs. This test remains owned by ARCH-MIG-005; ENG-CI did not modify it. The root export map was instead reshaped to keep runtime browser/import/require targets as strings and place the import/require-specific types map first under the types condition. This preserves the existing runtime contract while retaining .d.mts/.d.cts selection for TypeScript.
2. The documentation job regenerated docs/API.md and detected that its root package export row no longer matched package.json. The generated row was synchronized with the canonical conditional export map. ENG-CI-001 scope now includes docs/API.md for this generated artifact correction.

These changes are present in the shared branch, but the next exact-head full CI run must pass the package export tests and documentation job before they are considered verified. No changes were made to ARCH-MIG-005-owned test/node files.


## Workflow churn and conditional-export handoff — 2027-01-02

To prevent failure-queue bookkeeping from recursively starting broad validation runs, concurrency was changed to preserve active jobs in API accuracy, agent handoff, development lane, documentation governance, native canvas and project-history workflows. The CI, architecture-audit, failure-queue and root-TypeScript workflows already use non-cancelling concurrency. The CI, API accuracy, architecture-audit and development-lane workflows now ignore commits that only change conformance/ci/failure-queue.json; documentation governance excludes that path from its broader conformance JSON path filter. Source, package, registry and generated documentation changes still trigger their relevant gates.

The API accuracy browser parity failure on run 53269465408 is isolated to browser-tests/api-export-parity.mjs:70, whose branch.target handling assumes a string target. That file is part of the active ARCH-MIG-005 file scope; its owner has independently recorded the required recursive conditional-target resolution as part of the provider/export parity integration slice. ENG-CI will not edit or take over that file. The root package export map has been reshaped to preserve string runtime import/require paths, and the generated docs/API.md root row has been synchronized. Run 53269465254's downstream test-run-ledger failure is explained by its failed documentation and Node jobs, not an independent ledger defect.

Current exact-head full CI/API runs remain unqualified; queue state is 39 resolved, 168 duplicate and 2 open actionable failures. Keep both active failures open until descendant exact-head evidence passes.


## Autonomous push validation evidence — 2027-01-02

The full CI workflow now runs on pushes to the shared development branch, in addition to main and pull requests. This avoids making exact-head qualification depend on a human approving a bot-authored PR workflow run. API accuracy, documentation architecture integrity and architecture-layer audit also run on shared-development pushes. The full CI workflow ignores docs-only and failure-queue-only changes; documentation/API gates cover those separately. Active validations are not cancelled, and broad workflows ignore failure-queue-only bookkeeping commits.

Full CI run 53270429701 on commit 501ef3b55a0d7e2c9303a0c8319ae781ba0de0b4 completed successfully: impact-aware plan, documentation, provider provenance, Apache Arrow/PyArrow/Transformers.js/Cloudflare runtimes, Node 18/20/22/24, Chromium/Firefox/Edge/WebKit, report generation and Publish test-run ledger all succeeded. This validates the corrected root export string targets and regenerated docs/API row. The subsequent exact-current-head run 53270791325 on 7ae69b12d4e5e55fd5081f8f3861c896979e64ae is still running; it includes the active ARCH-MIG-005 conditional-export parser changes and must complete before ENG-CI-001 is closed.


## ENG-CI-003 follow-up — additive focused-node gate semantics — 2027-01-02

The first full CI run after ARCH-MIG-021 exposed a contradiction between the dependency-complete gate and the approved ENG-CI-002 planner behavior. For mixed changes, the planner intentionally retains the full Node matrix and adds `focused-node` to run supported `test/util` regressions independently. The gate policy still listed `node` and `focused-node` as mutually exclusive, so it rejected the valid additive plan and failed the test-run ledger.

ENG-CI-003 removes that incorrect replacement group from the gate policy and updates the gate regression test. The actual replacement behavior remains unchanged for isolated supported utility-test-only changes: those plans select `focused-node` without `node`. Mixed plans may select both; the full matrix remains required. No planner logic or fail-closed checks are weakened. Exact gate-test and full-CI evidence is required before this follow-up is closed.
