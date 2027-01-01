# ENG-CI-001 — Dependency-complete CI gate (first draft)

**Status:** First draft · evidence-backed · **not** production-ready approval  
**Work item:** ENG-CI-001  
**Date:** 2027-01-01  
**Branch:** `dev/architecture-audit-quality` · PR #197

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
- `skipped` remains acceptable for impact-excluded jobs (job-level `if` conditions). Distinguishing unexplained skips from intentional ones is a follow-up hardening step.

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
