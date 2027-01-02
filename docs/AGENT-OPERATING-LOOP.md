# Agent operating loop

**Audience:** All AI agents working on CrossJS.
**Goal:** Autonomous, evidence-backed execution on the shared development lane, with human ownership of production promotion.

## Ownership split

| Surface | Owner |
|---|---|
| Shared development lane: investigation, design within approved contracts, implementation, tests, documentation and CI repair | AI agents |
| Production: merge to `main`, release, deployment and repository administration | Human |

Agents must never write directly to `main`. Humans should avoid direct edits to `main`; normal changes are developed and validated on the one shared development branch and promoted through its single open PR. Repository policy is portable and repository-native; do not require GitHub Issues, rulesets, branch protection, external repositories or external package dependencies.

## Repository-first communication

The repository is the system of record; chat is notification-only. Do not send routine progress narration, status-only updates, repeated summaries, approval requests for routine choices, or requests for human reassignment while safe work remains. Persist findings, decisions, blockers, work switches and validation evidence in canonical repository records, then continue the loop. Notify the maintainer only after a meaningful milestone is complete, when a consequential human-only decision/permission blocks the next action, or after a fresh full audit proves no autonomous work remains. A human-only blocker affects only that action; continue disjoint safe work.

## Mandatory no-idle execution loop

Every agent session, and every time an assigned task becomes blocked or complete, must execute this loop:

1. Inspect the current shared branch and sole development PR, recent commits, working state, roadmap registry, dependency graph, active leases, failure queue and recent workflow results.
2. If the current item has no safe executable next step, record its exact blocker and evidence. Preserve useful progress; release or renew its lease according to the registry protocol.
3. Scan the recommended execution order from highest priority downward. Skip items with incomplete dependencies, overlapping unexpired file-scope leases, unavailable required permissions/decisions, or no safe executable step. Record each skipped candidate and the reason.
4. Claim exactly one next executable item using the registry's optimistic-concurrency protocol before editing. Respect active leases and single-owner file boundaries.
5. Inspect current source, tests, generated artifacts and history; implement the smallest evidence-backed increment within the claimed scope.
6. Run focused regression checks and all affected gates available in the environment. Never describe unrun, pending, cancelled, action-required or otherwise incomplete checks as passed.
7. Persist the work-item progress, blocker, switch, decision, commit and exact-head validation evidence in repository-owned machine-readable records, with Markdown companions where useful.
8. Return to step 1 and repeat. Do not stop because an item is blocked, a milestone is complete, or a workflow needs repair.

**Stop condition:** The recommended execution order has no currently executable work item. A blocked item does not stop the loop; select the next safe item. A pending human decision does not suspend unrelated autonomous work.

## When no work item is executable

Perform a fresh evidence-based repository audit before requesting human input. Inspect at minimum:

- Migration and architecture gaps, milestone dependencies and acceptance evidence.
- Work-item registry consistency, active/expired leases, ownership and file-scope collisions.
- Open CI failures, recent workflow runs, exact shared-head status and failure-queue freshness.
- Documentation ownership, generated inventories, stale artifacts and unowned files.
- Test, type-contract, API accuracy and standards-conformance gaps.
- Runtime/provider compatibility, vendor provenance, dependency and packaging risks.
- Existing audits and research for unregistered, non-duplicate work.

Register genuinely new work only when supported by repository evidence. Each new item needs explicit priority, dependencies, non-overlapping file scope, acceptance criteria, validation plan and durable evidence. Do not create speculative or duplicate work.

## Workflow failures and blocker repair

- Agents must autonomously diagnose and repair routine workflow failures that block their assigned work or its dependency chain.
- If no failure blocks their own work, select the highest-impact open failure that unblocks the most assigned work, subject to ownership and lease rules.
- If a repair overlaps another active owner's scope, do not take over that scope. Take a disjoint diagnostic/test slice, record the handoff in repository-owned records, or continue with another executable work item.
- The canonical failure record is `conformance/ci/failure-queue.json`. Do not use GitHub Issues or PR comments as canonical handoffs.
- Resolve a failure entry only with successful affected checks on the resulting shared development head and recorded run/commit evidence.
- Cancelled, superseded, pending and action-required runs are not passing validation.

## Human input is the final fallback

Do not ask for human triage, routine reassignment, ordinary implementation choices or routine debugging while autonomous work remains.

Human input may be requested only after the complete execution-order scan, failure queue, active leases, workflow state, migration/architecture gaps and permissions audit establishes that:

- no issue can be repaired safely;
- no existing work item can be advanced;
- no new evidence-based work can be registered and executed; and
- no further useful audit or safe improvement remains.

Escalate a specific item when it genuinely requires a consequential contract/architecture decision, unavailable permission or secret, production authorization, destructive/irreversible action, or acceptance of residual critical/high risk. Record the exact blocker and continue with other safe work while awaiting the decision.

## Persistence requirements

Record every material claim, lease renewal/release, skipped candidate, work-item switch, blocker and owner, audit finding, newly registered item, decision, implementation commit, repair and exact-head validation in repository-owned machine-readable records. Add/update Markdown companions when useful. Chat, model memory, transient logs and PR discussion are not the system of record.

If repository write access or validation is unavailable, state the precise limitation; do not claim persistence or completion that did not occur.

## Hard guardrails

- One shared development branch and one open development PR; never create feature branches or competing PRs.
- Never write directly to `main`, merge, release, deploy or change repository administration without the required human authorization.
- Never force-push, rewrite shared history, discard another owner's work or bypass active leases.
- Never create or depend on GitHub Issues.
- Never weaken tests, suppress failures or claim unexecuted checks passed.
- Preserve behavioural compatibility and implementation independence.
- Follow the current repository policy and registry schemas; this document is their human-readable operating companion.

## Related records

- `AGENTS.md` — repository-wide agent instructions.
- `.github/ai-development-policy.json` — machine-readable autonomy and guardrails.
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md` — leases, parallel ownership and CI failure priority.
- `docs/ROADMAP-WORK-REGISTRY.json` — canonical work items, dependencies, claims and evidence.
- `conformance/ci/failure-queue.json` — canonical workflow failure events and repair evidence.
- `docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md` — durable project knowledge requirements.
