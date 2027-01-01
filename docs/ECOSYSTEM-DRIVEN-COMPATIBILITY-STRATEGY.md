# CrossJS ecosystem-driven compatibility strategy

## Status and authority

**Status: proposed strategy and operating protocol.** This document defines how CrossJS selects compatibility targets, discovers their observable contracts, designs independent internal representations, chooses the 1.0.0 scope, implements capabilities and proves compatibility. It does not claim that any target is already compatible or that proposed capabilities are implemented.

This strategy complements, rather than replaces:
- [Contract design procedure](CONTRACT-DESIGN-PROCEDURE.md): canonical contract hierarchy and specification method.
- [Roadmap coordination protocol](ROADMAP-WORKFLOW.md): work-item claims, leases, file scopes and multi-agent integration.
- [Compute, data and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md): canonical data, memory and compute semantics.
- [Geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md): canonical GIS domain architecture.
- [Audit and testing strategy](AUDIT-AND-TESTING-STRATEGY.md): evidence and audit taxonomy.
- [Machine-readable interoperability ecosystem matrix](../conformance/interoperability-ecosystems.json) and domain-specific target registries: current target/status records.

When documents disagree, domain semantic ownership remains with the relevant architecture document; task claims remain governed by the registry; this document governs the overall research-to-compatibility workflow.

## Operating principle: implementation-led incremental design

Prefer a useful working draft followed by evidence-driven refinement over exhaustive speculative pre-design. Define enough observable behavior, safety boundaries and acceptance criteria to implement a meaningful slice; use implementation, tests, benchmarks, interoperability experiments and review to expose the next design questions. This prevents undocumented improvisation without requiring every future abstraction to be settled before a first draft exists.

Consequential decisions must be recorded with motivation, alternatives, evidence, status, consequences and revisit triggers in both [DECISION-LOG.md](DECISION-LOG.md) and [DECISION-LOG.json](DECISION-LOG.json). Draft decisions remain provisional; implementation evidence may revise or supersede them. The step-by-step A–F draft is [STRATEGY-EXECUTION-PROTOCOL.md](STRATEGY-EXECUTION-PROTOCOL.md), supported by machine-readable records under conformance/. Initial candidate lists and scope matrices are research seeds, not validated rankings or 1.0.0 commitments.

## 1. Mission

CrossJS aims to become a vendor-neutral, cross-platform interoperability foundation that offers familiar, high-value interfaces for established ecosystems in numerical computing, data science, machine learning, geospatial processing, visualization, graphics and related domains.

Its strategy has two equally important goals:

1. **Familiarity and migration:** reproduce selected public interfaces, observable behavior and semantics closely enough that users can adopt CrossJS with little or no application-code change within a clearly declared compatibility subset.
2. **Independent technical advantage:** use an independently designed implementation to improve performance, interoperability, portability, composability, maintainability and capability wherever possible.

The target is not a collection of internal reimplementations that resemble upstream source code. It is one coherent CrossJS platform with multiple carefully scoped compatibility surfaces.

## 2. Non-negotiable design principle: behavioral compatibility, implementation independence

### 2.1 What we reproduce

For each selected target and version range, CrossJS studies and reproduces the externally observable public contract:
- Public names, exports, signatures, overloads, options and documented extension points.
- Input acceptance, coercion, validation and error behavior.
- Return values, ordering, indexing, mutation and side effects.
- Numerical, geometric, temporal, coordinate and serialization semantics.
- Resource lifecycle and asynchronous behavior where externally observable.
- Interactions with other public APIs and supported ecosystem formats.
- Documented platform-specific behavior and meaningful compatibility quirks.

A familiar API name alone is not compatibility. A TypeScript declaration alone is not compatibility. Contract claims require executable evidence.

### 2.2 What we must not copy

CrossJS must not copy private properties, internal classes, data structures, memory layouts, module organization, algorithms, execution plans, caches, renderer internals or other implementation details merely because an upstream library uses them.

Internal implementation freedom is an explicit architectural requirement, not an accidental allowance. CrossJS may use a fundamentally different implementation—including different algorithms and representations—when that produces a better result without violating the promised observable contract.

### 2.3 Compatibility boundary and extensions

Keep three surfaces distinct:
1. **Compatibility surface:** names and observable behavior promised for a named upstream target/version subset.
2. **CrossJS-native surface:** coherent abstractions and capabilities designed specifically for CrossJS.
3. **CrossJS extensions:** additional features that improve on upstream capabilities and are clearly identified as extensions.

Do not silently change a compatibility API to expose an optimization. Do not constrain the CrossJS-native architecture to upstream limitations. When an optimization is not observationally equivalent (for example, lazy evaluation changes when errors occur, or parallel reduction changes floating-point rounding), either preserve upstream behavior at the compatibility boundary or document and expose a distinct extension/option.

### 2.4 Required design review question

Every significant design decision must answer:

> Are we reproducing this internal structure because observable compatibility requires it, or merely because the upstream implementation happens to use it?

If the latter, design the CrossJS solution independently and benchmark/test the result.

## 3. Research scope and ecosystem taxonomy

Research by capability domain and user workflow, not by programming language alone. Language/runtime is a dimension of each ecosystem record.

Initial domains:
- Geospatial: geometry, topology, CRS/datum/geodesy, projections, vector/raster data, spatial indexing, point clouds, 3D tiles, GIS services and map/scene frameworks.
- Data science: arrays, dataframes, labeled/multidimensional data, statistics, scientific computing, query engines and interchange.
- Machine learning: tensors, classical ML, deep learning, inference, model formats, tokenization, training boundaries and accelerator execution.
- Visualization and graphics: 2D mapping, 3D scenes, scientific visualization, rendering, charts, image processing and GPU APIs.
- Data infrastructure: columnar formats, databases, serialization, streaming, distributed/out-of-core execution and data access.
- Foundations: language/runtime compatibility, memory, numerical algorithms, concurrency, SIMD, WASM and native acceleration.

Research languages and environments where they materially affect adoption or interoperability: JavaScript/TypeScript, Python, C/C++, PHP, R, Rust, Java, SQL/database runtimes, browser, Node.js, workers, WASM and native execution. Do not invent a top-ten list for a language/domain with no meaningful ecosystem; record the absence and identify the actual integration points.

Include libraries, frameworks, standards, file formats, protocols, databases, runtimes and services. A library may be important as a compatibility target, a source of semantic requirements, an adapter endpoint or an interchange dependency; those roles are not interchangeable.

### 3.1 Target profile boundaries from the current ecosystem review

The machine-readable candidate profiles in [compatibility-targets.json](../conformance/compatibility-targets.json) are research and conformance-planning records, not blanket parity promises or a popularity ranking.

- **Geospatial products remain separate:** Browser GIS frameworks, server-side data-management and publication platforms, desktop/native GIS SDKs, and globe/3D scene engines expose different public workflows and host lifecycles. Inventory each independently before choosing API-subset compatibility, a client/service adapter or format interoperability. The current geodesy, spatial-index and glTF baseline is recorded in [GIS-001](GIS-001-GEOMETRY-CRS-AUDIT.md).
- **Scientific Python is decomposed:** NumPy remains a high-leverage array contract. SciPy is represented by bounded submodule candidates (spatial, sparse, signal, FFT, interpolation and statistics), not a suite-wide parity commitment. The current NumPy/numerical foundation and missing SciPy families are inventoried in [SCI-001](SCI-001-SCIENTIFIC-COMPUTING-AUDIT.md), alongside [DATA-001](DATA-001-DTYPE-AUDIT.md) and [DATA-002](DATA-002-SHAPE-INDEXING-AUDIT.md). Shapely, Rasterio and xarray have distinct geometry, raster-IO and labeled multidimensional-data workflows.
- **ML targets are not interchangeable:** PyTorch, TensorFlow, Keras, JAX, scikit-learn, ONNX and ONNX Runtime represent different model-authoring, tensor, preprocessing, interchange and inference contracts. Prefer shared tensor/model interoperability and selected inference/preprocessing slices before considering broad training-framework emulation.
- **Analytical and visualization targets stay distinct:** pandas/Polars/Arquero/DuckDB differ in eager/lazy/query semantics; OpenLayers, MapLibre GL JS, deck.gl, Turf.js and D3-geo represent different mapping, GPU visualization, geometry utility and spherical projection workflows.
- **Other language ecosystems initially emphasize boundaries:** Julia, R, Rust, C++ and Java candidates should first inform shared data/geometry/tensor contracts, native providers, format exchange and differential fixtures. Do not promise language-level API clones where ownership, lifetimes, host models or runtime semantics do not translate.

The implementation order is a leverage and verification strategy, not an adoption ranking: establish shared data/geometry contracts and format interoperability; deepen existing JavaScript geospatial targets; add selected GeoPandas/Shapely/Rasterio/xarray and NumPy/SciPy workflows; then qualify ML inference/model interchange and commercial server/desktop GIS profiles against concrete user workflows.


## 4. Ecosystem research protocol

Every target candidate receives a durable evidence record. A target record must include:
- Stable target ID, name, category, language/runtime and canonical project/home/documentation URLs.
- Maintainer/governance model, license and commercial/community status where relevant.
- Current stable version, supported versions and relevant release dates.
- Public API/documentation entry points and specification/version references.
- Main use cases, user groups and deployment environments.
- Historical adoption and influence.
- Current adoption indicators and their collection dates.
- Ecosystem reach: integrations, dependent packages, plugins, file formats and downstream use.
- Technical influence: standards, algorithms or conventions adopted elsewhere.
- Maintenance health: release cadence, contributor activity, issue response, security posture and governance.
- Roadmap signals, emerging alternatives and future risks.
- CrossJS capability overlap, likely user value and estimated compatibility effort.
- Evidence URLs, retrieval date, metric definition, limitations and confidence.
- Researcher/reviewer and unresolved questions.

### 4.1 Evidence hierarchy

Prefer, in order, direct and reproducible evidence:
1. Official API documentation, release notes, specifications, source repositories and governance/security records.
2. Package registries, download/usage analytics and dependency graphs with clear time windows.
3. Public surveys and reputable ecosystem reports with disclosed methodology.
4. Production case studies, conference material and vendor-neutral technical evaluations.
5. Community discussions and qualitative reports, clearly labeled as anecdotal.

Do not treat stars, downloads, search popularity or a single survey as a complete adoption measure. Record what each metric actually measures, its time window, sampling bias and whether it is comparable across languages. Never combine incomparable metrics into a falsely precise ranking.

### 4.2 Historical, current and future assessment

Assess three separate horizons:
- **Historical relevance:** foundational influence, legacy installed base, migration burden and conventions other libraries adopted.
- **Current relevance:** active usage, production importance, developer mindshare, integrations, maintenance and ecosystem breadth.
- **Future prospects:** roadmap credibility, standards momentum, hardware/runtime evolution, funding/governance sustainability, emerging competition and likely adoption.

Future projections must be scenarios with assumptions and confidence, not statements of fact. Record a base case, upside case and downside risks where uncertainty is material. Date every forecast and schedule reassessment.

### 4.3 Candidate scoring

Score each candidate on a documented 0–5 scale, with evidence and confidence:
- Adoption/reach (20%).
- Cross-domain leverage and interoperability value (20%).
- User migration value and demand (15%).
- Technical influence/standardization (10%).
- Future momentum and strategic durability (10%).
- Maintenance and governance health (10%).
- CrossJS feasibility and ability to deliver credible behavior (10%).
- Licensing, security and dependency risk (5%; score higher for lower risk).

These weights are a starting rubric, not a substitute for judgment. Publish raw dimensions as well as weighted totals. Add a confidence rating and evidence-quality note; a high score with weak evidence must not outrank a well-supported candidate automatically.

Produce category-specific shortlists (normally top five, extending to ten when justified). Also identify cross-cutting foundations whose value comes from serving multiple target ecosystems. Separate popularity ranking from CrossJS priority: a popular but infeasible or low-leverage target may be a lower implementation priority.

### 4.4 Research audits

An independent reviewer checks:
- Correct target identity, category, version and canonical sources.
- Metric definitions, date ranges, reproducibility and comparability.
- Coverage of major alternatives and relevant language/runtime communities.
- Separation of facts, inference and forecasts.
- Bias from vendor marketing, package-download inflation, stars, survivorship and language popularity.
- License/security/governance risks.
- Missing evidence and confidence calibration.
- Whether the shortlist follows the published rubric.

A research record is not accepted while its ranking cannot be reconstructed from the cited evidence.

## 5. From target libraries to compatibility contracts

### 5.1 Target profile

Each selected target receives a compatibility profile before implementation:
- Target ID and exact upstream project/version range.
- Supported CrossJS runtime/module environments.
- In-scope public modules, classes, functions, types and workflows.
- Out-of-scope APIs and explicitly unsupported behaviors.
- API/signature inventory and TypeScript contract locations.
- Observable semantic requirements and source references.
- Version-specific differences and deprecated behavior.
- Upstream conformance/reference fixtures and license/provenance.
- Known CrossJS differences, rationale and migration guidance.
- Compatibility maturity and evidence status.

Do not write a blanket "90% compatible" claim without a defined denominator and verified coverage.

### 5.2 Contract layers

Use the canonical hierarchy in CONTRACT-DESIGN-PROCEDURE.md. A target contract normally has:
1. **API surface:** exports, signatures, generics, overloads, options, return types and errors.
2. **Behavior:** accepted inputs, coercion, output, mutation, ordering, indexing, lifecycle and failure modes.
3. **Semantics:** numerical precision, dtype rules, null/missing/NaN, coordinate conventions, topology, alignment, time and other domain meaning.
4. **Interoperation:** conversions, ownership, zero-copy conditions, formats, external object identity and version negotiation.
5. **Runtime:** CJS/ESM, Node/browser/worker support, sync/async behavior, optional providers and host limitations.

Every contract statement is tagged as one of:
- MUST_MATCH: required observable parity within the declared version/platform scope.
- DOCUMENTED_DIFFERENCE: intentional and visible divergence with rationale.
- CROSSJS_EXTENSION: additional CrossJS behavior, not attributed to upstream.
- UNSUPPORTED: explicitly not implemented.
- UNVERIFIED: not yet established by adequate evidence.

A contract also records its source class: official documentation/specification, upstream source observation, differential experiment, independent fixture, or CrossJS design decision. Source observation must not be mistaken for a public guarantee.

### 5.3 TypeScript contracts are necessary, not sufficient

TypeScript contracts should model the public API faithfully, including overloads, generic relationships, literal options, nullability and error-prone boundaries. They should be compiled as positive and negative fixtures.

For JavaScript consumers, runtime behavior remains authoritative. Every material contract requires runtime tests. A declaration that compiles but describes behavior the runtime does not implement is a defect; a runtime behavior that exists but is undocumented or untyped is an inventory gap.

### 5.4 Compatibility mapping

For each upstream API/behavior, record:
- Upstream symbol or behavior ID.
- CrossJS public symbol/behavior ID.
- Contract requirement and source.
- Mapping type: direct facade, adapter, wrapper, composition, or unsupported.
- Any translation, normalization, allocation, copy, transfer or lifecycle change.
- Positive, negative, boundary and differential tests.
- Compatibility status and exact evidence commit.

Preserve familiar usage patterns where valuable, but do not expose upstream private objects or make them required internal dependencies.

## 6. Intermediate representation and architecture research

Intermediate representations must be derived from the union of selected consumer requirements and the lowest-level guarantees CrossJS can actually provide. Neither an upstream library's internal representation nor the current CrossJS implementation is automatically normative.

### 6.1 Candidate families

Investigate only where supported by target requirements; examples include:
- Primitive/logical values, dtype descriptors and validity states.
- Dense, strided, sparse, ragged and labeled arrays.
- Buffers, typed views, ownership/borrow/share/transfer descriptors.
- Columns, Series, Tables/DataFrames and indexes.
- Tensors, tensor views, computation graphs and device buffers.
- Geometry, coordinate sequences, topology, features and feature collections.
- Raster grids, tiled/chunked arrays, meshes, point clouds and volumes.
- CRS/coordinate-operation descriptors and spatial indexes.
- Streams, cursors, datasets and lazy/materialized query plans.

These are candidate representations, not a mandate to create a class for every noun. A protocol or structural contract may be more appropriate than a concrete exported class.

### 6.2 Evaluation dimensions

For each candidate representation, compare:
- Semantic expressiveness and ability to preserve upstream-observable behavior.
- Type safety, schema evolution and extensibility.
- Memory layout, allocation, locality, alignment and cache behavior.
- Ownership, aliasing, views, readonly enforcement and lifetime.
- Null, missing, NaN, invalid and masked-value semantics.
- Mutability, persistent/immutable operations and concurrency.
- Indexing, slicing, broadcasting, ordering and identity.
- Precision, units, coordinate systems and numerical stability.
- CPU, WASM, worker, GPU and native provider compatibility.
- Zero-copy feasibility and the precise conditions under which it is true.
- Streaming, chunking, lazy execution and out-of-core operation.
- Serialization and interchange format fit.
- Adapter complexity and compatibility with other target ecosystems.
- Benchmark results, implementation complexity and maintenance cost.
- Failure modes, security/resource-exhaustion risks and debuggability.

Use real workload shapes and representative operations. Avoid microbenchmarks that reward one data layout while ignoring conversion costs or full workflows.

### 6.3 Top-down and bottom-up convergence

Run two independent passes:
- **Top-down pass:** derive consumer requirements from target contracts and real workflows.
- **Bottom-up pass:** inspect CrossJS source, tests and platform limits to establish what lower layers guarantee and can enforce.

Reconcile at the narrowest middle layer. For each disputed choice, record consumer requirement, lower-layer guarantee, semantic owner, candidate designs, conversion policy, failure behavior, performance evidence, interoperability consequences and decision.

Mandatory separation rules:
- Logical dtype is not physical storage type.
- Logical values/validity are not buffer bytes.
- Logical array layout is not physical allocation.
- Storage location is not execution target.
- Operation meaning is not provider implementation.
- Geometry semantics are not renderer scene objects.
- CRS identity is not a coordinate tuple.
- External API compatibility is not internal class identity.

No top-down or bottom-up participant may unilaterally make a disputed middle-layer proposal normative. The agreed contract and its evidence are the decision record. When evidence is insufficient, keep alternatives open and create a bounded research item rather than prematurely standardizing.

### 6.4 Architecture decision records

Consequential representation decisions require an ADR containing context, requirements, alternatives, evaluation, decision, rejected options, consequences, migration, compatibility effects, benchmark/test evidence and revisit triggers. Record whether the decision is reversible. Do not let a temporary implementation convenience become an undocumented permanent contract.

## 7. Select the 1.0.0 compatibility promise

Popularity alone does not determine the release scope. Select capabilities by user value, reuse, strategic importance, feasibility, semantic risk, maintenance cost and ability to verify.

For every proposed 1.0 capability, estimate:
- Number and importance of target ecosystems served.
- Weighted usage importance within each target.
- Dependency centrality and lower-layer reuse.
- API/semantic implementation effort.
- Differential/reference-test availability.
- Runtime/platform matrix cost.
- Performance requirements and likely competitive advantage.
- Known incompatibilities and migration burden.
- Long-term maintenance and security burden.

Classify each item:
- CORE_1_0: stable CrossJS-owned foundation required by multiple capabilities.
- COMPAT_1_0: stable, explicitly bounded compatibility surface.
- ADAPTER_1_0: supported interoperability boundary to an external ecosystem/format.
- EXPERIMENTAL: usable but not covered by stable compatibility guarantees.
- DEFERRED: intentionally postponed.
- UNSUPPORTED: explicitly outside the declared scope.

The maintainer and collaborating agents should produce a proposed matrix with rationale and dependencies. Consequential public API, compatibility, licensing or architecture decisions require explicit maintainer agreement before becoming normative. Keep the 1.0.0 scope small enough to test honestly; a smaller verified promise is preferable to a broad unsupported claim.

## 8. Implementation protocol

Implement from stable lower-level contracts upward, while allowing vertical slices when their dependencies are sufficiently specified.

For each implementation work item:
1. Claim the work item in the registry and verify its file scope does not overlap another active claim.
2. Read the relevant target profile, contract, architecture and source/test evidence.
3. Record an implementation plan and explicit non-goals.
4. Implement CrossJS-native internals independently; add a compatibility facade at the public boundary.
5. Preserve existing CrossJS APIs unless a separately approved change says otherwise.
6. Add tests against the CrossJS contract and upstream observable behavior.
7. Test conversions, ownership, copies/transfers, errors and unsupported cases.
8. Update declarations, exports, registries, docs and generated metadata.
9. Run relevant tests, exact-head CI and performance benchmarks.
10. Request independent review, repair findings and rerun affected checks.
11. Record exact commit SHA, changed files, test commands/results, benchmark environment, review outcome and residual limitations.
12. Mark the item done only when its acceptance criteria and evidence are complete.

Do not add an abstraction solely because an upstream library has a similarly named class. Do not introduce a mandatory dependency on a target library to implement its compatibility facade. External implementations may be used as optional differential oracles and adapters subject to licensing, security and reproducibility review.

## 9. Compatibility and performance audits

### 9.1 API coverage audit

Enumerate documented public exports and important workflows for each target version. Classify each as implemented, partial, documented difference, unsupported or unverified. Include overloads, options, callbacks, errors, lifecycle and module resolution—not just symbol names.

### 9.2 Behavioral differential audit

Compare CrossJS with the upstream reference implementation using curated deterministic fixtures and generated/property-based cases. Cover ordinary inputs, edge cases, invalid inputs, mutation, ordering, precision, errors and interactions across APIs. Pin upstream versions and fixture provenance. Where upstream behavior is nondeterministic or environment-specific, specify tolerances and reproducibility limits.

### 9.3 Type contract audit

Compile positive and negative TypeScript fixtures for expected assignments, overload selection, generic propagation, nullability and rejected inputs. Separately test JavaScript runtime behavior. Type coverage never substitutes for runtime conformance.

### 9.4 Interoperability audit

Test round-trips and cross-library workflows across supported formats and runtimes. Record zero-copy only when memory identity/aliasing and lifetime are demonstrated. Explicitly identify copies, materializations, precision loss, dropped metadata, unsupported types and ownership transitions.

### 9.5 Platform audit

Run the declared Node versions, browsers, workers, module formats and optional provider configurations. Record real browser execution separately from Node-based browser mocks. Test missing APIs, partial capabilities, permission failures and provider absence.

### 9.6 Performance audit

Benchmark representative end-to-end workloads against upstream versions, not only isolated kernels. Record hardware, runtime, browser, data shape, dtype, warm-up, repetitions, variance, memory use, allocation/copy/transfer costs and correctness checks. Include small, medium and large workloads where relevant. Report regressions as well as wins. Do not claim CrossJS is faster from incomparable environments or cherry-picked cases.

### 9.7 Security and maintenance audit

Review untrusted input handling, resource exhaustion, deserialization, dynamic code, native binaries, optional dependencies, license obligations, upstream vulnerabilities and maintenance burden. Compatibility must not justify unsafe defaults.

### 9.8 Audit outcome

Each finding has an ID, severity, affected contract/target, evidence, impact, reproducibility, recommended action, owner and status. Critical/high findings block the relevant compatibility claim. Medium/low findings require explicit disposition. An audit records both confirmed parity and known gaps.

## 10. Measuring compatibility honestly

Do not report one unqualified percentage for an entire ecosystem. Publish a separate scorecard per target, version range, platform and capability family.

For each target, define a weighted denominator from the documented API/behavior inventory. Assign weights based on documented importance and usage evidence, not implementation convenience. Score each item:
- 1.0: verified observable parity for the declared scope.
- 0.5: meaningful partial coverage with explicit limits.
- 0.0: unsupported, incompatible or not implemented.
- UNVERIFIED: excluded from the verified numerator and reported separately; never silently counted as success.

Weighted coverage = sum(weight × verified score) / sum(weight for all in-scope items). Publish the denominator, weighting method, unverified count, test coverage, version/platform scope and confidence. Report API-symbol coverage, behavioral coverage, semantic coverage, interoperability coverage and workflow coverage separately.

A "90% drop-in replacement" claim requires:
- A declared target/version/platform and workload population.
- A representative, usage-weighted inventory.
- High behavioral and semantic coverage, not merely symbol coverage.
- Application-level migration fixtures that run with minimal changes.
- No undisclosed critical incompatibilities in common workflows.
- Published exclusions, known differences and residual risks.

Compatibility percentage does not measure performance. Performance advantage is a separate benchmark result.

## 11. Multi-agent collaboration protocol

The shared branch and work registry remain the source of coordination truth.

### 11.1 Roles

Work may be divided among:
- Ecosystem researchers: target inventory, adoption evidence and forecasts.
- Compatibility analysts: API/behavior inventories and reference fixtures.
- Top-down contract designers: consumer-facing semantics and workflows.
- Bottom-up auditors: source-backed primitives, memory, runtime and provider guarantees.
- Synthesis/architecture agents: reconcile proposals and maintain ADRs.
- Implementers: source changes, tests and adapters.
- Independent reviewers: verify claims and findings against diff and evidence.

One agent may perform multiple roles on different items, but implementation and independent review of the same change should be separated where practical.

### 11.2 Work decomposition

Every item needs a stable ID, goal, scope, non-goals, dependencies, file_scope, acceptance criteria, risk and evidence requirements. Split work by non-overlapping file scope and dependency order, not merely by topic labels. Research can run in parallel; shared-file writes and branch commits must be serialized.

Before starting:
- Inspect the active shared branch, PR, latest SHA and recent commits.
- Read AGENTS.md, CONTRIBUTING.md, this strategy, ROADMAP-WORKFLOW.md and relevant domain contracts.
- Fetch the latest registry and claim one eligible item with its current blob SHA.
- Do not edit until the claim succeeds.
- Do not duplicate or overwrite another agent's active scope.

Use leases and heartbeats as defined in ROADMAP-WORKFLOW.md. A stale lease is not proof the owner stopped; inspect commits and coordinate before reclaiming. If scopes overlap, pause and agree on a single owner or explicitly partition the files.

### 11.3 Integration and decision-making

All normal work uses the one shared development branch and one open development PR. Never create competing feature branches or PRs. Keep commits focused and do not rewrite shared history. A documentation-only strategy change does not authorize implementation changes in another agent's scope.

Agents may recommend architecture and 1.0 decisions. They must distinguish evidence-backed facts, proposals and decisions requiring maintainer approval. Public breaking changes, new compatibility promises, security-policy changes, licensing decisions and irreversible architecture choices require explicit maintainer agreement.

### 11.4 Independent review and repair

Reviewers inspect the actual diff, task contract, tests and external evidence independently. Findings include severity, file/line, impact, evidence and a concrete fix. Critical/high findings block completion. Apply bounded repair iterations under AI-DEVELOPMENT.md; do not weaken tests or convert unknown results into passes.

## 12. Gates and deliverables

The strategy proceeds through gates. Work may overlap where dependencies permit, but a later gate must not be treated as approved merely because its documents exist.

| Gate | Required deliverables | Exit criteria |
|---|---|---|
| G0 — Baseline | Repository capability inventory, existing target matrices, current architecture and audit review | Existing facts and gaps are source-backed; duplicate registries identified |
| G1 — Ecosystem landscape | Category taxonomy, target records, evidence dataset, historical/current/future analysis, ranked shortlists | Independent research audit passes; rankings reproducible |
| G2 — Compatibility profiles | Versioned top-target API and workflow inventories, TypeScript/runtime contract plans, exclusions | Public scope, source provenance and observable requirements reviewed |
| G3 — Representation convergence | Top-down requirements, bottom-up audits, alternatives matrix, ADRs and middle-layer contracts | No unresolved contradiction in dependencies needed for first vertical slice |
| G4 — 1.0.0 selection | Prioritized capability matrix, dependency graph, risk/effort estimates, release promise | Maintainer approves explicit stable/experimental/deferred boundaries |
| G5 — Implementation | Contract-backed vertical slices, adapters, tests, docs and benchmarks | Definition of Done satisfied for each item |
| G6 — Compatibility qualification | API, behavior, type, platform, interop, security and performance reports | Target-specific claims supported by exact-head evidence |
| G7 — Release readiness | Migration examples, limitations, scorecards, versioning and support policy | Release checklist passes; maintainer explicitly authorizes release |

Deliverables should be machine-readable where practical: ecosystem records, compatibility targets, API mappings, audit findings, contract IDs, test mappings, benchmark records and work registry entries. Markdown explains the decisions; JSON/fixtures make the inventory reviewable and automatable.

## 13. First execution sequence

The recommended initial sequence is:
1. Audit existing CrossJS ecosystem matrices and architecture documents; identify overlap, stale entries and unsupported claims.
2. Define the common target-record schema, scoring rubric and evidence provenance format.
3. Build the first ecosystem landscape across GIS, data science, ML, visualization and data infrastructure.
4. Select an initial top-five shortlist per category, expanding only where evidence justifies it.
5. Build compatibility profiles for the highest-leverage targets, beginning with NumPy, pandas, CesiumJS and key ML/visualization ecosystems.
6. Create API/behavior inventories and contract coverage maps for those targets.
7. Continue the primitive and bottom-up audit in parallel, but keep primitive decisions provisional until they are tested against top-down requirements.
8. Reconcile the first shared data, compute and geospatial middle layers and record ADRs.
9. Propose the 1.0.0 compatibility matrix for maintainer review.
10. Implement one representative vertical slice per major domain and validate the workflow end-to-end before scaling out.

This sequence is a recommendation, not an assumption that all target contracts must be complete before any implementation can proceed. The key constraint is that no implementation may silently turn an unreviewed assumption into a permanent public contract.

## 14. Definition of success

CrossJS succeeds when users can adopt familiar interfaces with minimal migration effort, when common workflows behave as documented, when different ecosystems interoperate through explicit and efficient boundaries, and when the internal implementation can evolve independently to outperform the systems it emulates.

The guiding rule is:

**Match what users can observe. Independently engineer everything they cannot—and never sacrifice correctness or interoperability merely to imitate an upstream implementation.**


## 15. Evidence-backed ecosystem compatibility contracts

The proposed [ecosystem compatibility contract](ECOSYSTEM-COMPATIBILITY-CONTRACT.md) refines Gate G2 into a version- and platform-scoped profile: target baseline, included/excluded public surface, layer and semantic ownership, upstream API/type mappings, atomic compatibility claims, reproducible conformance cases, evidence and implementation provenance. Its machine-readable adoption record is [`conformance/ecosystem-compatibility-contract.json`](../conformance/ecosystem-compatibility-contract.json).

A compatibility claim is not established by an API name, TypeScript declaration, package installation, source resemblance or architecture document. Record observable inputs, calls, outputs/errors and side effects; distinguish official documentation, source review, black-box observations, CrossJS tests, design decisions, license review and benchmarks. Keep profile status separate from per-claim verification. Unverified behavior is not a pass.

The contract follows the normative six-layer ownership model: ecosystem facades in `ecosystems`, canonical semantics in `domain`, formats and bridges in `interoperability`, and runtime/hardware providers in `env`. No external JavaScript production dependency is permitted. Source reuse is evaluated per component with file-level license, provenance, notice, integrity, dependency and architectural-fit evidence.

The [adoption roadmap](ECOSYSTEM-CONTRACT-ADOPTION-ROADMAP.md) proposes schema/validator hardening, documentation registration, a pinned RAPIDS/cuDF profile, a narrow CPU-side cuDF/Arrow conformance slice, later cross-domain composition, and only then optional provider evaluation. This sequence is an addendum, not a second work registry; the shared work registry remains authoritative for ownership, leases and status.

The draft's multi-domain vector-to-inference workflow remains a useful eventual integration test, but is deferred as the first conformance pilot because it couples too many upstream contracts. Begin with a narrow target-specific slice and compose it after the constituent semantics are independently evidenced. The RAPIDS candidate scores remain low-confidence local research signals, not an ecosystem-wide ranking.

The proposal remains provisional until its runtime validator is hardened, its TypeScript contract is compiled with pinned tooling, its generated publication is registered, and target-specific conformance evidence exists. These gates do not change the existing release or maintainer-approval requirements.

## 16. Publication boundary for unapproved adapters

An adapter may remain as internal implementation or test scaffolding while it is under research, but it is not part of the public compatibility surface until explicitly approved. Do not list unapproved adapters in public documentation, package manifests, conformance target registries, generated inventories or published compatibility claims. This boundary is recorded by [DEC-PUB-001](DECISION-LOG.md#dec-pub-001).
