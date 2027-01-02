# CrossJS repository-contained agent handoff capability

**Status:** executable first draft; internal format and CLI are provisional pending exact-head tests and maintainer review.  
**Decision:** DEC-HANDOFF-001 (trial).  
**Canonical store:** the CrossJS Git repository itself.

## Purpose and invariants

The handoff subsystem preserves independently produced commits and research artifacts when a contributor session, machine or workspace disappears before integration. It is an internal repository capability, not a separately installed agent tool or service.

- The CrossJS repository is the sole canonical project store for code, handoff records, schemas, protocols and recovery implementation.
- No second repository, package, Git LFS service, object store or CI artifact is required.
- The only permitted remote development branch remains the existing shared development branch. Handoff capsules do not create agent branches or PRs.
- No handoff command writes to main, creates a remote ref, pushes, merges or changes repository settings.
- Capsules are ordinary tracked files in Git history. A local capsule is not durable until its commit is pushed to the shared development branch and fetched/verified from a clean clone.
- A handoff is not an integration approval. Source changes still pass the normal development validation and human promotion process.
- Never store credentials, secrets, private keys, tokens or sensitive user data in a capsule.

## First-draft layout

```text
.agent/
  handoffs/
    README.md
    records/
      <task-id>/
        <handoff-id>/
          manifest.json
          commits.bundle
          artifacts/
            <repository-relative-paths>
conformance/
  agent-handoff.schema.json
scripts/
  agent-handoff.cjs
test/
  scripts/
    agent-handoff.test.cjs
```

The schema is versioned independently from the CLI. The manifest records task/contributor identity, repository identity, base/head commits, ordered commit IDs, changed paths, creation time, toolchain, bundle hash/size, and hashes/sizes of attached evidence files.

## Commands

Use the repository-owned npm aliases (or invoke the script directly); the capability has no runtime package dependencies:

```sh
npm run handoff:create -- --task-id ARCH-MIG-005 --contributor agent-session-id --base <base-commit> --head <head-commit> --artifact docs/research-notes.md
npm run handoff:verify -- .agent/handoffs/records/ARCH-MIG-005/<handoff-id>
npm run handoff:recover -- .agent/handoffs/records/ARCH-MIG-005/<handoff-id> --into /path/to/clean-crossjs-clone

# Direct CLI equivalents:
node scripts/agent-handoff.cjs create --task-id ARCH-MIG-005 --contributor agent-session-id --base <base-commit> --head <head-commit> --artifact docs/research-notes.md
node scripts/agent-handoff.cjs verify .agent/handoffs/records/ARCH-MIG-005/<handoff-id>
node scripts/agent-handoff.cjs recover .agent/handoffs/records/ARCH-MIG-005/<handoff-id> --into /path/to/clean-crossjs-clone
node scripts/agent-handoff.cjs duplicates
```

Create writes a local capsule only. Inspect it, then commit the capsule files on the shared development branch through the existing workflow. It never pushes or claims remote durability. After the capsule commit is pushed, a clean clone should verify the fetched capsule and recover the bundle into a disposable repository to establish readback/recovery evidence.

Recover imports objects under refs/crossjs/handoffs/<handoff-id>. It does not create a branch, check out a commit, alter the index or working tree, or merge source changes. The integrator reviews recovered commits and integrates them through the shared development lane using the existing process.



The `duplicates` command verifies archived capsules and reports repeated `(taskId, headCommit)` identities. Integrators should review the reported capsule paths and integrate a given source head at most once; duplicate capsules remain preserved as evidence rather than being deleted.

## Protocol

1. Record task ID, contributor/session identity, exact base SHA and submitted head SHA.
2. Create the capsule. The bundle includes both base and head reachability so a fresh clone need not already contain the contributor's objects.
3. Attach compact research/evidence files using repository-relative paths. Large generated outputs should be represented by reproducible recipes, not silently moved to an external store.
4. Verify the generated capsule locally. A mismatch or interrupted write is a failed checkpoint.
5. Commit the capsule as an append-only record on the shared development branch. Do not edit an existing capsule; corrections create a new handoff ID and link to the earlier one.
6. Push through the normal development workflow. A local commit is not a durable remote checkpoint.
7. Fetch the exact capsule commit in a clean clone; verify hashes and recover the bundle. Record the readback result and integrated disposition.
8. Preflight current development head, ownership claims, changed paths, semantic/API overlap, CI failure queue and PR diff before integration.
9. Integrate source commits only on development. Record source commit(s), integrated commit, tests, conflicts and rationale.
10. Human maintainers alone authorize promotion to main.

## Recovery and failure semantics

- Workspace loss before capsule publication: no durable checkpoint exists; local work may be unrecoverable. Contributors should checkpoint frequently.
- Interrupted capsule creation: temporary output is removed; rerun with the same task and a new handoff ID.
- Failed commit/push (including a non-fast-forward rejection): the local capsule is not remotely durable. Fetch the latest `dev/architecture-audit-quality`, rebase the publication commit onto that head, re-run `handoff:verify` for every capsule being published, then retry a normal fast-forward push. If the rebase conflicts, preserve both capsule directories and resolve only the publication-tree conflict; never force-push or replace an existing capsule.
- Concurrent publication: publishers create unique task/handoff directories. A rejected stale push must be retried after fetching the latest shared head; the losing publisher must not regenerate or overwrite the other publisher's capsule. The two-publisher disposable-bare-remote test exercises this rejection/rebase/retry path and verifies both capsules from the resulting shared head.
- Stale source head: re-evaluate source commits in the contributor's isolated clone. If source commits themselves need rebasing, create a new capsule with a new handoff ID for the rewritten commit sequence; preserve the old capsule as historical evidence. Never overwrite another capsule.
- Corrupt or mismatched bundle/artifact: verification fails closed; preserve the failed record for diagnosis and create a corrected new capsule.
- Duplicate submission: unique handoff IDs plus task/head identity permit detection; integration must be idempotent and reject already integrated source commits.
- Session/agent disappearance after remote readback: recover from the capsule in an ordinary CrossJS clone.
- Provider/account disaster: an independently held backup may be useful, but it is disaster recovery only; normal operation and project reconstruction do not depend on it.

## Security and scope limitations

The first draft uses Node.js built-ins and the Git executable only. It does not execute content from a capsule. It does not attempt automated semantic conflict detection, authenticate contributor identity beyond recorded metadata, enforce immutable GitHub refs, or guarantee server-side branch protection. Those controls remain governed by existing repository policy and must not be inferred from local CLI checks.

The first draft stores a self-contained bundle of base/head reachable history. This favors recovery correctness and portability over minimal size; measure bundle and repository growth before adoption. It rejects symlink artifacts and repository path traversal. Runtime validation is included so the core capability has no external schema-validator dependency. Capsules are append-only by protocol: corrections use a new handoff ID, and the CLI refuses to create over an existing destination. Git history retains committed capsules subject to the repository's ordinary object-retention and backup behavior; this capability does not implement a retention scheduler, protected immutable refs, or a guarantee against privileged history rewriting. Do not delete old capsules as routine cleanup.

## Initial task contract

**Scope:** define the version-1 manifest, package commit objects and selected evidence in a self-contained Git bundle, verify all declared content, and recover objects into an internal non-branch ref in a clean clone. Keep the implementation inside this repository and use only Node.js built-ins plus the Git executable.

**Non-goals for this first draft:** remote push/publish automation, agent identity authentication, automatic merge/cherry-pick, semantic conflict detection, server-side immutable storage enforcement, repository administration, CI artifact storage, and writing to production.

**Acceptance criteria:**
1. A contributor can create a capsule from an explicit ancestor base and head commit.
2. The bundle contains advertised base/head refs and complete reachable history sufficient for recovery into an empty clone.
3. Manifest schema and runtime validation reject malformed identifiers, unsafe paths, unknown fields, missing objects and hash/size mismatches.
4. Evidence files are copied only from regular non-symlink repository files and are hash-verified.
5. Recovery imports the exact declared commit sequence into refs/crossjs/handoffs/<id>, without creating a branch, checking out code or changing the working tree.
6. Tests cover success, tampering, invalid identifiers, invalid ancestry, recovery into a clean repository and absence of temporary/branch refs.
7. No external runtime dependency is introduced; all changes remain on the existing development branch.

**Risks and deferred qualification:** bundles include base/head reachable history and may duplicate substantial history inside capsule files. Concurrent capsule commits on the one shared branch still need optimistic retry and must be tested with multiple publishers. The CLI is registered in the documentation authority registry and exposed through the `handoff:create`, `handoff:verify`, and `handoff:recover` npm aliases. A separate roadmap item tracks clean-clone readback, concurrent publication, retention, repository-growth measurement and the multi-contributor pilot.

## Validation

```sh
npm run handoff:verify -- .agent/handoffs/records/<task-id>/<handoff-id>
node --test test/scripts/agent-handoff.test.cjs
```

The tests use disposable local Git repositories and exercise creation, hash validation, clean-repository recovery without checkout, invalid identifiers, ancestry rejection, CLI option parsing and symlink rejection.

**Focused CI evidence:** workflow run [53257451045](https://github.com/jslegers/crossjs/actions/runs/53257451045), commit `4097e60bdb47892778cf4483e23c05dbc8be2604`, Node.js 22.24.0 and Git 2.56.1. JavaScript syntax checks, schema JSON loading and all seven tests passed, including Git-safe identifier validation. This validates the first-draft CLI path only; it does not prove multi-contributor publication, immutable remote retention, production security or acceptable repository-growth costs.


## Concurrent publication and retention qualification

Two contributors can start from the same shared development head and independently create uniquely named capsules. Their commits may diverge; only the first normal push can fast-forward. The other publisher fetches the new shared head, rebases its publication commit, verifies both retained capsules, and retries a normal push. The repository test `two concurrent publishers retry a rejected shared-branch push without losing either capsule` exercises this exact protocol with two clones and a disposable bare remote. A separate append-only test proves an existing capsule cannot be replaced by reusing its ID and that a correction with a new ID leaves the original bytes intact.

Retention is deliberately conservative: committed capsules remain in Git history; there is no automated pruning. This is an append-only application protocol, not cryptographic or server-enforced immutability. Git administrators with history-rewrite or repository deletion privileges can still remove history; independent backup remains a separate disaster-recovery control.


### Repository-size measurement

The focused workflow run [53267735311](https://github.com/jslegers/crossjs/actions/runs/53267735311), at PR head `360a9da22b5c07d97f821e94876302b039f9a99c`, measured a representative PR-sized handoff from base `c7bd18758791fa5da792b4658f3b48fae2fd4f63` to checked-out head `16457b1393e88b27c17838be8c5238f983a73ee3`:

| Measurement | Result |
|---|---:|
| Git bundle | 13,772,054 bytes |
| Capsule directory (bundle + manifest) | 13,775,709 bytes |
| Staged Git object-store growth | 13,488,128 bytes |

The GitHub repository size reported during the audit was 16,564 KB. The measured capsule is therefore a substantial fraction of the current repository footprint (roughly four fifths by these approximate size measures). This confirms that self-contained bundles provide strong recovery portability at a significant repository-growth cost. The benchmark is one representative shared-branch PR range, not a statistical distribution. The same run's simulated ten-contributor pilot used ten isolated clones starting from the same head: 9 stale-push retries, 11 capsules retained, one duplicate task/head identity detected, publication elapsed 2,385 ms, and 11 clean-clone recoveries completed in 430 ms. All 11 tests passed. This is a reproducible repository-level simulation, not a live ten-human contributor trial. Operator findings: unique handoff IDs plus task/head identity expose duplicate submissions, and the new `duplicates` CLI scan verifies capsules and reports repeated identities; integrators must still choose one source head to integrate. Stale publishers fetch/rebase and verify before retrying; no force-push or overwrite is needed. Do not describe the format as storage-efficient or production-qualified. A future design review may compare a prerequisite-based bundle (assuming a clean CrossJS clone contains the declared base) with the current fully self-contained bundle; that would change the recovery contract and requires explicit maintainer acceptance before adoption.
