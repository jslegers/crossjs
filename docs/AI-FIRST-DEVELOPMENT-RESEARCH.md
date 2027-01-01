# AI-first development research program

**Status:** Ongoing engineering research program.  
**Primary workflow:** ChatGPT agents operating through the GitHub integration/plugin against repository-native artifacts, one shared development branch and one integration PR when that is the active repository policy.

**Machine-readable research companion:** [`conformance/ai-development-research.json`](../conformance/ai-development-research.json). The historical evidence and design rationale are documented in the [project history research paper](PROJECT-HISTORY-RESEARCH.md), [design decision reference](DESIGN-DECISION-REFERENCE.md), and [research index](RESEARCH-INDEX.md). The machine-readable companion is intended to become the canonical source for structured principles, questions, experiments and metrics; this Markdown document remains a readable research narrative during the initial migration.

## 1. Research mission

CrossJS is not only a software library. It is also a practical research environment for discovering how complex, high-quality software can be developed with highly automated, streamlined, AI-first workflows and minimal routine human involvement.

The working hypothesis is that a repository can be structured so that ChatGPT agents can reliably:
- Understand the product, architecture, roadmap and current state.
- Discover and claim bounded work without colliding with other agents.
- Inspect source and evidence rather than relying on stale summaries.
- Design contracts, implement changes and create tests.
- Run or inspect deterministic CI and diagnose failures.
- Review their own work through a distinct verification pass or another agent.
- Repair defects, update docs and machine-readable registries.
- Coordinate through GitHub commits, PR comments, work registries and evidence ledgers.
- Hand humans only consequential decisions, permission boundaries and residual risks.

This is an empirical hypothesis, not a claim that current tooling already automates every step.

## 2. Quality is a hard constraint

The objective is not maximum autonomous code output or minimum elapsed time at any cost. Optimize for useful, verified engineering throughput while preserving:
- Correctness and behavioral compatibility.
- Security, privacy and least privilege.
- Reproducibility and traceability.
- Reviewability and maintainability.
- Honest reporting of uncertainty and incomplete checks.
- Human control over breaking changes, repository administration, merges, releases and external side effects.

A workflow optimization that reduces time but increases defects, rework, hidden risk or reviewer burden is not an improvement.

## 3. Research questions

1. What repository structure and documentation let agents recover architectural context accurately with minimal tool calls?
2. Which task specifications, registries and file-scope leases prevent multi-agent collisions?
3. Which GitHub integration operations are reliable for inspection, edits, commits, PR coordination and CI diagnosis?
4. How should tasks be decomposed so agents can work in parallel without shared-file contention?
5. Which tests and impact-analysis methods provide the strongest useful evidence per unit of CI cost?
6. How can an implementer and independent reviewer be separated or cross-checked?
7. Which failures can be diagnosed and repaired automatically, and where should automation stop?
8. How can generated docs, API inventories, architecture registries and roadmap status remain synchronized?
9. How do we measure human intervention, tool-call overhead, cycle time, rework, defect escape and evidence quality?
10. Which process changes generalize across milestones rather than merely optimizing one task?

## 4. Experimental method

Treat each significant workflow improvement as an experiment.

1. State the bottleneck and hypothesis.
2. Record a baseline from recent comparable tasks.
3. Change one process/tooling variable where practical.
4. Apply it to real roadmap work, not only synthetic demonstrations.
5. Capture exact artifacts, commands, tool outcomes and CI evidence.
6. Compare throughput and quality metrics.
7. Inspect failure modes, selection bias and confounding factors.
8. Retain, revise or revert the change based on evidence.
9. Document limitations and replication instructions.

Prefer small reversible experiments. Do not claim causation from a single anecdotal success.

## 5. Candidate metrics

Collect only metrics that can be obtained reliably and that do not require exposing secrets or unnecessary personal data.

| Dimension | Candidate measure | Interpretation |
|---|---|---|
| Throughput | Verified work items completed per time window | Count only items meeting Definition of Done |
| Cycle time | Claim/start to verified completion | Segment by task size and risk |
| Human involvement | Human interventions and approval points per work item | Distinguish required governance from avoidable toil |
| Agent effort | Tool calls, retries, context reloads and failed operations | Proxy for workflow friction, not intelligence |
| Collision rate | Overlapping edits, stale claims, ref conflicts and duplicate work | Lower is better, with scope complexity controlled |
| Quality | Escaped defects, regressions, review findings and post-merge fixes | Never trade away for speed |
| Verification | Applicable checks run, pass rate, skipped/unavailable rate | A skipped check is not a pass |
| Rework | Repair iterations and reverted changes | Interpret alongside task complexity |
| Evidence quality | Claims with reproducible supporting artifacts | Avoid self-reported completion without proof |
| CI efficiency | Validation cost versus relevant defect detection | Focused checks must not replace required full gates |
| Context efficiency | Repeated repository reads and stale-context corrections | Measure only where reliably observable |

Define units, collection method, sample size and limitations before comparing results. Avoid vanity metrics and composite scores that hide quality regressions.

## 6. GitHub-first operating model

The repository is the shared source of truth. Prefer durable, inspectable artifacts:
- `AGENTS.md` for repository-wide agent instructions.
- `.github/ai-development-policy.json` for machine-readable task and autonomy policy.
- Roadmap and work registry for priorities, dependencies, claims, leases and completion evidence.
- Design RFCs and synchronized decision logs for contracts and architecture.
- Tests, conformance fixtures, generated inventories and benchmarks for evidence.
- Commit history and the single active PR for integration state.
- CI workflow runs, job logs and artifacts for verification.

Agents must inspect the current branch head, PR, relevant files and registry blob SHA before writing. Use optimistic concurrency and re-fetch on conflict. Never overwrite another agent's work or use force-push to resolve a race. Follow the active single-branch/single-PR policy where applicable.

The GitHub plugin is an execution interface, not an oracle. Tool schemas and permissions may vary. Agents must discover available operations, obey exact schemas, inspect returned state, and distinguish successful writes from attempted writes. Do not assume that a missing tool, blocked operation or inaccessible artifact can be worked around safely.

## 7. Multi-agent collaboration

- Decompose work by contract and non-overlapping file scope.
- Claim exactly one dependency-ready work item using the current registry revision.
- Use leases and heartbeats; verify stale claims against commits and PR diffs before reclaiming.
- Assign explicit top-down and bottom-up responsibilities when both perspectives are useful.
- Share findings as evidence-backed artifacts, not vague summaries.
- Reconcile competing proposals before changing shared contracts.
- Serialize branch updates and registry writes where necessary.
- Keep one integration branch and PR when repository policy requires it.
- A reviewer must independently inspect the diff and evidence; it must not simply restate the implementer's report.

## 8. Safe autonomy boundaries

Agents may autonomously perform routine repository investigation, bounded implementation, tests, documentation, static analysis, CI inspection, ordinary bug fixes and reversible commits within granted permissions.

Require explicit human approval for actions including:
- Merge, release, deployment or publication.
- Breaking public API or compatibility guarantees.
- Core architecture or dependency-policy changes.
- Repository administration, permissions, secrets or security-policy changes.
- Irreversible external side effects or actions involving sensitive data.
- Accepting unresolved critical/high-severity risk.

A maintainer's explicit instruction may authorize a specific decision/action; do not generalize that authorization to unrelated work. Tool availability is not authorization.

## 9. Failure handling and repair loop

Classify failures before repair:
- Product defect.
- Test/fixture defect.
- Environment or infrastructure failure.
- Flaky or nondeterministic behavior.
- Tool/API failure.
- Stale context or concurrent-write conflict.
- Missing evidence or unsupported assumption.

Use bounded repair iterations. Preserve failing evidence, add regression coverage for product defects, rerun affected checks and request a fresh review. Do not weaken tests to obtain a green result. Stop and escalate when repair requires a consequential design decision, elevated permission or untrustworthy verification.

## 10. Research outputs

Over time, maintain:
- Workflow experiment records with hypothesis, baseline, intervention, results and limitations.
- A task/agent operating playbook.
- Reusable scripts for deterministic inventories, impact analysis, validation and evidence collection.
- CI artifacts and test-run ledgers.
- Failure taxonomy and repair effectiveness records.
- Architecture and dependency conformance reports.
- Recommendations for improving the GitHub/ChatGPT development loop.

Every new automation must have a threat model, permission model, deterministic behavior where possible, audit trail, failure handling and rollback path. Do not expose write credentials to untrusted code or run unreviewed agent-generated changes with elevated privileges.

## 11. Success criterion

The research succeeds when comparable complex milestones can be completed with fewer routine human interventions and less coordination/verification overhead, while maintaining or improving defect rates, compatibility evidence, reviewability, security and long-term maintainability. The outcome should be a repeatable engineering method, not merely a sequence of successful AI-generated patches.


## 12. Delivery protocol in active use

All roadmap and architecture work now follows [HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md): document precise milestones, implement a useful executable first draft, defer ordinary human review until initial evidence exists, initiate a structured human–AI dialogue about what was learned and the trade-offs, and iterate until human and AI agree the milestone is production-ready. Where pure-JavaScript implementation choice is uncertain, compare multiple independent implementations using shared conformance, smoke, differential and interoperability tests plus representative benchmarks. This sequencing does not waive early safety/legal/permission escalation or separate merge/release approval gates.
