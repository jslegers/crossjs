# CrossJS Documentation Architecture

**Generated from:** conformance/documentation-registry.json.

## Purpose

This registry makes documentation ownership explicit. Machine-readable records and source code are authoritative wherever designated; Markdown is generated where automation exists and remains explicitly human-authored only where narrative judgment or release curation is required. The registry is an initial inventory, not a claim that every repository document has already been migrated.

## Authority and generation inventory

| ID | Knowledge area | Authority | Current status | Sources | Publications | Generator |
|---|---|---|---|---|---|---|
| DOC-HIST-001 | Project history and design research | machine_registry | generated_and_validated | conformance/project-history.json<br>conformance/project-decisions.json<br>conformance/ai-development-research.json<br>conformance/history/** | docs/PROJECT-HISTORY-RESEARCH.md<br>docs/ARCHITECTURE-EVOLUTION-HISTORY.md<br>docs/DESIGN-DECISION-REFERENCE.md<br>docs/HISTORICAL-RESEARCH-METHODOLOGY.md | scripts/docs/project-history/generate.cjs |
| DOC-DECISION-001 | Legacy/current decision log | machine_registry | machine_source_manual_markdown_sync | docs/DECISION-LOG.json | docs/DECISION-LOG.md | — |
| DOC-ARCH-001 | Normative logical architecture (human-readable authority with machine-readable companion) | human_readable_normative_source | human_authored_summary | docs/CORE-ARCHITECTURE.md<br>conformance/core-architecture.json | docs/CORE-ARCHITECTURE.md | — |
| DOC-ROADMAP-001 | Roadmap and work coordination | machine_registry | machine_registry_with_manual_publications | docs/ROADMAP-WORK-REGISTRY.json | docs/CHATGPT-ENGINEERING-ROADMAP.md<br>docs/CHATGPT-ARCHITECTURE-KNOWLEDGE-BASE.md | — |
| DOC-AI-001 | AI-first development research | machine_registry | machine_source_with_manual_narrative | conformance/ai-development-research.json | docs/AI-FIRST-DEVELOPMENT-RESEARCH.md | — |
| DOC-AUDIT-001 | Audit catalogue and testing strategy | machine_registry | machine_source_manual_markdown_sync | conformance/audit-catalog.json | docs/AUDIT-AND-TESTING-STRATEGY.md | — |
| DOC-ARCHMIG-001 | Architecture migration plan and module classification | machine_registry | machine_source_manual_markdown_sync | conformance/architecture-migration-plan.json<br>conformance/module-architecture.json | docs/ARCHITECTURE-MIGRATION-PLAN.md | — |
| DOC-API-001 | Public API and implementation traceability | source_and_generated_inventory | partially_generated_and_audited | package.json<br>src/**<br>types/**<br>test/** | docs/API-IMPLEMENTATION-TRACEABILITY.md<br>docs/IMPLEMENTATION-INVENTORY.md<br>docs/API.md | scripts/audit-public-api.cjs and existing documentation generators |
| DOC-STANDARDS-001 | ECMAScript and Web-platform compatibility inventories | source_and_generated_inventory | generated_and_validated | conformance/compatibility-targets.json<br>conformance/**<br>src/es/**<br>src/web/**<br>test/** | docs/ECMASCRIPT-COMPATIBILITY.md<br>docs/WEB-PLATFORM-COMPATIBILITY.md | conformance/generate-ecmascript-inventory.cjs and conformance/generate-web-platform-inventory.cjs |
| DOC-TESTEVIDENCE-001 | Test execution and quality evidence | machine_registry_and_ci | mixed_machine_and_ci_evidence | docs/TEST-RUN-LEDGER.md<br>.github/workflows/**<br>reports/** | docs/TEST-RUN-LEDGER.md<br>reports/** | CI evidence publication and existing report generators |
| DOC-README-001 | Public project overview | human_authored_with_machine_references | human_authored_summary | README.md<br>conformance/core-architecture.json<br>package.json | README.md | — |
| DOC-CHANGELOG-001 | Release and change summary | human_authored_release_record | human_authored_release_record | CHANGELOG.md<br>package.json | CHANGELOG.md | — |
| DOC-RESEARCH-INDEX-001 | Research and documentation navigation | human_authored_navigation | manual_navigation | docs/RESEARCH-INDEX.md<br>conformance/documentation-registry.json | docs/RESEARCH-INDEX.md | — |
| DOC-GOV-001 | Documentation authority registry and generated architecture guide | machine_registry | generated_and_validated | conformance/documentation-registry.json | docs/DOCUMENTATION-ARCHITECTURE.md | scripts/docs/generate-documentation-architecture.cjs |

## Required update lifecycle

1. Identify the canonical source record before editing documentation.
2. Update the machine-readable source or source code, including provenance and status where relevant.
3. Run the declared generator and all relevant documentation integrity checks.
4. Commit source and generated outputs together.
5. Verify the exact PR head and record CI evidence.
6. If a decision is superseded, preserve the prior record and add a successor link rather than rewriting history.

## Core policies

- Every document has one explicitly identified authority: source code, a machine-readable registry, an archived evidence snapshot, or an explicitly owned human-authored source.
- Generated documents are never edited manually; edit their authoritative source and rerun the declared generator.
- Current state and historical state are separate records. Historical snapshots are immutable evidence, not current specifications.
- Every consequential design or roadmap change updates its machine-readable authority and generated publications in the same integration change.
- Validation detects missing sources, missing outputs, duplicate ownership, broken generator references and generated-document drift.
- Unknown, provisional and unverified states remain explicit; absence of evidence is not a pass.
- Documentation automation must not weaken code, compatibility, security or release validation.

## Historical archive policy

A commit cannot contain its own final Git metadata. Archive snapshots therefore capture substantive commits through a subsequent synchronization checkpoint. Export and verify the complete reachable commit graph, all relevant refs and tags, PR discussions, releases and external evidence. Never treat a partial snapshot as deletion-safe.

**Automation status:** design_required_not_yet_enforced.

## Known gaps

- This is an initial inventory, not yet a complete inventory of every Markdown, JSON, YAML, code-comment and generated artifact in the repository.
- Several JSON-to-Markdown pairs are still manually synchronized and must be converted to deterministic generation.
- The AI-first research Markdown remains partly manually authored despite having a machine-readable companion.
- Commit and PR archive refresh is not yet automated on every development-branch update.
- Full branch, tag, release, issue-comment and PR-review archival is not yet certified complete.
- Documentation registry coverage itself must be audited against the complete repository tree.

## Validation

Run node scripts/docs/generate-documentation-architecture.cjs --check and node --test test/scripts/documentation-architecture.test.cjs. The dedicated workflow validates registry integrity and generated-document freshness.
