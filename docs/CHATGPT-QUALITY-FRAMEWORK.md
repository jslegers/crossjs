# CrossJS quality framework for ChatGPT-led development

**Status:** Working quality contract  
**Applies to:** dev/architecture-audit-quality and the single development PR #195

## 1. Quality principles

1. Inspect implementation, generated-file ownership, package exports, declarations, tests and documentation before changing code.
2. Preserve package subpaths, CJS/ESM behavior, browser/Node conditions, data ownership and error behavior as public contracts.
3. Prefer the smallest coherent change and avoid unrelated refactors.
4. Test invariants and edge cases, not only happy-path examples.
5. Separate static checks, type compilation, focused tests, runtime matrices, external fixtures and benchmarks.
6. Regenerate generated artifacts through their owning scripts.
7. Make assumptions, unsupported environments and incomplete inspection visible.
8. Keep all normal changes on the one shared development branch and PR #195.

## 2. Risk classification

| Level | Examples | Minimum review |
|---|---|---|
| R0 — Documentation-only | Non-normative clarification | Fact/link check; generated-doc check if applicable |
| R1 — Local implementation | Isolated helper behavior | Focused regression tests, lint, relevant API checks |
| R2 — Public contract | Export, type, data semantics, errors, serialization, CJS/ESM | Focused tests in both module systems, type/API/traceability checks, independent review |
| R3 — Platform/security/runtime | Node/Web boundaries, workers, native addons, crypto, transfer | R2 plus named runtime/browser matrix and security/compatibility review |
| R4 — Architecture/release | Package layout, dependency direction, broad API/build changes | R3 plus migration plan, full suite, relevant benchmark/fixture and human approval |

If a task crosses levels, use the highest applicable level.

## 3. Required task record

Every non-trivial task should state:
- Problem and user-visible impact.
- Evidence: exact paths, symbols, tests and observed behavior.
- Current contract and compatibility constraints.
- Proposed change and alternatives rejected.
- Falsifiable acceptance criteria.
- Risk level and required verification.
- Generated files and documentation affected.
- Rollback or migration considerations for public-contract changes.

## 4. Verification evidence

| Evidence | Can establish | Cannot establish alone |
|---|---|---|
| Source/package inspection | Declared structure and implementation paths | Correct runtime behavior |
| Static audit | Target existence, mappings, symbol inventories | Semantic correctness or complete coverage |
| TypeScript compilation | Tested declaration/fixture compatibility | Runtime behavior or complete API parity |
| Focused tests | Assertions exercised by those tests | Untested edge cases or other runtimes |
| Node/browser matrix | Behavior in named environments | Every version, device or platform |
| Independent fixtures | Interoperability for represented cases | Full ecosystem/API compatibility |
| Benchmarks | Measured workload and host performance | General superiority or unrelated workloads |

## 5. Standard verification commands

Select commands by change scope; do not run the full suite reflexively for a prose-only edit.

- Syntax: npm run lint
- Generated artifacts and docs: npm run test:generated
- Public API: npm run test:api
- Audit integrity, traceability, export/declaration parity and TypeScript contracts: npm run test:traceability
- Type contracts: npm run test:types
- Utility behavior: npm run test:util
- Node behavior: npm run test:node and, where relevant, npm run test:node-parity
- ESM graph: npm run test:esm
- Web behavior: npm run test:web; browser matrix where platform-specific behavior changes
- Full regression: npm test

These are repository commands, not claims that they were run or passed. Report the exact command and outcome.

## 6. Review checklist

### Architecture
- Does the change belong in the correct component (es, node, web or util)?
- Does it reuse canonical utilities rather than duplicate logic?
- Are dependency direction and optional/platform boundaries preserved?
- Are imports side-effect-free unless explicitly documented?

### API and compatibility
- Are package export keys and conditional targets unchanged or intentionally updated?
- Are CJS, ESM, browser and Node surfaces consistent where required?
- Are declaration targets and TypeScript fixtures updated?
- Are errors, ordering, defaults and edge cases preserved?

### Data and memory
- Are dtype, shape, strides, offsets and alignment valid?
- Are copy/borrow/share/transfer semantics explicit?
- Are readonly guards and raw-memory escape hatches understood?
- Are null, missing and NaN kept distinct where required?
- Are resource lifetimes and device transfers accurately represented?

### Quality and security
- Are tests meaningful and deterministic?
- Are external inputs validated and untrusted logs/data treated as data?
- Are optional dependencies and unavailable runtimes handled honestly?
- Are generated files updated through their generators?
- Are performance claims backed by measurements?

## 7. Completion reporting

Use one state for every required check:

- **PASS** — command/test actually ran and succeeded.
- **FAIL** — command/test ran and failed; include the actionable error.
- **NOT RUN** — not executed; explain why when material.
- **NOT APPLICABLE** — irrelevant to the change; state why.

A task is done only when acceptance criteria are supported by evidence, required tests pass or exceptions are accepted, independent-review findings are resolved or recorded, documentation/generated artifacts are consistent, and the shared branch/PR rule is preserved.

## 8. Test-run ledger

Every milestone that changes source, tests, generated files or verification policy must be associated with the CI run for the exact resulting commit. The CI workflow publishes a test-run-ledger artifact and job summary containing the commit SHA, workflow run/attempt, event/ref, timestamp and result of each required CI job.

For milestone reporting:
- Link the run and record its exact head SHA.
- Report each relevant command or CI job as PASS, FAIL, NOT RUN or NOT APPLICABLE.
- Distinguish job-level success from individual steps configured with continue-on-error; inspect those step results before claiming they passed.
- A run on an earlier SHA does not verify later commits. The latest run must match the milestone's final commit.
- If CI is pending, cancelled, unavailable or blocked by permissions, say so and do not infer a result.
- Keep a concise milestone history in docs/TEST-RUN-LEDGER.md; the downloadable CI artifact is the detailed machine-readable run record.

The ledger is evidence, not a substitute for reading failing logs or checking whether the workflow exercised the changed behavior.

## 9. ChatGPT operating discipline

ChatGPT should act as architect, implementer, reviewer, QA analyst and technical writer, but should not claim independent verification merely because it reviewed its own output. For material changes, perform a distinct review pass against acceptance criteria and inspect the resulting diff. If a truly independent reviewer or runtime is unavailable, state that limitation.

Do not infer that a workflow is operational from YAML presence alone. Verify a live run. Do not describe blocked AI inference as successful. Do not enable repository-write automation without sandboxed patch review and explicit integration safeguards.
