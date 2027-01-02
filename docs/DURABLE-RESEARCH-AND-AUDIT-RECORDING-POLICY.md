# Durable Audit, Research and Design Record Policy

**Status:** mandatory repository policy  
**Applies to:** all human contributors, AI agents, automated research workflows and repository integrations.

## 1. Canonical record principle

The repository is the durable source of truth for project knowledge. Chat sessions, agent context, issue comments, pull-request conversations, transient tool output and local notes are not canonical records and must never be the only location containing valuable work.

Every audit, investigation, research effort, experiment, design exploration, architecture analysis, consequential reasoning process or decision that may inform future work MUST be recorded in the repository itself. This requirement applies even when the work does not immediately result in code changes or a roadmap item.

A chat may be used to communicate, discuss or summarize findings. It is not the archive. Losing a chat must not lose project knowledge, evidence, options, conclusions or next steps.

## 1A. Prohibited external and conversational record systems

GitHub Issues are not part of the CrossJS workflow. Contributors, agents and automation MUST NOT create GitHub Issues for tasks, bugs, audits, research, decisions, questions, agent coordination, handoffs or any other project purpose. Existing issue archives under `conformance/governance/` are historical migration artifacts only; they do not authorize or establish a continuing issue workflow.

Issue comments MUST NOT be used as durable evidence, findings, decisions, task specifications, progress records or handoffs. No repository workflow, test, build, governance check, agent protocol or contribution process may require GitHub Issues access, issue state, issue comments, issue labels or issue webhooks.

Chat conversations, model memory, local agent context, transient tool output and pull-request discussions are communication surfaces only. None is a canonical project record. Material information from any such surface MUST be transferred into the appropriate repository-owned machine-readable record (with human-readable Markdown where useful) before it is treated as an accepted finding, decision, work item, evidence or handoff. A pull request may link to repository records and facilitate review, but its discussion cannot substitute for them.

Repository policy cannot technically prevent a person with unrestricted GitHub permissions from opening an issue outside the repository workflow. CrossJS does not rely on host-side issue restrictions: its own contributors, agents and automation are prohibited from creating or depending on issues, and repository validation must detect issue-dependent workflow or policy regressions where feasible.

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

Before starting or repeating a substantial investigation, contributors should consult the existing research index, relevant audits, decisions, historical issue archives (where relevant), repository records linked from pull requests and domain documentation. Extend or correct an existing canonical record where appropriate instead of creating a competing account. Create a new record when the question, evidence or scope is materially distinct, and cross-link related records. This is intended to reduce duplicated investigation and prevent humans and agents from spending time and tokens rediscovering already established knowledge.

Capture should be timely and proportionate: record material knowledge when it is discovered, not only when a milestone closes. A concise dated entry or linked review record is sufficient for a small adjustment; a substantial investigation requires a reproducible record appropriate to its scope. Where a review or discussion occurs in an ephemeral channel, transfer its material conclusions and rationale into the repository before treating the work as settled. The channel itself is only a pointer, never the durable record.

The objective is cumulative institutional knowledge: each contribution should leave the codebase, its documentation or its governed records better informed, so that future human and machine contributors can build on prior work rather than reconstruct it from disappearing conversations.

## 10. Multi-agent concurrency and migration requirements

### 10.1 Concurrency is a first-class architectural requirement

CrossJS MUST support at least ten concurrent human or autonomous AI contributors working on independent research, audits, reviews, documentation, experiments and implementation tasks without one contributor unnecessarily blocking another or silently interfering with another contributor's unintegrated work.

This is a first-class architectural requirement of repository migration and the resulting development environment. A migration that produces a portable repository but leaves contributors dependent on a shared mutable workspace, global serialization or fragile manual coordination is incomplete.

### 10.2 Migration priority must not suspend independent work

Repository migration and portability are the highest-priority architectural workstream. However, that priority MUST NOT impose a repository-wide freeze or make migration completion a prerequisite for independent audits, research, reviews, documentation or experiments.

Contributors should continue independent work in isolated workspaces and record the exact base ref/commit, assumptions and migration-sensitive dependencies of their findings. If migration changes an assumption or interface, affected work should be flagged for targeted reassessment rather than discarded or globally halted.

Only a concrete dependency, shared-resource constraint or demonstrated conflict justifies delaying a particular task. Priority is not a blanket lock.

### 10.3 Isolation, coordination and integration

The concurrency architecture MUST provide, or establish a tested path toward, the following capabilities:

- **Isolated workspaces:** each implementation or experiment has an independent working tree, branch or equivalent isolation boundary. Contributors must not rely on a shared mutable checkout.
- **Narrow ownership and claims:** concurrent work is discoverable through durable task claims describing scope, owner, affected files/interfaces where known, dependencies, status and resulting artifacts. Claims coordinate work; they must not become broad or indefinite file locks.
- **Independent knowledge capture:** contributors can create separate, append-oriented research and review records without needing simultaneous write access to one shared document. Consolidation should happen as a separately reviewable integration activity.
- **Controlled integration:** changes are integrated through reviewable commits and the development integration lane. No contributor may overwrite another contributor's unintegrated work or bypass development-first governance.
- **Conflict detection and recovery:** overlapping changes, stale assumptions and incompatible interfaces are surfaced explicitly. Abandoned or interrupted work remains recoverable from durable branches, commits and records.
- **Discoverable coordination:** contributors can find active claims, existing findings, relevant decisions and integration dependencies from repository-backed records, without relying on chat history.
- **No unnecessary global locks:** locks, reservations and serialization must be limited to the specific shared resource or operation that genuinely requires them, with an owner, reason and release condition.

### 10.4 Ten-contributor acceptance test

The migration and concurrency design MUST be validated in a disposable repository/workspace scenario with at least ten concurrent contributors. The test should include independent research/audit artifact creation, documentation changes, isolated implementation changes and at least one deliberately overlapping change.

Acceptance requires evidence that:

1. All ten contributors can make progress concurrently without sharing a mutable working directory.
2. Independent work can be committed and retained without one contributor overwriting another's work.
3. Genuine overlaps are detected and reported for targeted resolution.
4. Independent artifacts can be integrated without losing evidence, rationale or provenance.
5. Interrupted or abandoned work can be discovered and recovered.
6. Task ownership and dependencies are discoverable from durable repository records.
7. The scenario can be repeated after reconstructing the repository in a fresh-history destination, without depending on the original Git history.
8. Development-first promotion controls remain intact; no AI contributor can write directly to `main`.

The test report MUST record the setup, contributor/workspace model, commands or automation, overlap scenarios, observed results, failures, limitations and the exact repository ref tested. Until this evidence exists, ten-contributor concurrency MUST be reported as an unverified requirement, not a delivered capability.

### 10.5 Workstream separation

Migration, concurrency architecture, independent audits/research and implementation may be coordinated as distinct workstreams. The migration workstream may define shared interfaces and integration constraints, but must not claim exclusive ownership of unrelated research or block independent contributors from producing durable findings.

Where a shared foundational file or interface is genuinely contested, contributors should work in isolation and coordinate at the integration boundary. The preferred response is decomposition, separate artifacts or a small interface agreement—not a global pause of the contributor swarm.
