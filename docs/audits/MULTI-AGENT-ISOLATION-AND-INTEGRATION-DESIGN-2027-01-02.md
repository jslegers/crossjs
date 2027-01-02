# Multi-Agent Isolation and Integration Design — Candidate Evaluation

**Date:** 2027-01-02  
**Status:** Proposed design; no workflow or branch-policy change adopted  
**Repository:** `jslegers/crossjs`  
**Reviewed ref:** `dev/architecture-audit-quality`  
**Related PR:** #218

## 1. Problem and invariants

CrossJS requires at least ten concurrent human or AI contributors to make independent progress without sharing mutable working state, overwriting unintegrated work or unnecessarily blocking one another. The existing production boundary remains mandatory:

- All integrated changes land on the one shared development branch.
- The current policy permits only `main` and `dev/architecture-audit-quality` as remote branches and one development PR into `main`.
- No AI agent writes to `main`; human maintainers alone authorize promotion.
- Work must be documented and validated on development before promotion.
- Research and audit evidence must be durable and discoverable independently of chat history.
- No candidate is authorized to change branch rules, repository settings, permissions or workflows before review and acceptance.

This is a candidate evaluation, not proof that any model scales to ten contributors.

## 2. Current mechanisms and observed gaps

The repository already has:
- A single development integration lane and branch-inventory workflow.
- Registry claims with 90-minute leases, 30-minute heartbeats, optimistic blob-SHA updates and non-overlapping file scopes.
- A CI failure queue and a rule that open failures take priority over new dependent milestones.
- A durable research policy requiring incremental repository-backed knowledge capture.

These mechanisms provide coordination and integration policy, but they do not themselves isolate each contributor's mutable working directory or provide a durable transfer path for unintegrated commits.

The development-lane workflow rejects additional remote branches after branch events and during inventory audits. GitHub Actions cannot prevent branch creation by itself; the tracked policy identifies a repository ruleset as necessary for server-side prevention. The current candidate design must therefore preserve the existing two-branch remote topology unless a separately reviewed governance change explicitly replaces it.

### Coordination metadata drift

The inspected development-branch files contain inconsistent development PR numbers:
- `.github/ai-development-policy.json`: #208
- `docs/ROADMAP-WORK-REGISTRY.json`: #212
- `conformance/ci/failure-queue.json`: #215
- Live PR inspected for this review: #218, open and not merged.

The branch name and base are consistent, but these embedded PR references are stale. This is a separate governance-data hygiene issue; it must be corrected through the owning registry/policy process and should not be silently treated as a concurrency feature.

## 3. Candidate isolation models

### A. Separate clones with controlled handoff

Each contributor receives an independent clone at an explicitly recorded base commit. Contributors work in detached-HEAD state (or another strictly local mechanism that creates no additional remote branch), commit their work locally and submit a handoff containing:
- Base commit and resulting commit SHA(s).
- Changed-path manifest and task/claim ID.
- Research records and source/evidence references.
- Exact commands run and results, including checks not run.
- Migration-sensitive assumptions, dependencies and unresolved conflicts.
- A Git bundle or equivalent content-preserving transfer package.

A controlled integration service or designated integrator imports the handoff into an isolated integration clone, checks ancestry and changed paths, verifies the claim and current PR diff, and integrates against the latest development head. Integration writes are serialized only at the shared development ref. Non-fast-forward push races are rejected and retried after refetch; force-push is never used.

**Advantages**
- Strong working-tree, index, local-ref and configuration isolation.
- Contributors can work from the same immutable base without sharing a mutable checkout.
- Local commits preserve Git metadata and can be transferred as bundles.
- Does not require additional remote branches in the CrossJS repository.

**Risks and unresolved requirements**
- A bundle in an agent's ephemeral workspace is not durable recovery. Handoff capsules must be committed into the CrossJS development history itself, under a repository-owned path, so the repository remains the sole canonical project store.
- The in-repository handoff mechanism must be reconstructible from a fresh clone/fork/export and must not depend on a separately provisioned repository, package, service or account.
- Integration must authenticate provenance, validate the base, prevent duplicate application and preserve source-commit attribution.
- The service must not gain a path to write to `main`.
- The repository currently has no verified handoff-store implementation or protocol.

**Assessment:** strongest initial candidate for isolation while preserving the remote-branch restriction, conditional on solving durable handoff and provenance.

### B. Git worktrees

Each contributor uses a separate worktree from a common clone. This separates working directories and indexes, but worktrees share the underlying Git object database and repository configuration, and local refs are shared. Concurrent use of the same branch is unsafe; each worktree needs a distinct local ref or detached HEAD and coordinated ref updates.

**Advantages**
- Low storage overhead and fast setup.
- Separate working directories allow independent file edits.
- Git-native commits and object transfer are straightforward within the shared repository.

**Risks and unresolved requirements**
- Shared Git metadata, refs, config and object storage create coupling between contributors.
- A common repository corruption, cleanup, configuration change or ref mistake can affect multiple workspaces.
- Branch-per-worktree conflicts with the current prohibition on creating worktree branches; detached worktrees avoid that rule but still require careful commit/ref handling.
- It is less representative of independent contributors operating across separate machines or providers.

**Assessment:** useful as a local efficiency mechanism, but weaker as the primary cross-agent isolation boundary. It may be suitable inside a trusted integration host after failure isolation is tested.

### C. Temporary remote branches

Each contributor pushes to a dedicated remote branch and submits work for integration.

**Advantages**
- Native GitHub commit retention, review and comparison.
- Simple handoff and provenance visibility.
- Contributors can independently push and recover work.

**Risks and unresolved requirements**
- Directly violates current policy allowing only two remote branches and one open PR.
- The branch-inventory workflow explicitly rejects unexpected branches.
- Would require coordinated changes to `AGENTS.md`, the parallel-agent policy, machine-readable policy, workflow enforcement and GitHub rulesets.
- Could introduce branch proliferation, stale refs and multiple PRs unless lifecycle controls are proven.

**Assessment:** technically conventional, but not permissible under current policy. Do not use unless a separately approved governance redesign replaces the current branch topology.

### D. Patch-only handoff

Contributors submit patches rather than Git bundles or branches.

**Advantages**
- Small transfer surface and simple application for narrow changes.
- Can be stored independently of remote branch topology.

**Risks and unresolved requirements**
- Patches do not inherently preserve complete commit ancestry, object identity, signatures or all metadata.
- Binary files, renames, mode changes, merge commits and multi-commit dependencies require explicit handling.
- Patch application against a moving development head can be ambiguous; provenance and conflict reporting need additional metadata.
- Research-only work still needs a durable artifact path and index process.

**Assessment:** acceptable as an optional transport for simple changes, not sufficient as the only universal handoff format.

## 4. Provisional recommendation

Advance **separate clones plus repository-contained, durable handoff capsules and a controlled integration lane** as the primary pilot candidate. Keep worktrees as a possible local optimization only. Do not enable remote contributor branches or require a second repository/service as canonical storage.

This recommendation is conditional. The pilot must prove that the handoff store survives contributor/session loss, that bundles can be verified and replayed from a clean environment, that independent work can be integrated without lost commits, and that no automation can write to `main`.

A bundle or patch is a transport format, not a durable storage policy. The canonical storage boundary is now proposed to be the CrossJS development history itself; retention, access control, integrity verification, publication concurrency and recovery procedures still require implementation and pilot evidence.

## 5. Proposed handoff and integration protocol

1. **Baseline:** coordinator records the exact development branch SHA and creates an isolated clone at that commit.
2. **Claim:** contributor claims one narrow work item through the existing registry; claims identify owner/session, scope, dependencies, base SHA, workspace identity and expiry. Registry updates continue to use fresh blob SHAs.
3. **Work:** contributor works only in the isolated clone. No contributor shares a mutable working directory. Independent research records are separate files where practical.
4. **Checkpoint:** contributor commits coherent units locally and publishes a repository-contained capsule (bundle, manifest and research/evidence artifacts) on the shared development branch. Publication is a narrow append-only archival commit, separate from integrating source changes, and must use optimistic retry without creating agent-specific remote branches.
5. **Submit:** contributor submits a handoff manifest with commit IDs, base, paths, task ID, evidence, tests, assumptions and migration dependencies.
6. **Preflight:** integrator verifies handoff integrity, base ancestry, task ownership, file/interface overlap, current development head, CI failure queue and existing PR diff.
7. **Integrate:** integrator imports the commit objects and applies or merges the change against the latest development head. Integration is serialized at the shared branch ref only. A stale/non-fast-forward update is rejected, refetched and re-evaluated; never force-push.
8. **Verify:** run scope-appropriate checks on the exact integrated head; record test evidence and the mapping from contributor commit(s) to integrated commit(s).
9. **Close:** update task claims and durable indexes only after successful integration and evidence capture. Preserve rejected/conflicted handoffs and their rationale according to retention policy.
10. **Promote:** the existing human-controlled development PR process remains the only route to `main`.

The protocol must support research-only handoffs that do not modify implementation files, and must avoid forcing unrelated research to wait for integration of source changes.

## 6. Coordination and conflict semantics to specify

Before implementation, define:
- A canonical task/handoff identifier and contributor/session identity.
- Base SHA and workspace identity for every work unit.
- Narrow file and interface scopes, including generated artifacts and cross-cutting configuration.
- Lease expiry, heartbeat, takeover and abandoned-work recovery.
- Whether multiple independent commits may be submitted under one claim.
- How to detect file overlap, semantic/API overlap and stale assumptions that file-path overlap cannot detect.
- Duplicate submission detection and idempotent integration.
- Repository-contained capsule layout, retention, access controls, integrity hashes, publication concurrency and exceptional deletion policy.
- Commit provenance and attribution after cherry-pick, merge or patch application.
- Conflict resolution ownership and escalation conditions.
- How contributors discover existing findings, claims, dependencies and pending handoffs without chat.
- How integration service credentials are restricted to the development branch and cannot bypass production controls.

Do not turn file scopes into broad global locks. A contested file/interface should block only the affected integration or require decomposition; unrelated contributors should continue.

## 7. Ten-contributor pilot proof obligations

Run the pilot in a disposable repository and workspace environment, with at least ten simultaneous contributors. The pilot must include:
- Independent research/audit artifact creation.
- Independent documentation changes.
- Isolated implementation changes.
- At least one deliberate same-file overlap.
- At least one semantic/interface overlap across different files.
- At least one contributor/session interruption after checkpoint and before integration.
- At least one lost or stale workspace recovery exercise.
- Duplicate handoff submission.
- Integration against a development head that advances while work is in progress.
- Clean-history reconstruction and replay from the documented handoff store.

Acceptance evidence must show:
1. Ten contributors make concurrent progress without sharing mutable working directories.
2. No handoff silently overwrites another contributor's unintegrated work.
3. Independent commits and research evidence remain recoverable after contributor/session loss.
4. File and semantic conflicts are detected and assigned for targeted resolution.
5. Integration preserves provenance, rationale and evidence.
6. Ownership, dependencies, base refs and integration state are discoverable from durable records.
7. A fresh clone/fork/export can recover and verify each capsule, including an explicit documented outcome where a deliberate fresh-history rewrite prevents exact original ancestry recovery.
8. Only the shared development branch is updated in the CrossJS repository.
9. No AI or automation can write to `main`.
10. Pilot setup, scripts, commands, results, failures, limitations and exact tested refs are recorded.

Until all criteria pass, ten-contributor concurrency remains unverified.

## 8. Open design decisions

- What exact repository-contained capsule layout, schema, publication mechanism and retention policy should be adopted?
- Is the integration service a process, a dedicated clone, a GitHub App, a CI workflow or a combination?
- How are contributor identities authenticated and mapped to task claims?
- Are local detached commits plus bundles sufficient, or is an append-only handoff API required?
- What is the conflict detector's minimum viable semantic coverage beyond changed-path overlap?
- How are large/binary artifacts and generated files transferred?
- How will the integration service be prevented from updating `main` even if credentials are compromised?
- How will fresh-history exports preserve or explicitly reconstruct capsule commit objects and provenance?


## 8.1 Durable handoff storage decision — repository-contained proposal

**Decision status:** revised proposal following maintainer feedback; not yet implemented or pilot-validated.

### Architectural constraint

CrossJS must remain self-contained and portable. The project must not require a second Git repository, package registry, external package, or separately maintained project service to preserve or recover agent work. This follows the same dependency-minimization principle used by the monorepo architecture: internal capabilities belong in the repository, and a fresh clone, fork, or exported copy must contain the knowledge and mechanisms needed to continue development.

The previous proposal to use a dedicated private `crossjs-agent-handoffs` repository is **withdrawn**. It introduced an avoidable repository dependency and a second administrative/availability boundary. It is not an adopted design and must not be provisioned.

### Proposed canonical location

Store durable handoff capsules in the existing CrossJS repository, on the existing shared development branch, under a clearly governed repository-owned path such as:

```text
.agent/
  handoffs/
    README.md
    schema/
      handoff-manifest.schema.json
    records/
      <task-id>/
        <handoff-id>/
          manifest.json
          commits.bundle
          research/
          evidence/
```

The exact path and schema are illustrative until the repository's documentation/ownership registry and generated inventory conventions are reconciled. The handoff archive is part of the repository's ordinary Git history; it is not a hidden ref namespace, GitHub attachment, external object store, package or CI artifact.

A handoff capsule should contain:
- A Git bundle (or a tested equivalent) preserving contributor commit objects and ancestry required for recovery.
- A machine-readable manifest: unique handoff/task IDs, contributor/session identity, source repository identity, base SHA, commit SHAs, changed paths, hashes and sizes, creation time, toolchain/environment summary, test evidence, research references, migration dependencies and integration disposition.
- Research/audit/design artifacts, including methods, source/evidence references, assumptions, alternatives, negative results, uncertainty, limitations and follow-ups.
- A durable receipt linking the capsule to any later integrated commit(s), test evidence and disposition.

The capsule is committed to the shared development branch as an archival/checkpoint change. It does **not** itself integrate the contributor's source changes. The integration lane later imports and validates the bundle, applies the contributor work against the current development head, and records the integration receipt. Capsule publication and source integration are distinct operations, although both are governed by the existing development-branch workflow.

### Durability and concurrency

A local bundle is not durable until its capsule commit is present on the shared development branch and can be fetched and verified from a clean clone. A handoff is durable only after:
1. the capsule commit is accepted on the development branch;
2. the manifest schema and all declared hashes/sizes validate;
3. the bundle can be verified and its commits recovered against the declared base;
4. a clean clone can fetch the capsule and reconstruct the handoff;
5. the capsule is discoverable through the repository's index/registry process.

Because the shared development branch is the only permitted remote development ref, capsule publication must not invent per-agent remote branches. Concurrent publishers must use an optimistic, retryable append protocol: fetch the latest development head, add a uniquely named capsule without modifying another capsule, attempt a normal non-force update, and on a stale-head rejection refetch and retry. A failed push must never be treated as a durable checkpoint. Integration and capsule commits must preserve every previously published capsule. The pilot must test races and duplicate submissions.

The capsule directory is append-oriented. Published records are immutable by policy: corrections or new checkpoints create new handoff IDs and link to superseded records; they do not silently rewrite history. A repository-level retention policy must define archival, explicit abandonment and any exceptional deletion process. Lease expiry must never automatically delete a capsule.

This design deliberately uses Git's existing replication, clone, fetch and history model. It does not claim protection against loss or unavailability of every remote copy: durability against GitHub account suspension, provider outage, owner compromise or catastrophic repository loss requires independent backups. Such backups are disaster-recovery copies, not runtime dependencies. The repository must remain usable without them, and a fork/export must include all handoff records present at its captured history point.

### Size, performance and portability constraints

Storing bundles in the same repository has real costs: duplicate Git objects inside bundle files can increase repository size, large evidence artifacts can slow clone/fetch operations, and a high volume of capsules can make the repository history expensive. The pilot must measure repository growth, clone/fetch time, capsule publication latency and recovery time at representative scale.

Prefer compact text evidence and reproducible recipes over large generated outputs. Do not introduce Git LFS or an external object store as a required dependency. If an artifact is too large for ordinary Git, the handoff must either provide a reproducible generation recipe and omit the bulky output, or remain explicitly incomplete until maintainers approve a portable in-repository representation. Any optional external backup must never be required to interpret or continue from the repository's canonical records.

### Security and access boundaries

- Capsules must never contain secrets, credentials, personal access tokens or sensitive user data.
- Manifests and artifact hashes are validated before integration.
- Contributors must not be able to overwrite another contributor's capsule through the publication protocol.
- Integration credentials must be restricted to the development lane and must have no authority to update `main`.
- Human maintainers retain exclusive authority over promotion to `main`.
- Repository branch/ruleset policy remains unchanged unless a separately reviewed governance change is approved.

### Alternatives reconsidered

| Option | Disposition | Reason |
|---|---|---|
| Separate private handoff repository | **Withdrawn** | Adds a second repository and administration dependency; conflicts with CrossJS self-containment and portability goals |
| Capsules committed within CrossJS development history | **Preferred proposal** | One canonical project repository; naturally travels with clone/fork/export; uses existing Git replication and history |
| GitHub Actions artifacts | Cache only | Run-scoped and retention-limited; not canonical project knowledge |
| PR comments/issues/attachments | Not canonical | Weak structured indexing and incomplete Git object recovery |
| Local clone/workspace only | Rejected | Lost with session, machine or workspace lifecycle |
| Hidden/unreachable Git objects or Git notes alone | Rejected as sole archive | Not reliably discoverable or preserved by ordinary repository history/fresh-history workflows |
| External object store | Not required; backup only if approved | A runtime dependency would violate self-containment; disaster-recovery copies may be maintained separately without being needed for normal operation |
| Temporary branches in CrossJS | Prohibited under current policy | Violates the existing two-branch inventory and workflow enforcement |

### Recovery procedure

1. Locate the handoff ID through the repository-owned index or work registry.
2. Fetch the exact development commit containing the capsule from the CrossJS repository.
3. Validate manifest schema, bundle checksum, artifact hashes, source repository identity, base and commit IDs.
4. Clone the declared CrossJS base commit into a clean integration workspace.
5. Verify the bundle and recover its commits; reject mismatched repository identity or missing ancestry.
6. Re-run preflight against the current development head, active claims, failure queue and PR diff.
7. Integrate only through the controlled development lane, preserving a receipt that links handoff ID, source commits, integrated commit, changed paths and test evidence.
8. For a fresh-history fork/export, verify that the capsule files and manifest remain present and that the bundle can recover its declared commits. If the original base ancestry is intentionally absent from a fresh-history rewrite, the handoff must still carry sufficient objects and metadata to reconstruct or explicitly document why exact ancestry cannot be restored.

### Required pilot before adoption

The disposable ten-contributor pilot must compare repository-contained capsules against the former external-repository proposal and measure:
- Concurrent capsule publication and stale-head retry behaviour.
- Recovery after contributor/session/workspace loss.
- Bundle verification and source-commit attribution.
- Fresh clone, fork and fresh-history reconstruction.
- Repository growth and clone/fetch performance.
- Duplicate submission, interrupted publication and corrupted capsule handling.
- Whether research-only handoffs can be published without blocking unrelated implementation work.

The repository-contained design is the preferred direction, not yet a proven implementation. No second handoff repository should be created. The design is not accepted as operational until the pilot evidence and maintainers' review are recorded.

## 9. Scope and limitations

This is a source-policy and workflow design review, not a running ten-contributor experiment. It does not establish that the candidate is implemented, secure, portable or accepted. No branch rules, repository settings, permissions, workflows or branch topology were changed.

The review also observed inconsistent embedded development PR numbers (#208, #212 and #215) while PR #218 is the live open development PR inspected. This should be corrected through the owning metadata process before those references are used as authoritative coordination state.

## 10. Related records

- `docs/audits/MULTI-AGENT-CONCURRENCY-OPERATING-MODEL-2027-01-02.md`
- `docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md`
- `docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md`
- `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md`
- `.github/ai-development-policy.json`
- `.github/workflows/development-lane.yml`
- `docs/ROADMAP-WORK-REGISTRY.json`
- `conformance/ci/failure-queue.json`
- `docs/audits/REPOSITORY-PORTABILITY-AUDIT-2027-01-02.md`
