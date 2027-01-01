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

Immediately after the current documentation integration milestone (`ECO-CONTRACT-003`) is complete, the next task is `ECO-CONTRACT-REVIEW-001`: a complete review of every file in `drafts/session-33a1e866/ecosystem-contract/` on `main`. This review must cover the proposal, JSON schema/record, TypeScript contract, generator, and all tests. It must trace material requirements into the adopted CrossJS contract and architecture, record accepted/modified/deferred/rejected/unresolved dispositions, and explain every reservation with a concrete alternative. It must produce synchronized Markdown and machine-readable review records. It is explicitly ordered before the RAPIDS profile, conformance, composition and provider milestones; it must not be postponed behind implementation work.
