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
| DOC-AUDIT-001 | Audit catalogue and testing strategy | machine_registry | machine_source_manual_markdown_sync | conformance/audit-catalog.json<br>conformance/data-*-audit.json<br>conformance/ml-*-audit.json<br>test/scripts/ml-audit-evidence.test.cjs | docs/AUDIT-AND-TESTING-STRATEGY.md<br>docs/DATA-*-AUDIT.md<br>docs/ML-*-AUDIT.md<br>docs/DATA-MEMORY-CONTRACT.md<br>docs/ARROW-INTEROPERABILITY.md | — |
| DOC-ARCHMIG-001 | Architecture migration plan and module classification | machine_registry | machine_source_manual_markdown_sync | conformance/architecture-migration-plan.json<br>conformance/module-architecture.json | docs/ARCHITECTURE-MIGRATION-PLAN.md<br>docs/DEPENDENCY-INTERNALIZATION-PLAN.md<br>docs/HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md<br>docs/ARCHITECTURE-EVOLUTION-PROTOCOL.md<br>docs/internalization/** | — |
| DOC-API-001 | Public API and implementation traceability | source_and_generated_inventory | partially_generated_and_audited | package.json<br>src/**<br>types/**<br>test/** | docs/API-IMPLEMENTATION-TRACEABILITY.md<br>docs/IMPLEMENTATION-INVENTORY.md<br>docs/API.md | scripts/audit-public-api.cjs and existing documentation generators |
| DOC-STANDARDS-001 | ECMAScript and Web-platform compatibility inventories | source_and_generated_inventory | generated_and_validated | conformance/compatibility-targets.json<br>conformance/**<br>src/es/**<br>src/web/**<br>test/** | docs/ECMASCRIPT-COMPATIBILITY.md<br>docs/WEB-PLATFORM-COMPATIBILITY.md | conformance/generate-ecmascript-inventory.cjs and conformance/generate-web-platform-inventory.cjs |
| DOC-TESTEVIDENCE-001 | Test execution and quality evidence | machine_registry_and_ci | mixed_machine_and_ci_evidence | docs/TEST-RUN-LEDGER.md<br>.github/workflows/**<br>reports/** | docs/TEST-RUN-LEDGER.md<br>reports/** | CI evidence publication and existing report generators |
| DOC-README-001 | Public project overview | human_authored_with_machine_references | human_authored_summary | README.md<br>conformance/core-architecture.json<br>package.json | README.md | — |
| DOC-CHANGELOG-001 | Release and change summary | human_authored_release_record | human_authored_release_record | CHANGELOG.md<br>package.json | CHANGELOG.md | — |
| DOC-RESEARCH-INDEX-001 | Research and documentation navigation | human_authored_navigation | manual_navigation | docs/RESEARCH-INDEX.md<br>conformance/documentation-registry.json | docs/RESEARCH-INDEX.md | — |
| DOC-GOV-001 | Documentation authority registry and generated architecture guide | machine_registry | generated_and_validated | conformance/documentation-registry.json | docs/DOCUMENTATION-ARCHITECTURE.md | scripts/docs/generate-documentation-architecture.cjs |
| DOC-AI-GUIDANCE-001 | AI development policy and operating guidance | human_authored_with_machine_references | human_authored_summary | .github/ai-development-policy.json<br>.github/prompts/**<br>docs/AI-DEVELOPMENT.md<br>docs/CHATGPT-CORE-ARCHITECTURE.md<br>docs/CHATGPT-QUALITY-FRAMEWORK.md | docs/AI-DEVELOPMENT.md<br>docs/CHATGPT-CORE-ARCHITECTURE.md<br>docs/CHATGPT-QUALITY-FRAMEWORK.md | — |
| DOC-COMPAT-GUIDANCE-001 | Additional runtime and ecosystem compatibility guidance | human_authored_with_machine_references | human_authored_summary | conformance/compatibility-targets.json<br>conformance/ecosystem-evidence.json<br>conformance/ecosystem-landscape.json<br>conformance/geospatial-compatibility-targets.json<br>src/es/**<br>src/node/**<br>src/web/** | docs/ALMOSTNODE-COMPATIBILITY.md<br>docs/ES-SHIMS.md<br>docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md<br>docs/ECOSYSTEM-RESEARCH-BASELINE.md<br>docs/GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md<br>docs/NODE-COMPATIBILITY.md | — |
| DOC-REFERENCE-001 | API, runtime and engineering reference documentation | human_authored_with_machine_references | human_authored_summary | package.json<br>src/**<br>types/**<br>test/**<br>bench/**<br>binaries/**<br>browser-tests/** | docs/COMPONENTS.md<br>docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md<br>docs/CONTRACT-DESIGN-PROCEDURE.md<br>docs/CRYPTO.md<br>docs/EXAMPLES.md<br>docs/LANGUAGE-NEUTRAL-PRIMITIVES.md<br>docs/LIBRARY-BOUNDARY-CONTRACTS.md<br>docs/LIMITATIONS.md<br>docs/PACKAGE-RUNTIME-CONTRACTS.md<br>docs/PERFORMANCE.md<br>docs/REPORTS.md<br>docs/SOURCE-LAYOUT.md | — |
| DOC-ROADMAP-GUIDANCE-001 | Roadmap and execution guidance | human_authored_with_machine_references | human_authored_summary | docs/ROADMAP-WORK-REGISTRY.json<br>conformance/architecture-migration-plan.json<br>conformance/implementation-audit-plan.json | docs/QUALITY-ROADMAP.md<br>docs/ROADMAP-WORKFLOW.md<br>docs/STRATEGY-EXECUTION-PROTOCOL.md<br>docs/UTIL-DATA-MATH-GEOMETRY-ROADMAP.md<br>docs/UTIL-EXPANSION-ROADMAP.md | — |
| DOC-PROJECT-GUIDES-001 | Contributor and feature overview | human_authored_with_machine_references | human_authored_summary | package.json<br>README.md<br>src/**<br>types/** | CONTRIBUTING.md<br>FEATURES.md | — |
| DOC-REPOSITORY-GOV-001 | Repository enforcement guidance | human_authored_with_machine_references | human_authored_summary | .github/workflows/**<br>.github/ai-development-policy.json<br>AGENTS.md | docs/GITHUB-REPOSITORY-ENFORCEMENT.md | — |
| DOC-GOV-002 | Repository-wide documentation coverage inventory | machine_registry | generated_and_validated | conformance/documentation-registry.json<br>scripts/docs/documentation-inventory.cjs | conformance/documentation-inventory.json<br>docs/DOCUMENTATION-INVENTORY.md | scripts/docs/documentation-inventory.cjs |
| DOC-GIS-001 | GIS geometry, CRS and spatial capability audit | human_authored_with_machine_references | human_authored_summary | src/util/geodesy.cjs<br>src/util/geodesy.mjs<br>types/util-geodesy.d.ts<br>src/util/rtree.cjs<br>src/util/quadtree.cjs<br>src/util/packed-rtree.cjs<br>types/util-spatial.d.ts<br>src/util/io/gltf/index.d.ts<br>src/util/io/gltf/core.mjs<br>src/util/io/gltf/upstream/**<br>scripts/build-gltf.mjs<br>package.json<br>test/util/geodesy.test.mjs<br>test/util/rtree.test.mjs<br>test/util/quadtree.test.mjs<br>test/util/packed-rtree.test.mjs<br>test/io/gltf-compat.test.mjs<br>test/io/gltf-core.test.mjs<br>test/scripts/gis-geometry-audit.test.cjs | conformance/gis-001-geometry-crs-audit.json<br>docs/GIS-001-GEOMETRY-CRS-AUDIT.md | Evidence-backed manual synthesis; structured audit JSON is the machine-readable record |
| DOC-DF-001 | Table, Series and TableIndex behavior audit | human_authored_with_machine_references | human_authored_summary | src/util/table.cjs<br>src/util/table.mjs<br>src/util/series.cjs<br>src/util/series.mjs<br>src/util/column.cjs<br>types/util.d.ts<br>test/util/series.test.mjs<br>test/util/storage-column.test.mjs<br>conformance/pandas-series-alignment/reference-fixtures.json<br>test/scripts/dataframe-series-audit.test.cjs<br>package.json | conformance/df-001-dataframe-series-index-audit.json<br>docs/DF-001-DATAFRAME-SERIES-INDEX-AUDIT.md | Evidence-backed manual synthesis; structured audit JSON is the machine-readable record |
| DOC-SCI-001 | Scientific computing foundations and SciPy-family capability audit | human_authored_with_machine_references | human_authored_summary | src/util/nd-array.cjs<br>src/util/nd-array.mjs<br>src/util/dtype.cjs<br>src/util/dtype.mjs<br>src/util/storage.cjs<br>src/util/storage.mjs<br>src/util/column.cjs<br>src/util/column.mjs<br>src/util/number.cjs<br>src/util/number.mjs<br>src/util/random.cjs<br>src/util/random.mjs<br>types/util.d.ts<br>test/util/nd-array.test.mjs<br>test/util/storage-column.test.mjs<br>test/scripts/scientific-computing-audit.test.cjs<br>docs/DATA-001-DTYPE-AUDIT.md<br>docs/DATA-002-SHAPE-INDEXING-AUDIT.md<br>package.json<br>src/util/array.cjs<br>src/util/array.mjs<br>test/util/array-ml-dojo.test.mjs<br>test/util/array-es-implementations.test.mjs | conformance/sci-001-scientific-computing-audit.json<br>docs/SCI-001-SCIENTIFIC-COMPUTING-AUDIT.md | Evidence-backed manual synthesis; structured audit JSON is the machine-readable record |
| DOC-ARCH-CONTRACT-001 | Six-layer ownership and boundary contracts | human_authored_with_machine_references | human_authored_summary | docs/CORE-ARCHITECTURE.md<br>conformance/core-architecture.json<br>docs/CONTRACT-DESIGN-PROCEDURE.md<br>conformance/gis-001-geometry-crs-audit.json<br>conformance/df-001-dataframe-series-index-audit.json<br>conformance/sci-001-scientific-computing-audit.json<br>conformance/ml-001-tensor-compute-audit.json<br>test/scripts/layer-ownership-contracts.test.cjs<br>package.json | conformance/layer-ownership-contracts.json<br>docs/LAYER-OWNERSHIP-CONTRACTS.md | Evidence-backed top-down contract synthesis; structured JSON is the machine-readable record |
| DOC-RAPIDS-001 | RAPIDS engineering and portable ecosystem research | human_authored_with_machine_references | human_authored_summary | docs/RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md<br>conformance/architecture-migration-plan.json | docs/RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md | Evidence-backed research synthesis; roadmap milestones are machine-readable in conformance/architecture-migration-plan.json |
| DOC-PV-001 | PeculiarVentures ecosystem audit | human_authored_with_machine_references | human_authored_summary | docs/PECULIARVENTURES-ECOSYSTEM-AUDIT.md<br>conformance/compatibility-targets.json<br>conformance/architecture-migration-plan.json | docs/PECULIARVENTURES-ECOSYSTEM-AUDIT.md | Evidence-backed repository census and portability synthesis; candidate profiles and roadmap milestones are machine-readable in conformance/compatibility-targets.json and conformance/architecture-migration-plan.json |
| DOC-PHYS-001 | Physics domain architecture and engine research | human_authored_with_machine_references | human_authored_summary | conformance/compatibility-targets.json<br>conformance/architecture-migration-plan.json<br>docs/ROADMAP-WORK-REGISTRY.json | docs/PHYSICS-ARCHITECTURE-RESEARCH.md | — |
| DOC-ECO-CONTRACT-001 | Ecosystem compatibility contract and adoption roadmap | human_authored_with_machine_references | human_authored_summary | conformance/ecosystem-compatibility-contract.json<br>conformance/ecosystem-contract-roadmap.json | docs/ECOSYSTEM-COMPATIBILITY-CONTRACT.md<br>docs/ECOSYSTEM-CONTRACT-ADOPTION-ROADMAP.md | — |
| DOC-ECO-POST-001 | Post-migration ecosystem research roadmap | human_authored_with_machine_references | human_authored_summary | docs/POST-MIGRATION-ECOSYSTEM-RESEARCH-ROADMAP.md | docs/POST-MIGRATION-ECOSYSTEM-RESEARCH-ROADMAP.md | — |
| DOC-ECO-CONTRACT-REVIEW-001 | Ecosystem compatibility contract full source-draft review | human_authored_with_machine_references | human_authored_summary | drafts/session-33a1e866/ecosystem-contract/**<br>conformance/ecosystem-compatibility-contract.json<br>docs/ECOSYSTEM-COMPATIBILITY-CONTRACT.md | conformance/ecosystem-contract-full-review.json<br>docs/ECOSYSTEM-CONTRACT-FULL-REVIEW.md | — |
| DOC-GEN-IMAGE-001 | Generative image ecosystem policy | human_authored_with_machine_references | human_authored_summary | docs/GENERATIVE-IMAGE-ECOSYSTEM-POLICY.md<br>docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md<br>conformance/compatibility-targets.json | docs/GENERATIVE-IMAGE-ECOSYSTEM-POLICY.md | — |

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

- Several JSON-to-Markdown pairs are still manually synchronized and must be converted to deterministic generation.
- The AI-first research Markdown remains partly manually authored despite having a machine-readable companion.
- Commit and PR archive refresh is not yet automated on every development-branch update.
- The point-in-time current-ref inventory records two branches, zero tags and zero releases; all 112 repository issue comments and submitted-review endpoints for all 197 PRs were captured at the documented timestamp. Deleted or abandoned refs and automatic refresh of future commit/discussion/review changes remain outside the snapshot.
- The first-pass inventory covers Markdown, JSON and YAML under docs, conformance, .github, source documentation folders and selected repository READMEs; source comments and generated API surfaces require separate inventories.
- The automated coverage inventory includes Markdown, JSON and YAML artifacts under docs/, conformance/ and .github/, plus selected root-level project documents; documentation embedded in source comments or other file extensions is outside this inventory's scope.
- A small number of internal adapter-specific documentation artifacts are intentionally excluded from the public inventory by narrow, reasoned path patterns.

## Validation

Run node scripts/docs/generate-documentation-architecture.cjs --check and node --test test/scripts/documentation-architecture.test.cjs. The dedicated workflow validates registry integrity and generated-document freshness.
