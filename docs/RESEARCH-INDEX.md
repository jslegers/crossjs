# CrossJS Research and Documentation Index

This index separates normative architecture, historical research, machine-readable project knowledge and implementation evidence.

## Start here

- [Migration and documentation track status](MIGRATION-AND-DOCUMENTATION-STATUS.md) — point-in-time status of the architecture migration (ARCH-MIG) and historical research/documentation (HIST-001) tracks on PR #197, including next steps.
- [Project history and design research](PROJECT-HISTORY-RESEARCH.md) — chronological research paper covering the captured repository history, major architectural decisions, evidence and unresolved questions.
- [Core architecture](CORE-ARCHITECTURE.md) — current normative logical architecture.
- [Architecture evolution history](ARCHITECTURE-EVOLUTION-HISTORY.md) — how the architecture evolved and why earlier models were changed.
- [Design decision reference](DESIGN-DECISION-REFERENCE.md) — stable decision IDs, motivations, alternatives, evidence and consequences.
- [Historical research methodology](HISTORICAL-RESEARCH-METHODOLOGY.md) — evidence hierarchy, attribution rules, completeness boundaries and reproducibility.
- [AI-first development research](AI-FIRST-DEVELOPMENT-RESEARCH.md) — research mission, hypotheses, experimental method and candidate metrics.
- [Audit and testing strategy](AUDIT-AND-TESTING-STRATEGY.md) — scope and limits of current audits and validation.

- [Durable audit, research and design record policy](DURABLE-RESEARCH-AND-AUDIT-RECORDING-POLICY.md) — mandatory rule that repository artifacts, not chat sessions, preserve all material research and audit evidence.
- [Repository portability and durable-integrity audit](audits/REPOSITORY-PORTABILITY-AUDIT-2027-01-02.md) — point-in-time audit of tracked governance, live GitHub enforcement, fork/fresh-history survival and reconstruction requirements.
- [Multi-agent concurrency operating model — initial findings and next steps](audits/MULTI-AGENT-CONCURRENCY-OPERATING-MODEL-2027-01-02.md) — records the ten-contributor operating model, the current single-branch policy conflict, and the recommended migration/concurrency work sequence.
- [Multi-agent isolation and integration design — candidate evaluation](audits/MULTI-AGENT-ISOLATION-AND-INTEGRATION-DESIGN-2027-01-02.md) — compares isolation models and proposes repository-contained, append-oriented handoff capsules on the existing development branch; the former separate-repository proposal is withdrawn, and implementation/pilot validation remain outstanding.
- [Repository-contained agent handoff capability](AGENT-HANDOFF-CAPABILITY.md) — executable first draft of the in-repository manifest schema, Git-bundle creation, verification and clean-clone recovery protocol; exact-head tests and multi-contributor pilot remain outstanding.

## Machine-readable sources

| Source | Purpose |
|---|---|
| `conformance/project-history.json` | Historical phases, archive manifest, completeness and commit-message analysis |
| `conformance/project-decisions.json` | Curated historical decisions and their provenance |
| `conformance/ai-development-research.json` | AI-first research questions, principles, methods and metrics |
| `conformance/history/commit-history-main-*.json` | Complete captured main-branch commit metadata and full messages (4,328 records) |
| `conformance/history/commit-history-dev-after-main-2027-01-01.json` | 353-record shared development-branch checkpoint after the captured main baseline |
| `conformance/history/pull-request-history.json` | Complete captured PR descriptions and metadata, with PR #197's original and refreshed descriptions preserved |
| `conformance/history/key-pull-request-discussions.json` | 97 selected issue comments across five high-value PRs; review threads/reviews checked for PR #197 and none found |
| `conformance/history/repository-discussion-comments-2027-01-01.json` | All 112 repository issue comments, one inline review comment, one submitted review and one review thread; review endpoints checked across all 197 PRs |
| `docs/RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md` | Evidence-backed research on RAPIDS portability, CI workflows, memory/resource contracts and optional GPU integration; not an implementation claim |
| `docs/PECULIARVENTURES-ECOSYSTEM-AUDIT.md` | Research audit of Peculiar Ventures ecosystem integration, provenance and compatibility considerations |
| `conformance/history/repository-refs-2027-01-01.json` | Point-in-time inventory of two current branches, zero tags and zero releases |
| `conformance/history/decision-log-snapshot-2027-01-01.json` | Exact 26-record baseline snapshot of the existing decision log |
| `conformance/history/audit-catalog-snapshot-2027-01-01.json` | Exact 10-audit baseline snapshot with scope and non-proof boundaries |
| `docs/DECISION-LOG.json` | Existing decision log; retained separately pending deliberate consolidation |
| `conformance/audit-catalog.json` | Machine-readable audit scope and evidence limitations |
| `docs/ROADMAP-WORK-REGISTRY.json` | Current work ownership, dependencies, leases and completion evidence |

## Generation and verification

Regenerate the historical publications:

```sh
node scripts/docs/project-history/generate.cjs
```

Verify that generated documents are current:

```sh
node scripts/docs/project-history/generate.cjs --check
node --test test/scripts/project-history.test.cjs
```

The dedicated GitHub Actions workflow runs these checks when the historical research sources or generated publications change.

## Important status distinction

The six-layer logical architecture is accepted. Physical source-tree migration is a separate, incremental activity and must not be described as complete until its milestones and evidence qualify it. Historical records preserve earlier architectures as historical decisions rather than deleting or rewriting them.

## Completeness warning

The current archive captures 4,328 main-branch commits, a 353-commit development-branch checkpoint, all 197 PR descriptions and a point-in-time inventory of two current branches, zero tags and zero releases. The archive does not recover deleted/abandoned refs or establish historical refs that no longer exist. Current issue-comment, inline-review-comment and submitted-review inventories were checked across all 197 PRs. Do not delete the original repository until remaining historical refs and all required evidence families have been reconciled and independently verified.
