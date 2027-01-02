# Durable Audit, Research and Design Record Policy

**Status:** mandatory repository policy  
**Applies to:** all human contributors, AI agents, automated research workflows and repository integrations.

## 1. Canonical record principle

The repository is the durable source of truth for project knowledge. Chat sessions, agent context, issue comments, pull-request conversations, transient tool output and local notes are not canonical records and must never be the only location containing valuable work.

Every audit, investigation, research effort, experiment, design exploration, architecture analysis, consequential reasoning process or decision that may inform future work MUST be recorded in the repository itself. This requirement applies even when the work does not immediately result in code changes or a roadmap item.

A chat may be used to communicate, discuss or summarize findings. It is not the archive. Losing a chat must not lose project knowledge, evidence, options, conclusions or next steps.

## 2. Record before downstream use

Before using research or audit findings as the basis for implementation, documentation claims, architecture changes, roadmap work items or milestones, the agent must first persist the supporting research in an appropriate repository artifact.

Do not defer recording until the end of a long session. Record findings incrementally at meaningful checkpoints so that interruption, context loss or session termination cannot erase completed work.

If the task is exploratory and no decision is reached, preserve the exploration and its unresolved questions. Negative results, rejected alternatives and reasons for rejection are valuable research and must not be discarded.

## 3. Where records belong

Choose a durable, discoverable location consistent with the existing documentation structure:

- Audits: `docs/audits/` or an established domain-specific audit document.
- Design and architecture research: the relevant architecture/design document or `docs/research/`.
- Experiments and benchmarks: the relevant research record, with reproducible scripts/fixtures and machine-readable results where appropriate.
- Decisions: `docs/DECISION-LOG.md` and `docs/DECISION-LOG.json`, using stable IDs and synchronized entries.
- Roadmap consequences: the canonical roadmap and work registry, after the research record exists and the relevant coordination/claim process is followed.
- Operational or governance changes: the governing policy document and machine-readable configuration, with an audit/evidence record where useful.

Do not create a new parallel index or duplicate source of truth when an established document already owns the subject. Update the appropriate index, documentation registry and inventory whenever a new durable document is created, following the repository's documentation ownership and coordination process.

## 4. Minimum content for a durable audit or research record

Include the fields relevant to the work:

1. Stable title or identifier, date, status and scope.
2. Repository ref/commit, environment, tool or external source versions where relevant.
3. Question, motivation and intended use.
4. Method, commands, queries, assumptions and constraints.
5. Findings separated from hypotheses, interpretations and recommendations.
6. Evidence: file paths and line references, test output, metrics, API read-backs, source URLs and dates.
7. Alternatives considered, including rejected options and reasons.
8. Limitations, unknowns, confidence and unverified claims.
9. Consequences for architecture, implementation, security, compatibility, operations or roadmap.
10. Follow-up actions, owners/coordination references and links to related records.

Never fabricate evidence or imply that an unrun test, unverified setting or inaccessible source was checked. Mark partial, stale, unavailable and inferred information explicitly.

## 5. Updating and preserving records

- Treat research records as maintained project artifacts, not disposable session summaries.
- Update an existing canonical record when new evidence supersedes it; preserve material prior conclusions and explain the change.
- Correct errors transparently with date/ref and rationale. Do not silently erase material findings or rejected alternatives.
- Link related audits, decisions, roadmap items, tests and implementation PRs so the evidence chain remains navigable.
- Prefer concise summaries with reproducible details and references over dumping unstructured logs.
- Do not commit secrets, private data, access tokens or sensitive personal information in research artifacts. Redact safely while preserving the reproducibility of non-sensitive evidence.

## 6. Agent completion requirements

An agent task that produces meaningful research, audit, design or architecture findings is not complete until those findings have been persisted to the repository on the shared development branch and the relevant documentation index/registry work has been handled or explicitly coordinated.

The completion report must identify the durable artifact path(s), branch and commit SHA, validation performed, and any registry/index reconciliation still outstanding. A PR comment or chat summary may point to the artifact but cannot replace it.

If repository write access is unavailable, the agent must clearly report that the record is not yet persisted and must not claim the research task complete. It should provide the prepared artifact content in a form that can be committed, but this is an exception path, not normal practice.

## 7. Enforcement and review

Reviewers must check that:

- Research supporting a design, architecture or roadmap proposal is recorded before the proposal relies on it.
- Audit findings and evidence are stored in the repository.
- Important alternatives, negative results and uncertainties are not omitted.
- New documents are registered and indexed through the established process.
- The repository contains enough context for a different agent or human to resume work without access to the original chat.

Failure to preserve material research is a process defect. It must be corrected before the dependent design, roadmap or implementation work is treated as complete.

## 8. Related policy

- `AGENTS.md` — repository-wide agent instructions.
- `CONTRIBUTING.md` — contributor workflow.
- `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md` — development-first change lifecycle.
- `docs/DECISION-LOG.md` and `docs/DECISION-LOG.json` — consequential decisions.
- `docs/RESEARCH-INDEX.md` — research discoverability.

## 9. Continuous institutional knowledge capture by humans and agents

This policy applies equally to human contributors and AI agents. It is not limited to formal audits, planned research tasks or end-of-task reports. At any point in the development lifecycle, material observations, corrections, adjustments, reviews, rationale, discoveries and lessons learned that could help current or future contributors MUST be recorded in the appropriate repository artifact.

Examples include (but are not limited to):

- Human or agent review findings, requested changes, accepted/rejected review suggestions and the rationale for resolution.
- Corrections to prior assumptions, documentation, tests, architecture descriptions or operational procedures.
- Implementation discoveries, unexpected behavior, compatibility findings, regressions and their verified causes.
- Small experiments, failed approaches, dead ends and useful negative results, even when they do not produce a deliverable.
- New constraints, risks, trade-offs, dependencies and implications discovered while doing otherwise unrelated work.

Before starting or repeating a substantial investigation, contributors should consult the existing research index, relevant audits, decisions, issue/PR-linked records and domain documentation. Extend or correct an existing canonical record where appropriate instead of creating a competing account. Create a new record when the question, evidence or scope is materially distinct, and cross-link related records. This is intended to reduce duplicated investigation and prevent humans and agents from spending time and tokens rediscovering already established knowledge.

Capture should be timely and proportionate: record material knowledge when it is discovered, not only when a milestone closes. A concise dated entry or linked review record is sufficient for a small adjustment; a substantial investigation requires a reproducible record appropriate to its scope. Where a review or discussion occurs in an ephemeral channel, transfer its material conclusions and rationale into the repository before treating the work as settled. The channel itself is only a pointer, never the durable record.

The objective is cumulative institutional knowledge: each contribution should leave the codebase, its documentation or its governed records better informed, so that future human and machine contributors can build on prior work rather than reconstruct it from disappearing conversations.
