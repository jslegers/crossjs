# Historical Research Methodology

**Generated from:** conformance/project-history.json and conformance/ai-development-research.json.

## Evidence hierarchy

1. Direct maintainer instructions and explicit decisions.
2. Review comments and PR discussions.
3. Merged PR descriptions and linked implementation evidence.
4. Commit messages and parent relationships.
5. Source code, tests, conformance fixtures, audit reports and CI results.
6. Retrospective interpretation, clearly labelled as inference.

## Attribution rules

Git author/committer metadata records a Git identity, not the cognitive origin of a change. Do not infer human or AI authorship from the account name alone. Attribute maintainer direction only when supported by a direct statement. Label proposals as agent-proposed only where evidence identifies that origin; otherwise use unknown or repository-evidence.

## Decision reconstruction

For each candidate decision, record stable ID, status, attribution, decision text, motivation, alternatives, evidence, consequences, dependencies, revisit conditions and successor decisions. Preserve prior status and chronology. Never retroactively describe a proposal as accepted merely because related code later appeared.

## Snapshot completeness

The initial main-branch archive contains 4328 commits across 44 pages. A separate development-branch delta contains 353 commits through 2027-01-01T18:36:19Z (captured at immutable tip d700c3f233664a128ec2f071ebd5c54f1aa9367d, with explicit pagination and first-parent continuity verification); it excludes its own archive-creation commit and later commits. The PR archive contains 197 records. The repository-wide discussion snapshot contains 103 issue comments, 1 inline review comments, 1 submitted reviews and 1 review threads. Review/thread endpoints were checked for 9 PRs; remaining PR review history is not yet certified complete.

## Regeneration and verification

Run node scripts/docs/project-history/generate.cjs to regenerate the publications, node scripts/docs/project-history/generate.cjs --check to detect drift, and node --test test/scripts/project-history.test.cjs for focused validation. The dedicated project-history GitHub Actions workflow runs the check and tests when relevant files change.

## AI-first experiment method

1. State the bottleneck and falsifiable hypothesis.
2. Record a baseline from comparable work items.
3. Change one process or tooling variable where practical.
4. Apply the change to real roadmap work.
5. Capture exact artifacts, commands, tool outcomes and CI evidence.
6. Compare throughput and quality metrics.
7. Inspect failure modes, selection bias and confounding factors.
8. Retain, revise or revert based on evidence.
9. Record limitations and replication instructions.

## Metrics and limitations

- **verified-throughput** (verified work items per time window): Stratify by task size and risk; count only Definition-of-Done completions.
- **cycle-time** (claim/start to verified completion): Segment by task size, risk and waiting on CI.
- **human-intervention** (human interventions and approval points per work item): Separate required governance from avoidable toil.
- **agent-tool-friction** (tool calls, retries, context reloads and failed operations): A workflow friction proxy, not a measure of intelligence.
- **collision-rate** (overlapping edits, stale claims, ref conflicts and duplicate work): Control for file-scope complexity.
- **quality** (escaped defects, regressions, review findings and post-merge fixes): Never trade quality away for speed.
- **verification-completeness** (applicable checks run, pass, fail, skipped or unavailable): A skipped check is not a pass.
- **rework** (repair iterations and reverted changes): Interpret alongside task complexity and discovery quality.
- **evidence-quality** (claims supported by reproducible artifacts): Do not accept self-reported completion without proof.
- **ci-efficiency** (validation cost relative to relevant defect detection): Focused checks must not replace required full gates.
- **context-efficiency** (repeated repository reads and stale-context corrections): Collect only when reliably observable.

No causal productivity claim should be made from isolated anecdotes. Record sample sizes, task mix, confounders and missing data.
