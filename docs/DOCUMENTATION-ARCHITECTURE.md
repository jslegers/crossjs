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
| DOC-ARCHMIG-001 | Architecture migration plan and module classification | machine_registry | machine_source_manual_markdown_sync | conformance/architecture-migration-plan.json<br>conformance/module-architecture.json<br>conformance/module-ownership-inventory.json | docs/ARCHITECTURE-MIGRATION-PLAN.md<br>docs/DEPENDENCY-INTERNALIZATION-PLAN.md<br>docs/HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md<br>docs/ARCHITECTURE-EVOLUTION-PROTOCOL.md<br>docs/internalization/**<br>docs/ARCHITECTURE-MODULE-MAP.md | — |
| DOC-API-001 | Public API and implementation traceability | source_and_generated_inventory | partially_generated_and_audited | package.json<br>src/**<br>types/**<br>test/** | docs/API-IMPLEMENTATION-TRACEABILITY.md<br>docs/IMPLEMENTATION-INVENTORY.md<br>docs/API.md | scripts/audit-public-api.cjs and existing documentation generators |
| DOC-STANDARDS-001 | ECMAScript and Web-platform compatibility inventories | source_and_generated_inventory | generated_and_validated | conformance/compatibility-targets.json<br>conformance/**<br>src/es/**<br>src/web/**<br>test/** | docs/ECMASCRIPT-COMPATIBILITY.md<br>docs/WEB-PLATFORM-COMPATIBILITY.md | conformance/generate-ecmascript-inventory.cjs and conformance/generate-web-platform-inventory.cjs |
| DOC-TESTEVIDENCE-001 | Test execution and quality evidence | machine_registry_and_ci | mixed_machine_and_ci_evidence | docs/TEST-RUN-LEDGER.md<br>.github/workflows/**<br>reports/** | docs/TEST-RUN-LEDGER.md<br>reports/** | CI evidence publication and existing report generators |
| DOC-README-001 | Public project overview | human_authored_with_machine_references | human_authored_summary | README.md<br>conformance/core-architecture.json<br>package.json | README.md | — |
| DOC-CHANGELOG-001 | Release and change summary | human_authored_release_record | human_authored_release_record | CHANGELOG.md<br>package.json | CHANGELOG.md | — |
| DOC-RESEARCH-INDEX-001 | Research and documentation navigation | human_authored_navigation | manual_navigation | docs/RESEARCH-INDEX.md<br>conformance/documentation-registry.json | docs/RESEARCH-INDEX.md | — |
| DOC-GOV-001 | Documentation authority registry and generated architecture guide | machine_registry | generated_and_validated | conformance/documentation-registry.json | docs/DOCUMENTATION-ARCHITECTURE.md | scripts/docs/generate-documentation-architecture.cjs |
| DOC-AI-GUIDANCE-001 | AI development policy and operating guidance | human_authored_with_machine_references | human_authored_summary | .github/ai-development-policy.json<br>.github/prompts/**<br>docs/AI-DEVELOPMENT.md<br>docs/CHATGPT-CORE-ARCHITECTURE.md<br>docs/CHATGPT-QUALITY-FRAMEWORK.md | docs/AI-DEVELOPMENT.md<br>docs/CHATGPT-CORE-ARCHITECTURE.md<br>docs/CHATGPT-QUALITY-FRAMEWORK.md<br>docs/AGENT-OPERATING-LOOP.md | — |
| DOC-COMPAT-GUIDANCE-001 | Additional runtime and ecosystem compatibility guidance | human_authored_with_machine_references | human_authored_summary | conformance/compatibility-targets.json<br>conformance/ecosystem-evidence.json<br>conformance/ecosystem-landscape.json<br>conformance/geospatial-compatibility-targets.json<br>src/es/**<br>src/node/**<br>src/web/** | docs/ALMOSTNODE-COMPATIBILITY.md<br>docs/ES-SHIMS.md<br>docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md<br>docs/ECOSYSTEM-RESEARCH-BASELINE.md<br>docs/GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md<br>docs/NODE-COMPATIBILITY.md | — |
| DOC-REFERENCE-001 | API, runtime and engineering reference documentation | human_authored_with_machine_references | human_authored_summary | package.json<br>src/**<br>types/**<br>test/**<br>bench/**<br>binaries/**<br>browser-tests/** | docs/COMPONENTS.md<br>docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md<br>docs/CONTRACT-DESIGN-PROCEDURE.md<br>docs/CRYPTO.md<br>docs/EXAMPLES.md<br>docs/LANGUAGE-NEUTRAL-PRIMITIVES.md<br>docs/LIBRARY-BOUNDARY-CONTRACTS.md<br>docs/LIMITATIONS.md<br>docs/PACKAGE-RUNTIME-CONTRACTS.md<br>docs/PERFORMANCE.md<br>docs/REPORTS.md<br>docs/SOURCE-LAYOUT.md | — |
| DOC-ROADMAP-GUIDANCE-001 | Roadmap and execution guidance | human_authored_with_machine_references | human_authored_summary | docs/ROADMAP-WORK-REGISTRY.json<br>conformance/architecture-migration-plan.json<br>conformance/implementation-audit-plan.json | docs/QUALITY-ROADMAP.md<br>docs/ROADMAP-WORKFLOW.md<br>docs/STRATEGY-EXECUTION-PROTOCOL.md<br>docs/UTIL-DATA-MATH-GEOMETRY-ROADMAP.md<br>docs/UTIL-EXPANSION-ROADMAP.md<br>docs/EARTH-ROADMAP.md | — |
| DOC-REPOSITORY-GOV-001 | Repository enforcement guidance | human_authored_with_machine_references | human_authored_summary | .github/workflows/**<br>.github/ai-development-policy.json<br>AGENTS.md<br>conformance/ci/failure-queue.json<br>docs/ROADMAP-WORK-REGISTRY.json<br>.github/prompts/ci-failure-diagnosis.prompt.yml | docs/GITHUB-REPOSITORY-ENFORCEMENT.md<br>docs/ENG-CI-001-DEPENDENCY-COMPLETE-GATE.md<br>docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md<br>docs/OWNERSHIP-AND-ROLES.md | — |
| DOC-GIS-001 | GIS geometry, CRS and spatial capability audit | human_authored_with_machine_references | human_authored_summary | conformance/gis-001-geometry-crs-audit.json<br>docs/GIS-001-GEOMETRY-CRS-AUDIT.md | docs/GIS-001-GEOMETRY-CRS-AUDIT.md<br>docs/EARTH-PORT-ARCHITECTURE.md | — |
| DOC-DF-001 | DataFrame, Series and Index audit | human_authored_with_machine_references | human_authored_summary | conformance/df-001-dataframe-series-index-audit.json<br>docs/DF-001-DATAFRAME-SERIES-INDEX-AUDIT.md | docs/DF-001-DATAFRAME-SERIES-INDEX-AUDIT.md | — |
| DOC-SCI-001 | Scientific computing foundations audit | human_authored_with_machine_references | human_authored_summary | conformance/sci-001-scientific-computing-audit.json<br>docs/SCI-001-SCIENTIFIC-COMPUTING-AUDIT.md | docs/SCI-001-SCIENTIFIC-COMPUTING-AUDIT.md | — |
| DOC-ARCH-CONTRACT-001 | Layer ownership contracts | machine_registry | generated_and_validated | conformance/layer-ownership-contracts.json | docs/LAYER-OWNERSHIP-CONTRACTS.md | — |
| DOC-GOV-002 | Documentation inventory coverage | machine_registry | generated_and_validated | conformance/documentation-registry.json | docs/DOCUMENTATION-INVENTORY.md<br>conformance/documentation-inventory.json | scripts/docs/documentation-inventory.cjs |
| DOC-PROJECT-GUIDES-001 | Project contribution and feature guides | human_authored_with_machine_references | human_authored_summary | CONTRIBUTING.md<br>FEATURES.md<br>README.md<br>src/**<br>test/** | CONTRIBUTING.md<br>FEATURES.md | — |
| DOC-RAPIDS-001 | RAPIDS engineering and portable ecosystem research | human_authored_with_machine_references | human_authored_summary | docs/RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md<br>conformance/architecture-migration-plan.json | docs/RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md | — |
| DOC-PV-001 | PeculiarVentures ecosystem audit | human_authored_with_machine_references | human_authored_summary | docs/PECULIARVENTURES-ECOSYSTEM-AUDIT.md<br>conformance/compatibility-targets.json<br>conformance/architecture-migration-plan.json | docs/PECULIARVENTURES-ECOSYSTEM-AUDIT.md | — |
| DOC-PHYS-001 | Physics domain architecture and engine research | human_authored_with_machine_references | human_authored_summary | conformance/compatibility-targets.json<br>conformance/architecture-migration-plan.json<br>docs/ROADMAP-WORK-REGISTRY.json | docs/PHYSICS-ARCHITECTURE-RESEARCH.md | — |
| DOC-ECO-CONTRACT-001 | Ecosystem compatibility contract and adoption roadmap | human_authored_with_machine_references | human_authored_summary | conformance/ecosystem-compatibility-contract.json<br>conformance/ecosystem-contract-roadmap.json<br>conformance/ecosystem-contract-architecture-research.json | docs/ECOSYSTEM-COMPATIBILITY-CONTRACT.md<br>docs/ECOSYSTEM-CONTRACT-ADOPTION-ROADMAP.md<br>docs/ECOSYSTEM-CONTRACT-ARCHITECTURE-RESEARCH.md | — |
| DOC-ECO-POST-001 | Post-migration ecosystem research roadmap | human_authored_with_machine_references | human_authored_summary | docs/POST-MIGRATION-ECOSYSTEM-RESEARCH-ROADMAP.md | docs/POST-MIGRATION-ECOSYSTEM-RESEARCH-ROADMAP.md | — |
| DOC-ECO-CONTRACT-REVIEW-001 | Ecosystem compatibility contract full source-draft review | human_authored_with_machine_references | human_authored_summary | drafts/session-33a1e866/ecosystem-contract/**<br>conformance/ecosystem-compatibility-contract.json<br>docs/ECOSYSTEM-COMPATIBILITY-CONTRACT.md | conformance/ecosystem-contract-full-review.json<br>docs/ECOSYSTEM-CONTRACT-FULL-REVIEW.md | — |
| DOC-GEN-IMAGE-001 | Generative image ecosystem policy | human_authored_with_machine_references | human_authored_summary | docs/GENERATIVE-IMAGE-ECOSYSTEM-POLICY.md<br>docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md<br>conformance/compatibility-targets.json | docs/GENERATIVE-IMAGE-ECOSYSTEM-POLICY.md | — |
| DOC-MIGRATION-STATUS-001 | Migration and documentation status report | human_authored_with_machine_references | human_authored_summary | docs/ARCHITECTURE-MIGRATION-PLAN.md<br>docs/ECOSYSTEM-CONTRACT-ADOPTION-ROADMAP.md<br>docs/ROADMAP-WORK-REGISTRY.json<br>docs/AUDIT-AND-TESTING-STRATEGY.md | docs/MIGRATION-AND-DOCUMENTATION-STATUS.md | — |
| DOC-HYPARAM-001 | Hyparam ecosystem research | human_authored_with_machine_references | human_authored_summary | docs/HYPARAM-ECOSYSTEM-RESEARCH.md<br>docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md<br>conformance/compatibility-targets.json | docs/HYPARAM-ECOSYSTEM-RESEARCH.md | — |
| DOC-WEBXR-001 | WebXR and 3D ecosystem research | human_authored_with_machine_references | human_authored_summary | docs/WEBXR-ECOSYSTEM-RESEARCH.md<br>docs/ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md<br>conformance/compatibility-targets.json | docs/WEBXR-ECOSYSTEM-RESEARCH.md | — |
| DOC-REL-STATUS-001 | Roadmap-derived release version and maturity metadata | machine_registry | machine_source_manual_markdown_sync | conformance/release-policy.json<br>docs/ROADMAP-WORK-REGISTRY.json<br>README.md | package.json<br>package-lock.json | scripts/update-release-status.cjs |
| DOC-EARTH-CONTRACTS-001 | Earth component architecture and TypeScript contract drafts | human_authored_with_machine_references | human_authored_summary | conformance/earth/component-architecture.json<br>conformance/earth/contracts.mts<br>conformance/earth/core-geodesy-contracts.d.ts<br>conformance/earth/core-geodesy-decisions.json<br>conformance/earth/discretization-contracts.d.ts<br>conformance/earth/discretization-decisions.json<br>conformance/earth/ecosystem-adapter-profiles.json<br>conformance/earth/ecosystem-adapter-profiles.mts<br>conformance/earth/ecosystem-compatibility-decisions.json<br>conformance/earth/geometry-contracts.d.ts<br>conformance/earth/geometry-decisions.json<br>conformance/earth/scene-terrain-decisions.json<br>scripts/test-earth-typescript-contracts.cjs<br>conformance/earth/ecosystem-interoperability-contracts.d.ts<br>conformance/earth/ecosystem-interoperability-contracts.mts<br>conformance/earth/scene-terrain-contracts.d.ts<br>conformance/earth/scene-terrain-contracts.mts<br>conformance/earth/ecosystem-adapter-profiles.d.ts<br>conformance/earth/tessellation-contracts.d.ts<br>conformance/earth/spatial-contracts.d.ts<br>test/earth/earth-scene-terrain-contracts.test.cjs<br>test/earth/earth-adapter-profiles.test.cjs<br>src/earth/adapters/ogc-3d-tiles.cjs<br>test/earth/ogc-3d-tiles-adapter.test.cjs<br>conformance/earth/scene-tile-transform-contracts.d.ts<br>conformance/earth/scene-tile-transform-contracts.mts<br>conformance/earth/implicit-tiling-contracts.d.ts<br>conformance/earth/implicit-tiling-contracts.mts<br>src/earth/adapters/ogc-3d-tiles-implicit.cjs<br>test/earth/ogc-3d-tiles-implicit.test.cjs | docs/EARTH-*-CONTRACTS.md<br>docs/EARTH-ECOSYSTEM-*.md | — |
| DOC-MID-001 | Middle-layer contract reconciliation | human_authored_with_machine_references | human_authored_summary | docs/CONTRACT-MIDDLE-LAYER-RECONCILIATION.md<br>conformance/middle-layer-resource-execution-reconciliation.json<br>docs/MIDDLE-LAYER-RESOURCE-EXECUTION-RECONCILIATION.md | docs/CONTRACT-MIDDLE-LAYER-RECONCILIATION.md<br>docs/MIDDLE-LAYER-RESOURCE-EXECUTION-RECONCILIATION.md | — |
| DOC-FOUNDATION-ARCH-001 | Unified multi-domain foundational architecture proposal | human_authored_with_machine_references | human_authored_summary | docs/CROSSJS-FOUNDATIONAL-ARCHITECTURE.md | docs/CROSSJS-FOUNDATIONAL-ARCHITECTURE.md | — |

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



## Validation

Run node scripts/docs/generate-documentation-architecture.cjs --check and node --test test/scripts/documentation-architecture.test.cjs. The dedicated workflow validates registry integrity and generated-document freshness.
