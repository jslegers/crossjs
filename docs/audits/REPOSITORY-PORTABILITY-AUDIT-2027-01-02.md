# Repository portability and durable-integrity audit

**Audit date:** 2027-01-02  
**Repository:** `jslegers/crossjs`  
**Audited ref:** `dev/architecture-audit-quality`  
**Audited commit:** `76d2cdff3d4609099fb0172af851c7de721e686f`  
**Status:** initial evidence-based audit; remediation not yet implemented  
**Related requirement:** repository integrity must survive forks and fresh-history reconstruction.

## Executive summary

CrossJS already contains substantial source-controlled governance, contributor instructions, AI policy, CI workflows, validation scripts, conformance data and local hook source. These assets survive when the current tracked tree is copied into a fork or a new repository.

The principal portability gap is that important enforcement state is held in GitHub repository configuration rather than represented by a canonical, version-controlled definition and repeatable bootstrap/verification process. A fork or fresh repository therefore does not automatically inherit the live branch rulesets, permissions, Actions secrets, variables or environments.

The repository needs to make governance executable and reconstructible from the current source tree. Historical commit ancestry must not be a prerequisite for rebuilding or verifying the project's current integrity.

## Scope and method

Inspected the repository tree and selected policy, workflow and configuration files at the audited ref, compared the development branch with `main`, and read back the live GitHub ruleset API.

Key inspected source paths include:

- `AGENTS.md`
- `CONTRIBUTING.md`
- `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md`
- `docs/OWNERSHIP-AND-ROLES.md`
- `.github/ai-development-policy.json`
- `.github/workflows/ci.yml`
- `.github/workflows/development-lane.yml`
- `.github/workflows/documentation-governance.yml`
- `.github/workflows/api-accuracy.yml`
- `.github/workflows/architecture-audit.yml`
- `.github/workflows/ci-failure-queue.yml`
- `.github/workflows/native-canvas.yml`
- `.github/workflows/project-history.yml`
- `.github/workflows/wpt-full.yml`
- `package.json` and `package-lock.json`
- `scripts/`, `test/`, `conformance/` and `.githooks/`

Live GitHub evidence was read from:

- `GET /repos/jslegers/crossjs`
- `GET /repos/jslegers/crossjs/rulesets`
- `GET /repos/jslegers/crossjs/rulesets/31077728`
- `GET /repos/jslegers/crossjs/branches`
- `GET /repos/jslegers/crossjs/actions/permissions`

The Actions permissions endpoint and some branch-protection details were not fully readable through the available integration. Those items are marked unverified rather than inferred.

## 1. Inventory of integrity mechanisms

| Mechanism | Source/location | Classification | Portability |
|---|---|---|---|
| Agent operating contract | `AGENTS.md` | Tracked source | Survives tree copy |
| Contributor process | `CONTRIBUTING.md` | Tracked source | Survives tree copy |
| Development-first promotion policy | `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md` | Tracked source | Survives tree copy |
| Agent ownership model | `docs/OWNERSHIP-AND-ROLES.md` | Tracked source | Survives tree copy |
| Machine-readable AI policy | `.github/ai-development-policy.json` | Tracked source | Survives tree copy |
| CI and test workflows | `.github/workflows/ci.yml` and related workflows | Tracked source | Files survive; execution depends on destination settings |
| Development lane workflow | `.github/workflows/development-lane.yml` | Tracked source | Survives; cannot itself prevent all prohibited ref operations |
| API, docs, architecture and history audits | `.github/workflows/*`, `scripts/`, `test/` | Tracked source | Survive tree copy |
| Failure queue and research/decision registries | `conformance/`, `docs/` | Tracked source | Survive tree copy |
| Local hook implementation | `.githooks/`, `scripts/setup-hooks.cjs` | Tracked source | Source survives; local activation does not |
| Dependency versions | `package-lock.json` | Tracked source | Survives; install still depends on package availability |
| Production ruleset | GitHub ruleset ID `31077728` | GitHub-only at audit time | Must be recreated |
| Repository permissions/collaborators | GitHub repository settings | External configuration | Must be recreated/reviewed |
| Actions secrets, variables and environments | GitHub repository settings | External configuration | Must be provisioned separately; secrets must not be copied |
| Actions permission defaults | GitHub repository settings | External configuration | Not fully verified in this audit |
| Local Git configuration/hook path | Developer machine | Local external state | Must be re-established |

The tracked files are portable only when the migration copies the complete intended current tree. A new repository initialized from an older branch or commit will omit unmerged development work.

## 2. Live GitHub ruleset read-back

The rulesets API returned one active repository ruleset:

- ID: `31077728`
- Name: `Protect main — development-first governance`
- Target: branch
- Enforcement: active
- Ref condition: `~DEFAULT_BRANCH`; repository default branch is `main`
- Pull request rule: one approving review required
- Required status-check rule: enabled with strict mode, but the required-check array is empty
- Force-push restriction: present
- Branch deletion restriction: present
- Bypass actors: empty
- Current integration bypass: `never`

Observed gaps relative to the written policy:

- No required CI status checks are configured in this ruleset.
- Stale approvals are not dismissed on push.
- Review-thread resolution is not required by the returned rule set.
- The ruleset applies to the default branch, not the shared development branch.
- The repository's development-first policy describes controls that are not all represented by the live ruleset.

The branch-protection endpoint returned HTTP 403 to the available integration. Therefore this audit does not claim a complete read-back of legacy branch-protection settings. The ruleset API read-back is direct evidence of the active ruleset described above.

The machine-readable AI policy and `docs/GITHUB-REPOSITORY-ENFORCEMENT.md` contain older statements that no rulesets exist. These records are stale relative to the live API result and must be reconciled.

## 3. Fork and fresh-history survival

| Mechanism | Fork | Fresh-history repository |
|---|---|---|
| Tracked policies, workflows, scripts, tests and registries | Survive in copied tree | Survive if copied from the intended current tree |
| Git history and tags | Normally retained by a GitHub fork | Not retained by design |
| GitHub branch/tag rulesets | Not automatically inherited as repository settings | Not inherited |
| Repository permissions and collaborators | Not inherited as equivalent access configuration | Not inherited |
| Actions secrets and variables | Not automatically inherited | Not inherited |
| Environments and deployment protections | Must be configured for destination | Must be configured for destination |
| Local Git hook activation | Not guaranteed | Not guaranteed |
| PRs, reviews, issues and workflow artifacts | Separate GitHub objects; not equivalent to source files | Not carried by a tree-only migration |

A public fork cannot be assumed to receive the upstream repository's private repository-level enforcement settings. A fork may contain the policy and setup files while still lacking active enforcement. Therefore portability verification must distinguish source presence from live enforcement.

A fresh-history reconstruction should be tested from a clean export of the exact current tree, not by relying on old commit ancestry, prior branch refs or local Git configuration.

## 4. Required canonical architecture

Recommended target architecture (not yet implemented by this audit):

1. A provider-independent tracked governance manifest describing branch roles, approval policy, agent/automation restrictions, required quality-gate intent, bypass policy, and required hosting capabilities.
2. Version-controlled provider-specific ruleset definitions under `.github/rulesets/`.
3. A bootstrap command with explicit `--check`, `--dry-run` and `--apply` modes.
4. A read-only verifier that reads back live configuration and reports drift.
5. A requirements manifest for external settings such as Actions permissions, secrets, variables, environments and collaborators. Secret values must never be stored in the repository.
6. A fresh-history reconstruction test that exports the current tree, initializes a new Git repository with one initial commit, installs dependencies from the lockfile and runs governance verification.
7. A disposable-repository integration suite to test actual GitHub enforcement without risking production `main`.

Bootstrap must be idempotent, least-privilege, explicit about administrative permissions and fail closed when required controls cannot be installed or verified. It must not silently weaken existing controls or invent bypass actors.

## 5. Automated proof obligations

Required future tests:

- Governance manifest schema and semantic validation.
- Required governance file/workflow inventory.
- Workflow permissions and immutable action-reference audit.
- Ruleset JSON validation and canonical/live drift comparison.
- Bootstrap dry-run output and idempotency.
- Clean-tree reconstruction with no original `.git` directory or history.
- Dependency installation and policy verification from the reconstructed tree.
- Fork readiness report distinguishing portable assets from destination-specific configuration.
- Disposable GitHub tests for direct-push rejection, approval requirement, failing-check rejection and compliant-PR eligibility.
- Tests must report unsupported/unavailable hosting capabilities as failures or explicit unresolved requirements, not passes.

## 6. Findings and recommendations

### P0 — Governance is not yet fully reconstructible

There is no verified canonical tracked ruleset definition plus bootstrap/read-back mechanism corresponding to the active live ruleset. Implement this before claiming portable enforcement.

### P0 — Stale governance state exists in tracked files

At minimum, `.github/ai-development-policy.json` and `docs/GITHUB-REPOSITORY-ENFORCEMENT.md` contain statements contradicted by the live ruleset API read-back. Reconcile them from the canonical configuration rather than editing multiple copies independently.

### P0 — Required status-check list is empty

The active ruleset's required-status-check array is empty. The project has not yet established a verified canonical required-check set in this audit. Do not infer the final list from whichever jobs happened to pass on one commit.

### P1 — Development branch protection needs a separate design

The active ruleset read-back targets the default branch. The development branch protection requirement in the written policy is not demonstrated by that ruleset.

### P1 — Destination prerequisites need explicit documentation

Repository permissions, Actions permissions, secrets, variables and environments require destination-specific provisioning. The available integration did not fully verify all of these settings.

### P1 — Action pinning should be standardized

Some workflows use immutable action commit references while others use floating major tags. Standardize on verified immutable references and automate the audit.

## 7. Limitations and confidence

- This is a point-in-time audit of the specified commit and GitHub configuration on 2027-01-02.
- The full repository tree and selected policy/workflow files were inspected; not every workflow step, script or secret-backed integration was executed.
- Some GitHub settings were inaccessible through the integration. Their state is unverified.
- Fork behaviour is described as a portability constraint, not tested against a newly created fork.
- Fresh-history reconstruction and disposable-repository enforcement tests have not yet been implemented or run.
- This audit is evidence of findings and recommendations, not proof that the remediation has been completed.

## 8. Follow-up work

1. Adopt the durable audit/research recording policy in `docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md`.
2. Reconcile the stale machine-readable AI policy and enforcement documentation.
3. Create the canonical governance manifest and tracked ruleset definitions.
4. Implement bootstrap and read-only drift verification.
5. Add clean-history reconstruction and disposable GitHub enforcement tests.
6. Register this audit and policy in the documentation registry and inventory through the established registry reconciliation process.
7. Keep GOV-001 open until live enforcement and portability proof obligations pass.

## Evidence references

- Audited source ref: `dev/architecture-audit-quality` at `76d2cdff3d4609099fb0172af851c7de721e686f`.
- Live ruleset: GitHub repository ruleset `31077728` (API read-back performed 2027-01-02).
- Repository comparison at audit time: development branch was 5 commits ahead and 0 behind `main`.
- See the tracked source paths in the Scope and method section for reproducible inspection targets.
