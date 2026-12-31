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
| F-ARCH-017 — Arrow BigInt export range validation | [CI run 53037867988](https://github.com/jslegers/crossjs/actions/runs/53037867988), commit `f3c91f16a6910dc2f874586cbf38208c1835b851` | PASS | Full CI matrix, including Node, browser, Apache Arrow JS, PyArrow, documentation and ledger publication jobs, completed successfully for this exact SHA. |
| F-ARCH-018 — Arrow integer descriptor validation | [CI run 53037867988](https://github.com/jslegers/crossjs/actions/runs/53037867988), commit `f3c91f16a6910dc2f874586cbf38208c1835b851` | PASS | Full CI matrix, including Node, browser, Apache Arrow JS, PyArrow, documentation and ledger publication jobs, completed successfully for this exact SHA. |
| F-ARCH-019 — Arrow timestamp boundary and semantic coverage | Pending CI for final milestone commit | NOT RUN at authoring time | Added ESM/CJS cases for Date min/max, nulls, unsupported microsecond/timezone metadata and out-of-Date-range payloads. No runtime defect claimed. |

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

