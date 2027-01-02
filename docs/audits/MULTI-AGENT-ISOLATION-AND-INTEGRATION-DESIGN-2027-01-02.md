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
- A bundle in an agent's ephemeral workspace is not durable recovery. A persistent, access-controlled handoff store or equivalent recoverable storage is required.
- The handoff store must be portable or reconstructible and must not become a new single point of failure.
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

Advance **separate clones plus a durable, controlled handoff/integration service** as the primary pilot candidate. Keep worktrees as a possible implementation optimization inside the integration service. Do not enable remote contributor branches.

This recommendation is conditional. The pilot must prove that the handoff store survives contributor/session loss, that bundles can be verified and replayed from a clean environment, that independent work can be integrated without lost commits, and that no automation can write to `main`.

A bundle or patch is a transport format, not a durable storage policy. The durable storage location, retention, access control, integrity verification and recovery procedure are unresolved and must be designed before the pilot can pass.

## 5. Proposed handoff and integration protocol

1. **Baseline:** coordinator records the exact development branch SHA and creates an isolated clone at that commit.
2. **Claim:** contributor claims one narrow work item through the existing registry; claims identify owner/session, scope, dependencies, base SHA, workspace identity and expiry. Registry updates continue to use fresh blob SHAs.
3. **Work:** contributor works only in the isolated clone. No contributor shares a mutable working directory. Independent research records are separate files where practical.
4. **Checkpoint:** contributor commits coherent units locally and checkpoints the commit/bundle plus manifest to durable handoff storage. Checkpointing must not require integration-lane access.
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
- Durable handoff storage, retention, access controls, integrity hashes and deletion policy.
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
7. A fresh-history destination can reconstruct and verify the current state without original commit ancestry.
8. Only the shared development branch is updated in the CrossJS repository.
9. No AI or automation can write to `main`.
10. Pilot setup, scripts, commands, results, failures, limitations and exact tested refs are recorded.

Until all criteria pass, ten-contributor concurrency remains unverified.

## 8. Open design decisions

- What durable handoff store is available across all intended agent providers, and what are its retention and access-control guarantees?
- Is the integration service a process, a dedicated clone, a GitHub App, a CI workflow or a combination?
- How are contributor identities authenticated and mapped to task claims?
- Are local detached commits plus bundles sufficient, or is an append-only handoff API required?
- What is the conflict detector's minimum viable semantic coverage beyond changed-path overlap?
- How are large/binary artifacts and generated files transferred?
- How will the integration service be prevented from updating `main` even if credentials are compromised?
- What fresh-history destination and provider-independent storage format will be used?


## 8.1 Durable handoff storage decision — proposed

**Decision status:** proposed architecture; provisioning and pilot validation required. This resolves the storage design direction, but does not claim that a storage service exists or is operational.

### Selected storage boundary

Use a **dedicated private Git repository**, provisionally named `crossjs-agent-handoffs`, as the canonical durable handoff store. It is separate from `jslegers/crossjs` and is not a source-code integration repository. This avoids changing the CrossJS source repository's two-branch rule and keeps unintegrated work out of the production/development source refs.

The handoff repository stores:
- Git bundles containing contributor commit objects and ancestry needed to recover local work.
- A machine-readable manifest for each handoff, including unique handoff/task IDs, contributor/session identity, source repository, base SHA, commit SHAs, changed paths, content hashes, timestamps, toolchain/environment summary, test evidence, research references, migration dependencies and integration status.
- Durable research/audit/design artifacts, including source/evidence references, methods, assumptions, alternatives, negative results, uncertainty and follow-ups.
- A small append-only index or catalog that makes handoffs discoverable without reading chat history.

The Git bundle is the transport/recovery unit for code. The manifest is the identity, integrity and provenance envelope. Research artifacts are stored as ordinary versioned files with manifests and checksums. Large binary outputs should not be placed in Git by default; store them in an explicitly approved durable object store and retain a content hash, size, media type, immutable object identifier and retrieval instructions in the handoff manifest. If no approved object store exists, the artifact must be reduced to a reproducible recipe or the handoff remains incomplete.

### Ref and immutability model

Each submitted handoff receives a unique immutable reference in the handoff repository, for example `handoff/<task-id>/<handoff-id>`. A contributor publishes a completed checkpoint once; subsequent changes create a new handoff ID/reference rather than rewriting the old one. The repository must have server-side rules preventing force updates and deletion of published handoff refs, with no routine agent bypass. The exact GitHub ruleset configuration must be tested in a disposable repository before provisioning the real store.

The canonical index is updated with optimistic concurrency control. A stale index write is rejected and retried after refetch; it must never overwrite another contributor's entry. Handoff refs are the durable records; the index is a discoverability aid and can be rebuilt by enumerating refs and validating manifests.

A handoff is not considered durable until:
1. the bundle and manifest are successfully pushed to the handoff repository;
2. the remote ref and objects are fetched back in a clean clone;
3. bundle and artifact checksums match;
4. the bundle can be verified and its commits can be recovered against the declared base;
5. the catalog can be reconstructed from stored manifests.

Local copies and CI workflow artifacts may be used as caches, but are never the only canonical copy. GitHub Actions artifacts are not the system of record because they are run-scoped and retention-limited. Chat messages, PR comments and temporary workspace files are also not canonical storage.

### Access, integrity and retention

- The handoff repository is private by default; access is granted only to approved contributors and the integration service.
- Contributors may create new handoff refs but may not rewrite or delete published handoffs. The integration service reads handoffs and records integration receipts; it does not need `main` write access in CrossJS.
- Secrets, credentials, personal access tokens and sensitive user data must never be stored in manifests or artifacts.
- Each artifact is hashed (SHA-256 or stronger) and each manifest records its hash, byte size and media type. Bundle verification and manifest schema validation are mandatory.
- Published handoffs are retained until their work is integrated or explicitly abandoned with a durable disposition record. Even after integration, preserve the original handoff and provenance for a declared audit-retention period; do not auto-delete on lease expiry or task completion.
- A backup/export process must periodically mirror the handoff repository to a separately controlled storage location. A second repository under the same GitHub account is not protection against account suspension, provider outage or owner-level compromise. The pilot must test export and restore from this independent backup before claiming disaster recovery.
- Retention periods, backup provider, encryption-at-rest, key custody and recovery-point/recovery-time objectives require maintainer approval and must be documented before production use.

### Why this option

| Option | Disposition | Reason |
|---|---|---|
| Dedicated private handoff repository | **Selected proposal** | Durable Git object/ref storage, versioned manifests and research artifacts, separate from source branch policy, portable Git bundle format |
| GitHub Actions artifacts | Cache only | Run-scoped and retention-limited; not a durable canonical archive |
| CrossJS source repository hidden/unreachable objects | Rejected | Unreachable Git objects can be garbage-collected; would couple handoff storage to source repository internals |
| PR comments/issues or uploaded attachments | Rejected as canonical store | Weak structured indexing, unsuitable for full commit/object recovery and integrity verification |
| Shared workspace or local clone | Rejected | Lost with session, machine or workspace lifecycle |
| External object store only | Not selected as sole store | Can hold large immutable blobs but does not natively preserve Git commit graph/provenance; useful as secondary artifact storage and backup |
| Temporary branches in CrossJS | Prohibited under current policy | Would violate the source repository's existing branch inventory and workflow enforcement |

### Provisioning gate

The repository connector available for this review did not expose a create-repository operation. No suitable dedicated handoff repository was verified in the accessible repository listing. Therefore the proposed repository has **not** been created, and no storage credentials, access controls or retention guarantees have been tested.

Provisioning requires explicit maintainer action or an authorized repository-administration workflow. Before enabling agent writes, the maintainer must approve:
- repository owner/name and private visibility;
- approved contributor and integration-service identities;
- ruleset preventing update/deletion of published handoff refs;
- audit and backup access;
- storage quota/large-file policy;
- retention and independent-backup destination.

Do not place real handoff data in an unapproved public repository, an existing unrelated repository, or the CrossJS source repository as a workaround.

### Recovery procedure

1. Obtain the handoff ID from the work registry or catalog.
2. Fetch the exact immutable handoff ref from the handoff repository.
3. Validate manifest schema, bundle SHA-256, artifact hashes and base/commit IDs.
4. Clone the declared CrossJS base commit into a clean integration workspace.
5. Verify the bundle and recover its commits; reject a mismatched repository identity or missing base ancestry.
6. Re-run preflight against the current development head, active claims and PR diff.
7. Integrate only through the controlled development lane, preserving a receipt that links handoff ID, source commits, integrated commit, changed paths and test evidence.
8. If the primary handoff repository is unavailable, restore the same immutable ref and artifact set from the independent backup and verify hashes before use.

### Revised answer to the storage question

The canonical location is the proposed private `crossjs-agent-handoffs` repository, with immutable per-handoff Git refs, Git bundles, manifests and research artifacts. The independent backup is a second, separately controlled copy. This is the recommended architecture, not a claim that the service is already provisioned or proven.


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
