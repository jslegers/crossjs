# Parallel agents and CI failure pickup

**Status:** Adopted project policy · 2027-01-02  
**Scope:** How multiple agents share one development lane, and how test/CI failures become first-class work before the next milestone.

## Audit summary (current state)

### What already works

| Mechanism | Role |
|-----------|------|
| Single shared branch + single open development PR | Serializes integration; forbids parallel feature branches/PRs (`.github/ai-development-policy.json`, development-lane workflow). |
| `docs/ROADMAP-WORK-REGISTRY.json` leases | Optimistic concurrency via blob SHA; TTL 90m; heartbeat 30m; non-overlapping `file_scope`; claim-before-edit. |
| Impact planner + test-run ledger | Explains which CI jobs ran; ledger records job-level results every run. |
| ENG-CI-001 dependency-complete gate | Fail-closed check that required jobs completed acceptably (first draft). |
| `ci-failure-diagnosis.prompt.yml` | Manual diagnostic prompt; logs treated as untrusted data. |

### Gaps this policy closes

1. **No durable failure event for agents** — CI failures stayed in Actions UI / manual ChatGPT diagnosis. Agents could claim the next roadmap item while the branch was red.
2. **No mandatory pre-claim failure check** — Lease protocol ordered dependency-ready available items, not open incidents.
3. **Repair loop is procedural, not queued** — `repairLoop` exists in policy but was not bound to a machine-readable queue other agents could pick up.
4. **Parallelism is file-scoped only** — Two agents on disjoint `file_scope` can still both ignore a red CI run caused by a third change.

## Parallel operation rules

1. **One integration lane** — All normal work lands on `dev/architecture-audit-quality` and the single open development PR into `main`.
2. **Claim before edit** — Fetch registry, retain blob SHA, claim one available item whose dependencies are done and whose `file_scope` does not overlap an active lease.
3. **Do not disturb active leases** — Respect unexpired claims (including ARCH-MIG-*/HIST-*/QA-* owners) unless the owner force-claim policy applies.
4. **Serialize branch writes** — Coordinate overlapping paths; never force-push the shared branch; preserve unrelated work.
5. **Evidence over assertion** — Do not mark milestones done without commands/results; never weaken tests to obtain green.

## CI / test failure pickup (mandatory)

### Trigger

Whenever a tracked workflow on the shared development PR concludes **failure** (or the dependency-complete gate fails), a **failure-queue event** is published:

- Machine-readable entry under `conformance/ci/failure-queue.json` (agents update claim/resolve state).
- Optional workflow artifact with a compact failure summary when available; the repository-owned queue remains authoritative.
- Workflow artifact with a compact failure summary when available.

Tracked workflows: `CI`, `Documentation architecture integrity`, `API accuracy`, `Architecture layer audit`, `Development lane policy`, `Agent handoff capability`, `Project history documentation`, `Native canvas`, and `Full WPT conformance`. The queue workflow ignores superseded runs whose PR head is no longer the current shared-development head and does not enqueue cancelled runs (cancellation is not a failure signal). Historical cancelled entries are classified as superseded/duplicate, never as passed or as actionable open failures.

The workflow writes only the machine-readable queue file to the configured shared development branch. It accepts same-repository runs only, uses non-force Git updates with bounded retries, and ignores the validation run triggered by its own bookkeeping commit to prevent recursive queue writes. It does not post PR comments or use issue APIs.

### Agent obligation

**Idle or blocked agents must autonomously unblock work; no human reassignment is required for routine repair.**

An agent is considered available for repair when it has no safe executable next step on its current assignment, or has completed its current task and is awaiting another. In either case it must:

1. Inspect the repository-owned failure queue, recent tracked workflow results for the shared development head, and the work registry's blocked items/dependency graph.
2. Prioritize failures that block its own assigned work or the dependencies of that work. If none do, claim the highest-priority open failure whose repair unblocks the most assigned work.
3. Claim one failure using the queue's optimistic-concurrency and lease rules before editing. If no queue entry exists for a confirmed blocking failure, create the machine-readable entry first.
4. Repair the failure within its authorized file scope. Respect active leases and single-owner file boundaries; if another agent owns an overlapping scope, arrange a durable handoff or take a disjoint diagnostic/test slice rather than editing its files.
5. Re-run affected tests and workflows on the shared development branch. Mark the entry resolved only when the exact resulting head has successful evidence for the affected jobs; record the run, commit, diagnosis and repair in repository-owned records.
6. If the repair needs unavailable secrets/permissions, a consequential maintainer decision or unsafe action, record the precise blocker and move to another safe blocker where possible. Do not wait for human intervention for ordinary diagnosis, implementation or validation.

Before claiming unrelated new roadmap work, agents must still inspect and drain applicable blocking failures. An unresolved failure may be left open only with a precise, durable reason why the current agent cannot safely repair it. Routine repair is agent-owned; this policy does not authorize scope violations, test weakening, writes to `main`, new branches/PRs, merges, releases, deployments or repository administration.

### Claim shape for a failure entry

```json
{
  "id": "CI-FAIL-<run_id>-<job>",
  "status": "claimed",
  "workflow": "CI",
  "run_id": 123,
  "run_url": "https://github.com/jslegers/crossjs/actions/runs/123",
  "head_sha": "…",
  "failed_jobs": ["node (22)", "documentation"],
  "summary": "short excerpt",
  "log_refs": ["…"],
  "lease": {
    "owner": "Grok",
    "session_id": "…",
    "claimed_at": "…",
    "expires_at": "…"
  }
}
```

### Priority relative to roadmap items

| Situation | Action |
|-----------|--------|
| Open CI failure on shared PR | Failure claim outranks new `available` roadmap items. |
| Failure only in optional/browser `continue-on-error` steps | Does not block milestone claims; still may be queued as low priority if logged. |
| Failure in documentation governance / inventory | Blocks doc-generating milestones; agents owning docs should pick up first. |
| Startup_failure (policy/event misconfiguration) | Treat as infra/policy incident; fix workflow or settings before feature work. |

## Non-goals

- Autonomous merge, release, or secret use.
- Silent overwrite of another agent’s lease or uncommitted work.
- Claiming the failure queue is “green” without a successful re-run.
- Expanding `pull_request_target` surface for convenience.

## Related artifacts

- `.github/ai-development-policy.json` — Definition of Done, repair loop, autonomy level.
- `docs/ROADMAP-WORK-REGISTRY.json` — milestone leases.
- `conformance/ci/failure-queue.json` — open test/CI failures.
- `.github/workflows/ci-failure-queue.yml` — publishes failure events.
- `.github/prompts/ci-failure-diagnosis.prompt.yml` — diagnostic prompt for log analysis.


## Strict single-branch rule — mandatory

The repository has exactly two permitted branch refs:

- `main` — production.
- `dev/architecture-audit-quality` — the **only** development/integration branch.

No other branch may be created or used for repository work. This includes branches named `migration/*`, `feature/*`, `fix/*`, `docs/*`, temporary branches, agent/session branches, and branches created only to stage a PR. Migration milestones, CI repairs, documentation, experiments intended for integration, and parallel-agent work all land serially on the shared development branch. Local scratch worktrees are acceptable only if they do not create or push another remote branch.

There is exactly one development PR: `dev/architecture-audit-quality` → `main`. Do not open PRs targeting the development branch or any other base. Do not open a second PR from the shared branch. After the shared PR is merged, the existing branch is reused; the ensure-development-PR workflow opens the next PR for that same branch.

### Automated enforcement

`.github/workflows/development-lane.yml` audits branch creation, deletion, every branch push, all PR targets, and the complete remote branch inventory. It fails when any branch other than `main` and `dev/architecture-audit-quality` exists, or when any open PR is outside the one shared development lane. A scheduled audit catches orphaned branches even if no push or PR event occurs.

**Important boundary:** repository-owned scripts, tests and workflows can detect and reject policy violations within the repository workflow, but repository contents alone cannot prevent an unrestricted remote writer from creating another branch or bypassing the procedure. CrossJS does not require GitHub rulesets, branch-protection settings or other host-side configuration; contributors must follow the portable repository policy.

If an unexpected branch appears, stop work on it, transfer any unique commits to the shared branch without rewriting unrelated history, close its PRs, and remove the redundant branch ref. Never leave a second branch as an alternative integration lane.


## No-idle / human-input gate (mandatory)

An agent must not stop, idle, or ask the maintainer for input while any safe, authorized, dependency-ready repository work remains executable. This rule applies even when the current assignment is blocked, validation is pending, a workflow is awaiting an external approval, or another agent owns an overlapping file scope. The agent must preserve the blocker and continue the execution-order loop using a disjoint work item or diagnostic slice.

Human input may be requested only after the agent has inspected the complete recommended execution order, current failure queue, active leases, workflow state, migration/architecture gaps and available repository permissions, and has durably recorded that **no issue can be repaired, no work item can be advanced, and no further evidence-based audit or safe improvement can be performed autonomously**. A human-only gate (for example workflow approval, secret, production promotion, consequential contract decision or repository administration) blocks only that action; it does not justify idling while other safe work exists.

Every switch and skipped candidate must include a concrete reason and be persisted in the canonical repository records. Never represent a queued, action-required, cancelled, skipped or unavailable check as passed. Resume the loop after each new commit or workflow result.

**Regression enforcement:** `test/scripts/agent-autonomy-policy.test.cjs` asserts the machine-readable no-idle gate, autonomous work-selection rules, and the matching `AGENTS.md` and policy-document requirements. The full per-Node coverage runner discovers every `*.test.cjs`/`*.test.mjs` file under `test/`, so this policy regression runs on each supported Node.js matrix job.

**Observed validation:** CI run [53287866810](https://github.com/jslegers/crossjs/actions/runs/53287866810) executed all three policy assertions successfully on Node.js 18, 20, 22 and 24. That enclosing run was not green: the independent release-status and vendor package-provenance checks failed, so this evidence validates the no-idle policy regression only, not the complete CI workflow.

## Autonomous execution-order continuation (mandatory)

The roadmap registry's recommended priority order is authoritative. A blocked or completed assignment is not a reason to idle while another safe item can proceed.

1. Inspect the work registry, dependency graph, active leases, repository-owned failure queue and recent workflow results for the current shared-development head.
2. If the current item is blocked, record the exact blocker and preserve its work/evidence. Then scan the recommended execution order and select the first item that is dependency-ready, has no conflicting unexpired file-scope lease, and can be advanced safely with available permissions and evidence.
3. Record why higher-priority candidates were skipped (dependency, lease/scope collision, unresolved decision, unavailable permission, unsafe action or validation limitation). Claim one item before editing. Never steal an active lease or overlap another owner's files.
4. Repeat the work-selection loop after each completion or blocker until no item in the recommended execution order is executable. Existing project priority decisions remain in force; do not promote unrelated work over a higher-priority workstream merely because it is easier.
5. If no item is executable, run a new repository audit across migration and architecture gaps, dependency/ownership graphs, stale leases, CI/failure queues, documentation/inventory ownership, test/conformance gaps, vendor/runtime provenance and incomplete acceptance evidence. Register new work only when supported by concrete repository evidence and include explicit dependencies, disjoint file scope, acceptance criteria, validation plan, priority and evidence. Check for duplicates first.
6. Minimize human involvement: complete routine diagnosis, implementation, testing, documentation, work selection and handoffs autonomously. If a particular item requires a consequential human decision, permission, secret or unsafe/irreversible action, record that blocker and continue with another safe item rather than waiting idle.
7. Log every claim, lease renewal/release, skipped candidate, switch, audit, finding, new item, blocker, decision, implementation commit and exact-head validation in repository-owned machine-readable records; maintain Markdown companions as appropriate. Chat, model memory, transient output and PR discussion are not canonical records.

This loop does not relax priority, dependency, ownership, validation, no-GitHub-Issues, single-branch, no-main-write or human-owned-promotion rules.


## Initial application record — 2027-01-02

- Shared development branch was reconciled with then-current `main` through merge commit `e8463628e805d544fdf31ab03b9a734c246d8742`; no force update or additional branch was used. The existing shared PR is #226.
- The recommended migration order selected `ARCH-MIG-005`: `ARCH-MIG-004` is complete, the previous lease expired, no scoped-file commits were found after 04:06:57Z, and no active implementation lease overlapped its env/test/type/documentation scope. The stale claim was reclaimed without discarding prior work or evidence.
- `ARCH-MIG-007` was skipped because active `ENG-CI-001` owns overlapping CI queue, documentation inventory and registry paths. `ARCH-MIG-015` was skipped because its workflow/package/vendor/test scope overlaps active `ENG-CI-001` and `VENDOR-STAGING-RECONCILE-001` leases. `ARCH-MIG-006` depends on the selected item. Unrelated available TypeScript/architecture items were not promoted ahead of the repository's explicit migration priority.
- No new work item was needed because an executable migration item existed. The selection, skip reasons, branch synchronization and claim are recorded in `.github/ai-development-policy.json` and `docs/ROADMAP-WORK-REGISTRY.json`.
- Next: inspect the actual current env implementation and latest test-provider commits, reconcile evidence, and run exact-head validation before any further extraction.


## Second work-item switch — 2027-01-02 06:49 UTC

- `ARCH-MIG-005` was released as **blocked**, not marked done: the fifth Node test-runner provider tranche is present, but exact-head qualification is blocked by documentation inventory failure `53262196845` (owned by active `ENG-CI-001`) and vendor/native-provider provenance failure in CI `53262197069` (owned by active `VENDOR-STAGING-RECONCILE-001`). No further env extraction is authorized before these gates pass.
- The recommended migration candidates were rechecked: `ARCH-MIG-006` depends on ARCH-MIG-005; `ARCH-MIG-007` overlaps ENG-CI-001's CI/inventory/registry paths; `ARCH-MIG-015` overlaps ENG-CI-001 and VENDOR-STAGING-RECONCILE-001. Their leases and file scopes were not disturbed.
- Switched to `TS-023`, whose dependency `TS-022` is done and whose type-contract scope has no active file-scope conflict. Claim and release are recorded in `docs/ROADMAP-WORK-REGISTRY.json`; machine-readable selection details are recorded in `.github/ai-development-policy.json`.
- No fresh audit/new item was necessary because an unblocked, dependency-ready work item was available. Re-run the selection loop after TS-023 or as blockers resolve.


## Repository-first communication and human-intervention minimization (mandatory)

The repository is the system of record; chat is only a notification surface. Agents must not use chat as a substitute for doing the work or recording it. Do not send routine progress narration, status-only updates, repeated summaries, permission-seeking prompts, or requests for human reassignment while safe autonomous work remains.

For every material finding, decision, blocker, work-item switch, implementation, and validation result:
1. Persist the evidence in the canonical machine-readable repository record and update its Markdown companion when useful.
2. Continue the autonomous execution-order and failure-repair loops; do not pause to narrate the update.
3. Notify the maintainer only when a meaningful milestone is complete, a consequential human-only decision/permission is required for the next action, or a fresh full audit proves no autonomous work remains.

A human-only gate blocks only the affected action. It never authorizes waiting while another safe, disjoint task, repair, audit, or verification remains. Routine implementation, testing, debugging, documentation, work selection, and coordination are agent-owned. Do not ask the maintainer to approve ordinary implementation details already within the accepted architecture and task scope.

When a notification is warranted, keep it concise and link/reference the committed repository evidence and exact validation. Never claim a finding is recorded until the repository write succeeds. This communication rule does not relax explicit approval requirements for breaking/public-contract changes, consequential architecture decisions, secrets/permissions, destructive actions, production merge, release, or deployment.
