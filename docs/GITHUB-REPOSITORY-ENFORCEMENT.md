# GitHub repository enforcement

This document records the repository settings needed to enforce the [development branch and pull request protocol](../CONTRIBUTING.md) at the GitHub level.

## Automated policy check

`.github/workflows/development-lane.yml` defines a `Development lane policy` check. For pull requests targeting `main`, it verifies that:

- the PR comes from the in-repository shared branch `dev/architecture-audit-quality`;
- the PR is the only open PR targeting `main`;
- normal development is not being proposed through a fork or a second PR.

The workflow also runs weekly and on manual dispatch to audit the open-PR state. It uses read-only repository and pull-request permissions.

The shared branch name is intentionally pinned in this workflow. If the project deliberately renames its shared branch, update the workflow and this document together in the existing development PR before using the new name.

## Required GitHub settings for `main`

The GitHub App connection available to the automation can read repository metadata and write repository contents, but it cannot read or modify branch-protection settings. A read of the branch-protection endpoint returned HTTP 403 (integration permission denied). The repository currently has no repository rulesets (the rulesets API returned an empty list). Therefore these administrative settings must be applied by a repository administrator in GitHub Settings.

Open **Settings → Rules → Rulesets** (or **Settings → Branches** for classic branch protection) and configure a rule targeting exactly `main`:

1. Require a pull request before merging.
2. Require at least one approving review if an independent reviewer is available. For a solo-maintained repository, do not set an approval requirement that makes all merges impossible; retain the PR requirement and use documented self-review/checklist instead.
3. Require the `Development lane policy` status check after it has appeared on a pull request.
4. Require the applicable CI checks for the project, selected by their exact GitHub check names after inspecting recent successful runs.
5. Require branches to be up to date before merging (strict status checks).
6. Require all review conversations to be resolved.
7. Block force pushes and branch deletion.
8. Do not configure routine bypass actors. Keep administrator bypass disabled where the selected GitHub ruleset/plan permits it.
9. Prefer squash merging or rebase merging; enable linear history only if the selected merge method and current project workflow support it.

Do not guess status-check names or mark a check as required before it has reported a result on GitHub. Required checks must be selected from actual check runs to avoid accidentally blocking all merges.

## Limits of the one-branch / one-PR guarantee

GitHub's normal branch protection and rulesets can protect `main`, require PRs and checks, and prevent force pushes or deletion. They do not provide a general-purpose "only one open PR" switch. The workflow above supplies that additional merge gate, provided its check is made required on `main`.

A workflow cannot prevent a user with sufficient repository permissions from creating or pushing an unrelated branch. Strong push restrictions depend on repository ownership type and GitHub plan; classic branch push restrictions are limited for personal repositories. The current repository is user-owned, so the practical enforcement is: protect `main`, require the policy check, and reject every noncanonical or competing PR into `main`.

The current GitHub integration cannot administer rulesets or classic branch protection. The absence of rulesets was verified, but classic branch protection could not be inspected due to the integration's missing administration permission. Do not interpret that as proof that no classic rule exists.

## Administrator completion checklist

- [ ] Create or update the `main` ruleset / branch protection rule.
- [ ] Require PRs and disable force pushes/deletion.
- [ ] Require the `Development lane policy` check and the verified CI checks.
- [ ] Set review requirements appropriate to the number of maintainers.
- [ ] Verify a test PR from a noncanonical branch fails the policy check.
- [ ] Verify a second simultaneous PR targeting `main` fails the policy check.
- [ ] Verify the active shared-branch PR passes the policy check.
- [ ] Revisit the settings whenever CI job names or the shared branch name change.


## AI quality check

After the AI review workflow has produced a successful run on the default branch and the exact check name is visible in GitHub, add **Independent AI review** as a required status check for `main`. Do not guess the check context before GitHub has registered it.

The AI review is limited to the canonical in-repository shared development branch. It uses Copilot inference with `copilot-requests: write`, read-only repository/pull-request permissions, no enabled agent tools, and no repository-code execution in the review job. The repository owner must have an active GitHub Copilot entitlement that permits Copilot CLI requests; the workflow uses the short-lived Actions token and does not require a personal token secret. If Copilot entitlement or service access is unavailable, the review check fails and must be treated as unavailable—not as an AI pass. Critical/high findings and insufficient review context fail the check. Review reports are retained as 14-day artifacts.

The failed-CI diagnosis workflow uses the `workflow_run` event and therefore must exist on the default branch before it can react to CI completions. It is advisory: it generates a diagnosis artifact and does not replace the original failing CI status or make repository changes.

Do not configure the AI diagnosis workflow as a required check. Do not treat an AI pass as proof of correctness or as a substitute for deterministic CI. Keep the existing CI and development-lane policy checks required as appropriate.
