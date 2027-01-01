# CrossJS strategy execution protocol — first draft

**Status:** exploratory and provisional. Candidate rankings, representation choices and 1.0.0 scope are not approved by the existence of these drafts.

## Governing principle: implementation-led incremental design

Prefer a useful, testable first draft followed by iterative refinement over exhaustive speculative pre-design. Define enough observable behavior, invariants, safety boundaries and acceptance tests to build a meaningful draft. Use implementation, real workloads, tests, benchmarks, interoperability experiments and review to discover which assumptions hold. This complements contract-first engineering; it does not permit undocumented improvisation or skipping safety analysis.

Consequential decisions must be recorded in both DECISION-LOG.md and DECISION-LOG.json with stable IDs, motivation, alternatives, evidence, status, consequences and revisit triggers. Draft decisions are provisional. Implementation evidence may revise or supersede an earlier proposal. Do not promote a draft contract to a stable 1.0.0 promise merely because code exists. Keep the process lightweight and simplify it when its overhead exceeds its value.

## Shared rules for A–F
1. Reproduce upstream public interfaces and observable behavior/semantics; do not copy private properties, internal structures, algorithms or memory layouts. CrossJS internals are independently designed for performance, interoperability, portability, composability and maintainability.
2. Distinguish observed, source-backed, measured, inferred, proposed, unknown and not-applicable evidence.
3. Pin upstream release, documentation snapshot, retrieval date, runtime and platform. Rolling documentation is not reproducible.
4. Track API shape, semantics, platform support, interoperability, workflows and performance separately. Unverified is not pass.
5. Markdown explains context and trade-offs; JSON carries stable IDs, status, links, weights and evidence. Keep both synchronized.
6. Use public documentation, standards, lawful fixtures and observable behavior. Never copy proprietary implementation code or private implementation details.
7. Work on the active shared branch and its single development PR. Check latest head and serialize writes; do not create competing branches or PRs.
8. Decisions move through proposed, trial, accepted, rejected or superseded. Preserve history and revisit accepted decisions when their trigger occurs.

## A — Ecosystem research and target discovery
Identify important libraries, standards, formats, runtimes, databases and services across GIS, numerical/scientific computing, data science, ML/AI, visualization, graphics, data infrastructure and runtime compatibility. Cover Python, JavaScript/TypeScript, C/C++, PHP and other languages where they materially affect interoperability.

Procedure: audit existing inventories first; define categories by user problem/capability rather than language; seed candidates from official docs, package registries, standards bodies, public usage surveys, downstream dependency graphs, production case studies, release histories and community evidence; distinguish libraries from standards/formats/runtimes/databases/services; record canonical names, aliases, category, languages, platforms, official source, repository/package IDs, license, releases, age, governance, maintenance and ecosystem role; attach source URL, publisher, publication/release date, access date, metric definition, population and confidence. Missing evidence is a research task, not a reason to omit a candidate.

Initial categories: GIS foundations; web mapping/3D; numerical/scientific computing; dataframe/columnar data; ML/AI; visualization/graphics; data infrastructure/interchange; runtime/platform foundations.

**Exit:** ecosystem-landscape.json is a seed inventory, not a completed census or validated top-N ranking. Review freshness, category coverage, omissions, license/governance and metric comparability.

## B — Historical, current and future relevance
Assess historical longevity/influence/legacy installed base; current usage/dependents/production/contributors/releases; technical influence and standards; maintenance/security/governance/license health; future roadmap/adoption/hardware/runtime direction; and CrossJS leverage, migration demand and feasibility.

Provisional scoring: each dimension 0–5, confidence high/medium/low. Missing evidence is null, never zero. Candidate weights: current adoption 25%, ecosystem reach 20%, technical influence 15%, future prospects 15%, historical/legacy importance 10%, maintenance health 10%, CrossJS leverage 5%. Calibrate before ranking. Report ecosystem relevance, future outlook and CrossJS priority separately. Retain uncertainty/counter-signals; forecast 2–3 and 5 years with assumptions/review dates.

**Exit:** rankings require provenance, comparable metrics or caveats, and independent challenge. Seed records intentionally contain no final scores.

## C — Public compatibility contracts and TypeScript profiles
Start with top-five per category; expand to ten only when evidence warrants it. Pin target/version, docs snapshot, language/runtime and license constraints. Inventory public modules, symbols, constructors, signatures, overloads, options, events, returns and errors. Group by workflows; extract coercion, validation, defaults, ordering, indexing, mutation, errors, lifecycle, async timing, precision and platform behavior. Write TypeScript declarations as executable consumer-facing contracts, but types do not prove runtime behavior. Map requirements to CrossJS implementation/adapters, tests, known differences and status. Add positive/negative type fixtures, runtime fixtures and cross-API workflows.

Statuses: not-inventoried, inventoried, draft, implemented-unverified, partially-verified, verified-subset, deferred, unsupported, superseded. Keep upstream compatibility facades, CrossJS-native APIs and CrossJS extensions distinct. Non-equivalent optimizations must be explicit extensions/options.

**Exit:** compatibility-targets.json indexes profiles; per-target inventories and fixtures are added as selected. No “90% compatible” claim based on symbol count alone.

## D — Intermediate representations and layer design
Collect top-down requirements from consumer contracts/workflows and bottom-up facts from source, tests, memory/storage, runtime capabilities and benchmarks. Evaluate candidate values, descriptors, protocols, storage mechanisms, domain abstractions, execution policies and adapters for semantics, ownership/aliasing/lifetime, layout, nullability, indexing, streaming, serialization, portability, accelerator interoperability, performance, complexity and migration cost.

Keep logical dtype distinct from physical storage; storage location distinct from execution target; logical layout distinct from physical allocation; values/validity distinct from buffers; operation meaning distinct from provider execution. Prototype disputed choices where analysis cannot resolve trade-offs. Reconcile top-down and bottom-up proposals; no middle-layer proposal becomes normative until consumer requirements and lower-layer guarantees compose. Promote only the minimum contract needed for a useful vertical slice.

Candidate families: algebraic values; byte spans/views; validity/bitsets; ranges/slices; dtypes/numeric limits; NDArray/tensor layouts; columns/series/tables/indexes; geometry/features/CRS; raster/mesh/point-cloud; datasets/streams; spatial indexes; operation specs; provider capabilities; execution/transfer/synchronization; rendering/scene adapters.

**Exit:** a middle-layer contract has a semantic owner, consumer workflow, lower-layer guarantees, conversion/failure rules and composition tests.

## E — Joint 1.0.0 scope selection
Map capabilities to target workflows. Score user value, target leverage, dependency centrality, feasibility, performance opportunity, interoperability value, testability and maintenance cost. Identify critical foundations and minimum vertical slices. Separate stable core, stable compatibility subsets, optional adapters, experimental, deferred and explicit non-goals. Estimate implementation, documentation, testing and maintenance costs, including security/licensing/runtime risks. Publish alternatives for top-down, bottom-up and independent review. Require explicit maintainer approval before any proposed matrix becomes a stable public promise.

A small shared primitive may outrank a large isolated facade if it unlocks multiple ecosystems. Popularity alone is insufficient.

**Exit:** v1-scope-candidates.json is a proposal, not an approved release scope.

## F — Implementation, audits and qualification
For each capability: link work item/contracts/decisions; define the smallest useful vertical slice and observable tests; implement independently; add upstream-derived and independent fixtures plus negative/boundary cases; run Node/browser/worker/CJS/ESM/provider tests as applicable; benchmark end-to-end including allocation/copy/transfer/synchronization; update evidence and known differences; obtain independent review; revise decisions when evidence contradicts assumptions.

Audit families: API/export/signature; behavioral differential; semantic edge cases; TypeScript positive/negative; interoperability round-trip/cross-runtime; platform/runtime matrix; performance/memory; security/licensing/dependencies; documentation/migration; decision-record consistency.

Report API-symbol, behavioral, semantic, workflow, platform and interoperability coverage separately. Performance is separate. Unverified is not pass. A 90% drop-in claim requires representative application migrations with minimal code changes and no undisclosed critical gaps in common workflows. Faster performance requires comparable benchmarks.

Every finding records ID, target/contract/work item, severity, behavior, evidence, reproduction, impact, owner, status, resolution and verification. Critical/high findings block the associated compatibility claim.

**Exit:** contract, implementation, tests, declarations, docs, known differences, relevant benchmark evidence and independent review agree. Release remains a separately authorized gate.

## Collaboration
A owns ecosystem inventory; B relevance evidence/ranking; C target contracts; D representation alternatives/synthesis; E release-scope proposal; F implementation and qualification. Work can overlap where inputs exist, but downstream decisions identify provisional dependencies. Use stable IDs across Markdown, JSON, registry, tests and PR discussions. Different agents independently review consequential changes where practical. Validate JSON, unique IDs, references, links and status consistency at meaningful milestones. Do not require a full ADR for trivial reversible choices.

## First-draft limitations
Candidate lists reuse existing CrossJS inventories and well-known candidates; they are not a complete cross-language market survey. Adoption scores, forecasts, exact top-five/top-ten rankings, target-specific TypeScript declarations, representation winners and 1.0.0 inclusion remain unvalidated. Fill evidence and test the process on real implementation slices rather than expanding speculative paperwork.
