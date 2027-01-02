# Contributing to CrossJS

## Development branch and pull request protocol

CrossJS uses one shared development integration branch and one development pull request into `main`. This is the project's default workflow for all ongoing development: features, bug fixes, refactors, tests, documentation, build changes, compatibility work, and release preparation.

The purpose is to keep integration centralized, make the complete in-flight change set visible, and reduce merge conflicts caused by parallel feature branches and competing pull requests.

### Branch roles

- **`main` — production source of truth.** It contains the production-ready codebase. Changes reach `main` only through a human-approved development PR after all required validation gates pass. Direct edits and pushes to `main` are prohibited for AI agents and must be avoided by human contributors.
- **One shared development branch — integration lane.** All normal development is committed to the same shared branch. The current branch is identified in the active development PR. Do not create a separate branch for an individual feature, fix, audit, test suite, or documentation task.
- **One development PR — review and merge lane.** Keep one open PR from the shared development branch into `main`. It is the single integration and review surface for the proposed change set. CI and review discussion may point to repository-owned evidence, but the PR is not the canonical record. Do not open parallel development PRs.

The branch name may evolve when the project enters a new milestone, but there must be only one active shared development branch and at most one open development PR at a time. After a PR is merged, continue on the same branch and open the next PR only when new changes are ready.

### No GitHub Issues; repository records are canonical

GitHub Issues are prohibited for all CrossJS project purposes. Do not create issues for tasks, bugs, audits, research, decisions, questions, agent coordination or handoffs. Do not use issue comments as durable evidence or project records. No workflow or contribution process may require GitHub Issues access.

Chat, model memory and PR discussions are communication only, never canonical project history. Create or update repository-owned machine-readable records first, with human-readable Markdown companions where useful. PR discussions may point to these records but must not replace them. Existing issue archives in `conformance/governance/` are historical migration records only.

### AI-first task execution

CrossJS uses an AI-first execution model for routine development. The repository-wide agent contract is in [`AGENTS.md`](AGENTS.md), the task lifecycle and escalation policy are in [`docs/AI-DEVELOPMENT.md`](docs/AI-DEVELOPMENT.md), the ecosystem compatibility strategy is in [`docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md`](docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md), and the machine-readable Definition of Done is in [`.github/ai-development-policy.json`](.github/ai-development-policy.json).

AI agents are expected to perform repository investigation, ecosystem research, planning, implementation, regression-test authoring, validation, routine repair, and an independent review pass. Compatibility work follows the ecosystem-driven strategy and preserves implementation independence. Every task must have observable acceptance criteria and recorded validation evidence. Failed checks and review findings should be returned to the implementation agent for repair, with a bounded retry loop.

Human input is reserved for consequential ambiguity, breaking API or architecture decisions, unresolved critical/high risk, repository permissions or secrets, and production release/deployment authorization. AI confidence is not evidence; tests and independent verification remain mandatory. Until a dedicated reviewer workflow is implemented, an agent-assisted review must not be represented as a GitHub approval or required status check.

### AI quality assurance

Deterministic CI remains the automated verification gate. Copilot-dependent AI review and CI-diagnosis workflows are disabled. Use a manual, independent ChatGPT-assisted review and diagnosis when appropriate; record findings and evidence in repository-owned machine-readable records (with Markdown where useful). PR discussion may link to those records but is not their substitute. This manual assessment is not a GitHub approval or an enforced status check. AI review findings are evidence to investigate, not automatic truth. Critical/high findings block task completion until corrected or explicitly resolved by the maintainer.

### Draft-first design and decision records

Prefer a useful working draft and incremental evidence-driven refinement over speculative pre-design. Maintain explicit observable contracts and safety boundaries, but allow implementation and tests to change provisional assumptions. Consequential decisions must be logged in docs/DECISION-LOG.md and docs/DECISION-LOG.json with stable IDs, motivation, alternatives, evidence, status and revisit conditions. See docs/STRATEGY-EXECUTION-PROTOCOL.md.

### Mandatory document–implement–validate–promote sequence

Every change must be documented first on the shared development branch, implemented there, and fully validated there before promotion. The development branch must be checked against `main` before work and before merge; if it is behind, synchronize it through the development PR workflow and rerun affected checks. No AI agent or automation may write to `main`, and human contributors must not make direct edits or pushes to `main`. The complete requirements and enforcement contract is in [`docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md`](docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md).

### Day-to-day workflow

1. **Check the integration lane first.** Before starting work, inspect the active development PR, its branch, latest commit, checks, review comments, and current relationship to `main`.
2. **Work on the shared branch.** Add every normal change directly to the active shared development branch. Coordinate overlapping edits before committing; do not create side branches to work around coordination.
3. **Keep commits focused.** Use small, logically grouped commits with descriptive messages. A single PR may contain many commits and workstreams; the one-branch/one-PR rule does not require one giant commit.
4. **Preserve unrelated work.** Inspect the current diff before editing. Do not overwrite, revert, force-push over, or silently remove another contributor's changes. If a change conflicts with in-progress work, coordinate and resolve it on the shared branch.
5. **Validate each meaningful change.** Run the relevant tests, checks, generators, and build steps. Record exact commands and outcomes in repository-owned evidence records; the PR may link to them but is not their canonical location. Clearly distinguish passed, failed, skipped, unavailable, and not-yet-run checks. Never describe a check as passing unless it was actually run and passed.
6. **Keep the PR current.** Integrate updates from `main` into the shared branch regularly, resolve conflicts there, and rerun affected checks. Prefer normal fast-forward/integration updates; do not rewrite shared history or force-push as a routine workflow.
7. **Review in the same PR.** Address review feedback by adding commits to the shared branch. Keep discussion, evidence, and follow-up fixes in the existing PR rather than opening another PR.
8. **Merge deliberately.** Merge the development PR only when its required reviews and applicable checks pass, the diff is understood, and the release or milestone criteria are met. Do not merge merely to clear the PR queue.

### Multiple workstreams and contributors

Workstreams may proceed in parallel as tasks, but they must integrate into the same shared branch and be reviewed through the same PR. Coordinate file ownership and sequencing where changes overlap. Use commit boundaries, PR sections, task lists, labels, and clear commit messages to keep work reviewable without creating additional branches or PRs.

Contributors who cannot push to the shared branch should submit patches or coordinate their changes with a maintainer for integration into that branch. A fork may be used where repository permissions require it, but it must not create a competing development PR; the maintainer integrates the contribution into the one active development lane.

### Production and emergency changes

Do not use `main` as a parallel development lane. Routine production changes must enter through the shared development PR.

There is no direct-to-`main` hotfix exception. Urgent work must still be documented, implemented, and validated on the shared development branch, then promoted through the development PR using an expedited human review when warranted.

### After a development PR is merged

After merging, synchronize the shared development branch with the new `main` baseline. Continue using the same shared branch as the integration lane. Open the next development PR from that branch only when there are new changes to propose. At all times, maintain no more than one open development PR.

### Non-negotiable project defaults

- One production branch: `main`.
- One shared development branch.
- One open development PR into `main`.
- No parallel feature branches or competing development PRs.
- All normal code, tests, documentation, and build changes use the shared lane.
- No unverified test, compatibility, or release claims.
- No destructive history rewrites or overwriting collaborators' work.

This protocol is the default for all future CrossJS development. Changing it requires an explicit maintainer decision and an update to this document.



## Durable research and audit records

All contributors and agents must follow [the durable audit, research and design record policy](docs/DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md). Audits, research, experiments, design and architecture investigations that may inform future work must be recorded in the repository itself. Chat sessions and PR conversations are communication channels, never the canonical project history. Record findings incrementally, before downstream roadmap, documentation or implementation decisions rely on them. Preserve evidence, methods, assumptions, alternatives, negative results, uncertainty and follow-up work. Register and index new records through the established documentation process.
