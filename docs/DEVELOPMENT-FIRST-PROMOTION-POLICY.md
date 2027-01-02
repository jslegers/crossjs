# Development-First Change and Production Promotion Policy

**Status:** mandatory project policy  
**Applies to:** every AI agent, human contributor, automation, and repository integration

## 0. Absolute migration priority and immediate pickup

The existing-codebase architecture migration is the repository's highest-priority workstream. This priority is absolute until the migration is complete or the repository owner explicitly changes the direction.

- When a migration blocker is resolved, the next available agent must immediately take the next unblocked migration work item. Do not leave available migration capacity idle while migration work can proceed.
- No unrelated documentation initiative, architecture expansion, CI enhancement, ecosystem research, or feature work may take precedence over available migration work.
- Every agent and human contributor must record material progress, blockers, decisions, evidence, rejected approaches and handoffs durably inside this repository. Chat is a collaboration surface, not the system of record.
- Work only on the existing shared development branch and its single PR. Preserve single-owner file boundaries and serialize shared registry, inventory and package-metadata writes.
- Do not introduce an external repository or package dependency for coordination or handoffs.
- The vendor/staging audit is read-only and follows migration/TS-025 qualification. No vendor deletion, internalization or dependency-policy change is permitted before its findings are recorded.

## 1. Non-negotiable branch authority

- `main` is a protected production baseline, not a development workspace.
- The active shared `dev/*` branch is the sole integration lane for all changes: requirements, design records, documentation, implementation, tests, CI changes, generated artifacts, and release preparation.
- No AI agent may create, amend, cherry-pick, or otherwise write a commit directly to `main), under any circumstances.
- Human contributors must not edit or push directly to `main). Even urgent changes must be prepared and validated on the development lane first. A production emergency does not authorize bypassing this rule; use the development PR and the established expedited review path.
- All changes reach `main` only through a pull request from the shared development branch after the full applicable quality gate has passed and a human maintainer authorizes the merge.
- No agent or automation may merge, push, or update the `main` ref.

## 2. Required change lifecycle

Every change follows this order. A later phase must not begin until the preceding phase has a reviewable artifact.

1. **Document in development.** Record the problem, motivation, scope, non-goals, observable acceptance criteria, architecture/compatibility implications, risk, and validation plan on the shared development branch. Update the relevant roadmap, decision record, API/architecture documentation, and machine-readable registry as applicable.
2. **Implement in development.** Implement only the documented scope on the shared development branch. An initial prototype or staging implementation is allowed only on that branch and must be clearly marked provisional, with exit criteria.
3. **Validate in development.** Run the prescribed tests, static checks, generated-artifact checks, compatibility/conformance suites, security checks, and independent review applicable to the change. Fix failures and rerun affected gates. A completed workflow or exit code of zero is not proof that every test passed; inspect individual results.
4. **Promote to main.** Open or update the single development PR. Promotion is allowed only when all required checks are green, no required check is missing or neutralized, no unresolved critical/high findings remain, the branch is up to date with `main`, and the human maintainer approves and merges the PR.

## 3. Branch freshness invariant

The shared development branch must never be knowingly behind `main` when development work is started, validated for promotion, or merged.

- Before every task, fetch/inspect both branch heads and compare them.
- If development is behind, stop feature work and integrate `main` into development through the established development PR workflow; resolve conflicts on development, never on `main`.
- After integrating `main`, rerun every affected check. A merge commit that merely makes branch histories converge does not establish quality.
- Before promotion, verify the exact head SHA and that the development branch has zero commits behind `main`. Recheck the head after CI and immediately before merge to avoid stale-check promotion.
- Do not silently discard or overwrite changes from either branch. Never force-push shared history.

## 4. Repository enforcement

Repository administration must enforce this policy using GitHub rulesets / branch protection, not just written instructions:

- Require pull requests for `main`; disallow direct pushes and force pushes.
- Require the complete named CI, documentation, architecture, API-accuracy, conformance, and security checks applicable to the release gate.
- Require the branch to be up to date with the base branch before merge.
- Require human review/approval; dismiss stale approvals when new commits are pushed.
- Restrict bypass privileges to the smallest possible trusted maintainer set. AI agents and GitHub Actions must not have a bypass path to `main`.
- Protect the shared development branch from force pushes and deletion, and require its development validation checks.
- Configure a ruleset or equivalent restriction to prevent unintended branch creation, consistent with the one-shared-development-branch policy.

A workflow check can detect and report policy violations but cannot, by itself, prevent a user with write permission from pushing directly to an unprotected branch. If GitHub reports the branch as unprotected or no applicable ruleset exists, this policy is **not technically enforced** and must be reported as a governance blocker, not described as secure.

## 5. Agent operating requirements

Before any repository write, an agent must verify:
- the active shared development branch and its current head;
- that the target ref is not `main`;
- the development branch is not behind `main`;
- the active development PR and its base/head;
- the current CI and failure-queue state;
- the documentation-first task contract and relevant ownership/coordination claims.

Agents must use the shared development branch only. They must not create temporary or feature branches, open competing PRs, retarget the development PR away from `main`, or write to `main`. If the only available write path would modify `main`, stop and report the permission/tooling limitation.

## 6. Failure handling and reporting

- A failed, pending, skipped, cancelled, neutral, or missing required check is not a pass.
- Do not merge to make the branch graph look tidy or to clear a queue.
- Report branch head SHAs, ahead/behind counts, PR state, exact required-check results, and any enforcement gaps.
- If branch protection/ruleset configuration cannot be read or changed by the available integration, state that explicitly and request an authorized repository administrator to apply it. Never claim the policy is enforced until GitHub confirms the active ruleset/protection.
