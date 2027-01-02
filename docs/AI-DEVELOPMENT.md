# AI-first development workflow

This document defines how AI coding agents and maintainers execute normal CrossJS development. The root [`AGENTS.md`](../AGENTS.md) contains operational instructions; [`.github/ai-development-policy.json`](../.github/ai-development-policy.json) is the machine-readable task contract and Definition of Done.

## Goals

- Make AI agents responsible for routine repository investigation, planning, implementation, testing, documentation, and repair.
- Reduce human involvement in routine coding, review, and bug fixing.
- Preserve correctness through independent verification and executable evidence.
- Keep all work on the one shared development branch and at most one open PR required by [`CONTRIBUTING.md`](../CONTRIBUTING.md).
- Escalate to a human only for consequential ambiguity, architectural/public API decisions, permission boundaries, residual high risk, or release authorization.

## Human–AI iterative delivery protocol

Follow [HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md) for all roadmap and architecture work. The default sequence is: (1) document unambiguous, dependency-linked milestones; (2) implement a meaningful executable first draft; (3) defer ordinary human review until that draft and initial evidence exist; (4) record a structured, evidence-based decision brief in repository-owned records; and (5) iterate autonomously until technical acceptance criteria are met. Human dialogue is event-driven and required only for consequential decisions or explicit production/promotion gates—not a routine pause after each milestone. When uncertain between pure-JavaScript designs, implement independent alternatives behind one interface and compare them using identical smoke, differential, workload and interoperability tests. Escalate before the first draft only for legal, safety, security, permission, irreversible or consequential public-contract decisions. This protocol never authorizes merge, release or deployment.

Record consequential decisions in the linked Markdown and JSON decision logs. Preserve provisional status and revisit triggers; implementation evidence may supersede an earlier proposal. Use the A–F protocol for ecosystem compatibility work.

## Standard task lifecycle

### 1. Specify

Before editing, create or identify a task specification containing the problem, intended outcome, scope, non-goals, observable acceptance criteria, affected platforms, compatibility constraints, test plan, and risk level. Use the JSON policy as the authoritative list of required fields.

The agent should first inspect the repository and existing behavior. It may resolve ordinary omissions from source, tests, documentation, and established conventions. It must not invent consequential requirements. If an ambiguity changes public behavior or risk and cannot be resolved from repository evidence, ask one focused question before proceeding.

### 2. Inspect and plan

Read the root `AGENTS.md`, `CONTRIBUTING.md`, [ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md), relevant architecture/compatibility documents, canonical implementation, adjacent tests, package exports, and declarations as applicable. Inspect the active shared branch and PR before editing.

Produce a short implementation plan internally or in the task/PR notes. Identify affected CommonJS, ESM, Node, browser, type, generated, and documentation surfaces. Keep the patch focused.

### 3. Implement

The implementation agent owns routine coding and bug fixes. It should:
- Follow the existing architecture and preserve public contracts.
- Add regression tests alongside behavior changes.
- Update declarations, export maps, feature registries, inventories, traceability and documentation when relevant.
- Avoid unnecessary dependencies and unrelated refactors.
- Commit focused changes to the existing shared development branch only.

### 4. Verify

Run the narrowest relevant tests while iterating. Before declaring completion, run all applicable Definition of Done checks. For cross-cutting changes, run the full `npm test` suite when the environment permits.

Validation evidence must identify the exact command and one of: `passed`, `failed`, `skipped`, `not_run`, `unavailable`, or `flaky`. A skipped, unavailable, flaky, or unexecuted check is not a pass. Inspect generated diffs and retain only reproducible, intended artifacts.

### 5. Independently review

A reviewer distinct from the implementation pass checks the task specification and diff for:
- Acceptance criteria and scope.
- Correctness, edge cases, and regressions.
- Runtime/platform and CommonJS/ESM parity.
- Public API, types, exports, and compatibility claims.
- Test quality and missing coverage.
- Security, dependencies, and unintended side effects.
- Documentation accuracy.

Findings include severity, affected file/line, impact, and a concrete fix. Critical and high findings block completion. Until a dedicated automated reviewer workflow is implemented, record this as an agent-assisted review—not as a GitHub approval or enforced status check.

### 6. Repair and continue

Return findings and failed checks to the implementation agent. It fixes the issue, reruns the failed and affected regression checks, and obtains a fresh independent review where available. Bound repeated attempts on the same repair to three iterations; if the same issue remains unresolved, record the blocker and residual risk, then continue with another safe, disjoint work item or audit. Escalate only the affected action when a consequential decision is needed, required permissions are unavailable, high-severity findings remain, or the validation environment cannot establish safety. Do not stop the overall execution loop while other safe work remains.

### 7. Report and integrate

The task completion report and PR description must state:
- What changed and why.
- Acceptance criteria status.
- Exact commands and results.
- Independent review findings and disposition.
- Checks not run and why.
- Remaining risks and assumptions.
- Commit(s) added to the shared branch and existing PR.

Do not merge, release, deploy, change repository settings, or grant permissions without explicit authorization.

## Definition of Done

A task is complete only when all applicable gates in the machine-readable policy are satisfied: scope and acceptance criteria, architecture fit, regression tests, relevant passing checks, platform/API/type/traceability updates where applicable, reproducible generated artifacts, security assessment, independent review, no unresolved critical/high findings, and recorded PR evidence.

The policy defines required checks and their applicability. It is not yet a CI workflow and does not by itself enforce GitHub merge rules. Automated test gates already present in the repository remain authoritative for the checks they execute; the independent AI review and repair loop are the next automation milestone.

## Human involvement and communication

The repository is the system of record; chat is a notification surface, not a work log. Do not send routine progress narration, status-only updates, repeated summaries, permission-seeking prompts, or requests for reassignment while safe autonomous work remains. Persist findings, decisions, blockers, work switches and validation evidence in repository-owned records first, then continue working. Notify the maintainer only for a meaningful completed milestone, a consequential human-only decision/permission, or after a fresh full audit proves no autonomous work remains.

Humans should not be asked to perform routine implementation, test authoring, lint repair, documentation updates, ordinary regression fixes, work selection, or routine design review. Escalate only for:
- Requirements that remain materially ambiguous after repository inspection.
- Breaking API, compatibility, or architecture decisions.
- Critical/high residual risk or untrustworthy verification.
- Secrets, elevated permissions, repository administration, or external side effects.
- Production release/deployment authorization.

The intent is minimal human intervention, not removal of accountable ownership.
## Current AI quality-assurance mode

Copilot-dependent AI review and CI-diagnosis workflows are disabled. Deterministic CI remains authoritative for automated checks. When useful, a separate ChatGPT-assisted pass may inspect the diff or diagnose failed logs manually; record the exact evidence and findings in the PR discussion. This is not an automated workflow, a GitHub approval, or a required status check. Do not claim that a manual review occurred unless it was actually performed.

Autonomous code repair and repository writes by an AI review/diagnosis workflow are not enabled. The normal development agent may make routine changes on the shared branch within the repository's task, permission and approval policies. Never expose repository-write credentials to untrusted pull-request code.

## Configurable autonomy policy

The machine-readable autonomy settings live in `.github/ai-development-policy.json`. They describe the operating envelope for the development agent; they do not grant GitHub permissions or override platform/tool authorization.

The initial policy is **L2 — Proactive**, with bounded scope and low risk tolerance:

- The agent may select and start the next dependency-ready roadmap task, investigate issues, implement routine fixes, add regression coverage, update documentation and repair ordinary test failures.
- Work stays on the canonical shared development branch and the existing development PR.
- Validation remains strict: incomplete, skipped, unavailable or unexecuted checks are never reported as passing.
- Automatic repair is bounded to three iterations. Consequential ambiguity, unresolved high risk, unavailable permissions and unapproved public-contract or architecture breaks require escalation.
- Merge, release, deployment, breaking public API changes, security-policy changes, repository administration and irreversible external side effects require explicit maintainer approval.

### Adaptive tuning

At each milestone, review the decisions made independently, their evidence, scope/risk calibration, verification effectiveness and repair-loop outcomes. The agent may recommend policy adjustments, but changes to autonomy permissions or thresholds require maintainer approval. This keeps the policy adjustable without silently increasing the agent's authority.

The numeric level is an operating convention, not a technical security boundary. Actual actions remain limited by available tools, repository permissions and the explicit approval gates above.
