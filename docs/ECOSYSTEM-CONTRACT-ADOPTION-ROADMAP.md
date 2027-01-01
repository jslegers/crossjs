# Ecosystem compatibility contract adoption roadmap

**Status:** Proposed roadmap addendum. It is subordinate to the [core architecture](CORE-ARCHITECTURE.md), the [ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md), and the [architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md). It does not replace the shared work registry or claim that any milestone is complete.

**Machine-readable record:** [`conformance/ecosystem-contract-roadmap.json`](../conformance/ecosystem-contract-roadmap.json)  
**Contract:** [Ecosystem compatibility contract](ECOSYSTEM-COMPATIBILITY-CONTRACT.md)

## Delivery principles

- Work in small, evidence-producing slices; do not require a complete speculative framework before the first executable validator.
- Keep this work on the existing shared development branch and PR. Do not create a feature branch or a second development PR.
- Claim work through the shared registry before editing files covered by another active lease. This addendum is not permission to bypass file-scope coordination.
- Preserve the six-layer architecture and existing public exports. No physical source-tree move or public API change is implied.
- Treat target profiles and generated documentation as proposed until their source records, tests and documentation ownership are registered.
- Escalate legal, licensing, security, destructive-action, permission and consequential public-contract questions before proceeding.

## Milestones

| ID | Milestone | Dependencies | Exit evidence |
|---|---|---|---|
| ECO-CONTRACT-001 | Reconcile schema and claim vocabulary | Core architecture; contract design procedure | Reviewed schema, field definitions, claim/evidence matrix, explicit open questions and decision record |
| ECO-CONTRACT-002 | Harden runtime validator and TypeScript contract | 001; repository-pinned tooling | Positive/negative tests for dangling references, layer graph, claim states, fixture integrity, platform scope, lifecycle and source provenance; compiler/typecheck passes |
| ECO-CONTRACT-003 | Register generated documentation | 001–002; documentation architecture | Canonical source/output ownership, deterministic generator, drift check, documentation registry entry and tests |
| ECO-PROFILE-001 | Create pinned RAPIDS/cuDF research profile | 001–003; foundation/data/Arrow contracts | Exact versions/commits, platform matrix, scoped public API/type map, reproducible observations, explicit exclusions |
| ECO-CONFORMANCE-001 | Implement narrow CPU-side cuDF/Arrow conformance slice | ECO-PROFILE-001; domain table/series and interoperability contracts | Differential fixtures for selected operations, null/NaN, dtype, order, errors, mutation/copy and interchange; bounded claims |
| ECO-COMPOSE-001 | Compose a cross-domain vector-to-inference workflow | Stable GIS, array/table, CRS and inference slices | End-to-end tests with independent semantic attribution, stable feature identity/order, explicit CRS/dtype/null policy and deterministic CPU inference |
| ECO-PROVIDER-001 | Evaluate optional RAPIDS/CUDA provider integration | CPU conformance; env/provider lifecycle contracts | Capability matrix, lifecycle/error/fallback tests and end-to-end benchmarks including transfer/setup costs; no mandatory native dependency |

## Sequencing and boundaries

The initial executable work should be the schema/validator, not an implementation of a broad ecosystem facade. The first target profile should be narrow and pinned. A CPU-only CrossJS implementation is the baseline; GPU/provider evaluation comes later and cannot redefine domain semantics.

The original vector-to-inference pilot is retained as a useful composition milestone, but not as the first conformance pilot. Starting with that entire workflow would combine several independent upstream contracts and make failures difficult to localize. The cuDF/Arrow slice provides a smaller first vertical slice; later composition can reuse its validated data/interchange contracts.

The RAPIDS candidate's low-confidence scores are not a cross-ecosystem ranking. Reassess priorities only after applying a common rubric to all candidates.

## Governance and completion

Before a milestone starts, its exact file scope and dependencies must be checked against the current work registry and active leases. The shared registry remains the authoritative source for assignment, owner, lease, status and completion evidence; this addendum is a proposed sequence, not a parallel registry.

A milestone is complete only when its exit evidence is linked, tests pass on the current PR head, generated artifacts are current, and any decision changes are recorded in both human-readable and machine-readable form. Passing a validator does not establish upstream compatibility; compatibility claims remain bounded to the tested version, platform and surface.

## Mandatory immediate follow-on: full source-draft review

<badge color="success">Completed — static review</badge>

The required immediate follow-on, `ECO-CONTRACT-REVIEW-001`, has been completed. All seven files in `drafts/session-33a1e866/ecosystem-contract/` were read in full from `main@9da03de46fd0f42472e78da33de65b70e48383d2`.

- [Full human-readable review](ECOSYSTEM-CONTRACT-FULL-REVIEW.md)
- [Machine-readable review record](../conformance/ecosystem-contract-full-review.json)

The review records 16 findings, concrete alternatives, accepted/modified/deferred/rejected dispositions and six unresolved design questions. The source-draft generator tests, profile-validator tests and TypeScript compilation were inspected but **not executed**; the review does not claim they passed.

**Sequencing clarification:** The shared work-registry item `ECO-CONTRACT-003` is complete for documentation ownership integration. The broader roadmap milestone `ECO-CONTRACT-003` remains proposed until `ECO-CONTRACT-001` and `ECO-CONTRACT-002` are completed. The next implementation gate is therefore schema/claim reconciliation, followed by validator and TypeScript hardening—not a RAPIDS profile or provider implementation.
