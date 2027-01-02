# Multi-Agent Concurrency Operating Model — Initial Findings and Next Steps

**Date:** 2027-01-02  
**Status:** Initial policy and architecture review; recommendations are not yet adopted implementation changes  
**Repository:** `jslegers/crossjs`  
**Reviewed ref:** `dev/architecture-audit-quality` (14 commits ahead of `main`, 0 behind at time of review)  
**Related PR:** #218

## 1. Purpose

Record the multi-agent operating-model discussion and identify the next safe steps toward supporting a swarm of at least ten concurrent human or AI contributors. This record exists so the rationale, constraints and unresolved design questions remain available to future contributors without requiring this chat.

The governing objective is not merely to permit parallel execution. CrossJS must prevent independent contributors from blocking one another unnecessarily, losing work, overwriting unintegrated changes or silently invalidating another contributor's assumptions.

## 2. Architectural requirement already adopted

Section 10 of `docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md` establishes multi-agent concurrency as a first-class migration requirement. It requires a path to at least ten concurrent contributors, isolated workspaces, durable coordination, controlled integration, conflict detection/recovery and a repeatable ten-contributor acceptance test.

Migration and repository portability remain the highest-priority architectural workstream. That priority must not impose a repository-wide freeze: independent audits, research, reviews, documentation and experiments must continue in parallel, recording their base ref/commit, assumptions and migration-sensitive dependencies.

This document elaborates the operating model and records the policy conflict discovered during follow-up inspection. It does not claim that ten-agent concurrency is already implemented or validated.

## 3. Initial operating-model recommendation

Use four distinct concerns:

1. **Canonical shared knowledge:** repository-backed policies, architecture, decisions, audits, research, registries and evidence. Chat is not the canonical record.
2. **Isolated execution:** each contributor's mutable working state is isolated so independent experiments and changes cannot overwrite one another.
3. **Durable coordination:** task ownership, scope, dependencies, affected interfaces, status, artifacts and handoff conditions are discoverable from repository-backed records. Claims should be narrow and time-bounded, not indefinite locks.
4. **Controlled integration:** changes are integrated through reviewable commits and the development-first process. Conflicts are resolved at integration boundaries, and production promotion remains human-controlled.

Append-oriented or independently authored research artifacts should be preferred where multiple contributors might otherwise edit the same document. Consolidation should be a separate, reviewable activity.

## 4. Important policy contradiction discovered

The current repository instructions do not yet permit the proposed isolated branch workflow:

- `AGENTS.md` says agents must use only the shared development branch and must never create a feature branch, worktree branch, fork PR or competing PR.
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md` mandates exactly two remote branches (`main` and `dev/architecture-audit-quality`), one development PR and serial integration on the shared branch. It allows local scratch worktrees only if they do not create or push another remote branch.
- The development-first policy requires one authoritative development integration lane and prohibits agent writes to `main`.

Therefore, the earlier suggestion to immediately permit agent-specific branches is **not an approved change** and cannot be implemented unilaterally without reconciling the existing policies, workflows and hosting enforcement. The existing strict single-remote-branch policy remains the current instruction until a reviewed replacement is adopted.

This is a genuine architecture decision to resolve, not a reason to ignore existing controls. The concurrency design must distinguish isolated working state from remote integration topology. Candidate approaches to investigate include separate clones/workspaces with patch or commit handoff, detached workspaces with a controlled integration service, or narrowly scoped ephemeral branches with revised ruleset/workflow enforcement. No candidate is selected by this record.

## 5. Recommended next steps

### P0 — Reconcile the operating model before changing branch rules

Produce a design decision that answers:

- What exact isolation primitive is supported (separate clone, worktree, container, ephemeral branch, patch queue or another mechanism)?
- Can multiple contributors safely work from the same development snapshot without sharing a mutable checkout?
- How are changes transferred to the one authoritative development integration lane?
- How are concurrent writes serialized only at the integration boundary, without serializing research and experiments?
- How are task claims, ownership, leases, dependencies and abandoned work represented durably?
- What happens when two contributors edit the same file or change the same interface?
- What permissions and GitHub ruleset changes are actually required?
- How does the model survive a fork and fresh-history reconstruction?

Do not loosen branch restrictions or alter repository settings until this decision is reviewed and its enforcement implications are understood.

### P0 — Continue migration research and independent work in parallel

The migration agent's work should remain the highest-priority architecture stream, but independent audits, research, documentation and experiments should proceed in isolated environments. Each record must identify its base ref/commit and migration-sensitive assumptions.

### P1 — Define and run a ten-contributor pilot

Use a disposable repository/workspace. Include independent research and documentation, isolated implementation, deliberately overlapping changes, interrupted/abandoned work and integration. Measure whether contributors can proceed concurrently, whether work is retained, whether conflicts are detected and whether integration preserves evidence and provenance.

### P1 — Establish durable task coordination

Review the existing `docs/ROADMAP-WORK-REGISTRY.json` lease model and failure queue. Determine whether they can represent general research/audit tasks, workspace identity, dependency edges and integration state without turning file scopes into broad locks. Avoid creating a parallel registry if an existing canonical one can be extended through its ownership process.

### P1 — Reconcile documentation and machine enforcement

Once the design is accepted, update `AGENTS.md`, `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md`, development-lane workflows, machine-readable policy and applicable GitHub rulesets together. Written permission without compatible automation—or automation that contradicts the written policy—is not an acceptable end state.

## 6. Ten-contributor pilot acceptance evidence

The pilot should demonstrate:

1. At least ten contributors can make progress concurrently from a documented baseline.
2. No contributor shares a mutable working directory with another.
3. Independent research and audit records can be persisted without a shared-document write bottleneck.
4. One contributor cannot overwrite another's unintegrated changes.
5. Deliberate overlaps are detected and routed to targeted resolution.
6. Abandoned/interrupted work and its evidence can be recovered.
7. Ownership, dependencies, base refs and integration status are discoverable without chat history.
8. The result can be reconstructed in a fresh-history destination.
9. Development-first promotion remains intact and no AI contributor can write directly to `main`.

Record test setup, commands/automation, results, failures, limitations and exact tested refs. Until these results exist, report the capability as unverified.

## 7. Scope and limitations

This is a desk review of the current tracked instructions and the preceding design discussion. It is not a full workflow/ruleset audit, implementation, concurrency experiment or proof of enforcement. No branch rules, GitHub settings, workflows or permissions were changed as part of this record.

The review observed that the current single-branch model intentionally serializes integration and uses registry leases/file scopes for coordination. Whether those mechanisms can scale to the requested swarm without blocking independent work requires an experiment and a coherent end-to-end design.

## 8. Related records

- `docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md`, especially section 10 — mandatory concurrency and migration requirement.
- `AGENTS.md` — current agent instructions, including the shared-branch restriction.
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md` — current single-branch and parallel-agent policy.
- `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md` — development-first lifecycle and production authority.
- `docs/OWNERSHIP-AND-ROLES.md` — human and agent responsibilities.
- `docs/ROADMAP-WORK-REGISTRY.json` — existing work claims and coordination state.
- `docs/audits/REPOSITORY-PORTABILITY-AUDIT-2027-01-02.md` — portability and fresh-history audit.
