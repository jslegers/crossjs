# CrossJS design decision log

Human-readable companion to DECISION-LOG.json. Stable IDs are shared across records, contracts, work items, tests and PR discussions. Statuses: proposed, trial, accepted, rejected, superseded. Preserve superseded history; accepted decisions remain revisitable when their trigger occurs.

## DEC-STRAT-001 — Observable compatibility, implementation independence
- Status: proposed foundational principle.
- Decision: reproduce selected upstream public interfaces and observable behavior/semantics; do not copy private internals. CrossJS internals may be fundamentally different and should optimize performance, interoperability, portability, composability and maintainability.
- Motivation: familiar UX and low migration cost must coexist with an independently engineered platform.
- Alternatives: clone upstream architecture; CrossJS-only APIs; compatibility facades over an independent shared foundation.
- Rationale: facades preserve familiarity without inheriting accidental internal constraints.
- Evidence: maintainer direction and existing compatibility strategy; validate with conformance tests and workload benchmarks.
- Consequences: target profiles separate observable requirements from implementation choices.
- Revisit when: behavior appears to mandate an internal detail, or optimization changes timing, precision, errors or lifecycle.

## DEC-STRAT-002 — Implementation-led incremental design
- Status: proposed process principle.
- Decision: build a meaningful working draft early, then refine through implementation, tests, observed behavior, benchmarks and review.
- Motivation: design consequences often become clear only after implementation and real workflows exist.
- Alternatives: exhaustive pre-design; unstructured code-first development; bounded draft-first iteration with synchronized decisions.
- Rationale: reduce speculative lock-in while retaining explicit contracts.
- Evidence: maintainer instruction and PRIM-001 draft-first request.
- Consequences: draft status is explicit; implementation evidence may revise earlier assumptions.
- Revisit when: draft-first work causes avoidable rework or record overhead exceeds its value.

## DEC-STRAT-003 — Dual human/machine decision records
- Status: proposed.
- Decision: record consequential decisions in Markdown and machine-readable JSON with stable IDs and consistency checks.
- Motivation: human review, agent handoffs, automation and later reassessment.
- Alternatives: Markdown only; JSON only; dual linked records.
- Consequences: update both records together; JSON does not replace rationale.
- Revisit when: a generated single-source approach removes drift without reducing readability.

## DEC-STRAT-004 — Ecosystem-driven target selection
- Status: proposed.
- Decision: assess targets across languages/platforms historically, currently and prospectively before final ranking.
- Motivation: avoid current implementation bias and popularity-only decisions.
- Alternatives: code-led selection; popularity-only ranking; multidimensional evidence-backed assessment.
- Consequences: provenance and uncertainty are mandatory; no final ranking until independent review.
- Revisit when: category scope or ecosystem shifts materially.

## DEC-STRAT-005 — Top-down and bottom-up convergence
- Status: proposed.
- Decision: reconcile consumer requirements with source-backed lower-layer guarantees before middle-layer contracts become normative.
- Motivation: avoid infeasible abstractions and low-level designs that lose user-visible semantics.
- Alternatives: top-down only; bottom-up only; parallel passes with explicit convergence.
- Consequences: record both evidence directions; unresolved seams remain provisional.
- Revisit when: a domain proves dual-pass overhead without benefit.

## DEC-STRAT-006 — Separate compatibility, native and extension surfaces
- Status: proposed.
- Decision: distinguish upstream compatibility facades, CrossJS-native APIs and explicit CrossJS extensions.
- Motivation: allow improvement without silently changing upstream observable semantics.
- Alternatives: blended API; compatibility-only API; distinct interoperable surfaces.
- Consequences: document surface ownership and expose non-equivalent optimizations explicitly.
- Revisit when: user evidence shows separation harms discoverability.

## DEC-STRAT-007 — Target-specific multidimensional compatibility
- Status: proposed.
- Decision: report API, behavior, semantics, workflows, platforms and interoperability independently per target/version; report performance separately.
- Motivation: symbol counts do not predict drop-in migration success.
- Alternatives: one aggregate percentage; unweighted checklist; weighted evidence-backed scorecards.
- Consequences: 90% claims require representative migration workflows; performance claims require comparable benchmarks.
- Revisit when: a validated metric predicts migration success better.

## DEC-STRAT-008 — Maintainer approval for 1.0.0 promises
- Status: proposed governance rule.
- Decision: agents may research and propose; stable public promises and release scope require explicit maintainer approval.
- Motivation: compatibility commitments are consequential and costly to reverse.
- Consequences: candidate scope is nonbinding; experimental/deferred/unsupported states remain visible.
- Revisit when: project governance changes through explicit maintainer direction.

## DEC-STRAT-009 — Separate ecosystem adoption metrics and preserve provenance
- Status: proposed.
- Decision: never collapse developer surveys, GitHub contributors, registry downloads, dependents, cumulative installs and website fingerprints into one popularity score. Preserve population, denominator, time window, platform, source and caveats; unknown is null.
- Motivation: each source measures a different population and is affected by distinct sampling, automation, mirrors, caches and distribution channels.
- Alternatives: blended popularity score; download-only ranking; separate evidence dimensions with provenance.
- Evidence: Stack Overflow Developer Survey 2026; GitHub Octoverse 2025; GDAL 2025 user survey; PyPI's 2026 download-count correction; Python Packaging User Guide.
- Consequences: rankings remain multidimensional; split PyPI series at 2026-08-24; do not treat missing evidence as zero; collect native C/C++ and PHP through their own channels.
- Revisit when: a validated cross-platform metric with a defensible shared population becomes available.


## DEC-PRIM-001 — Additive language-neutral primitive draft
- Status: trial; exploratory implementation, not a stable 1.0.0 commitment.
- Decision: add algebraic Option/Result/Variant values, ByteSpan, BitSet, Range/Slice/Interval, checked numeric operations and lazy iterator helpers as additive primitives.
- Motivation: provide small composable building blocks for future data, compute and adapter layers without duplicating JavaScript or existing CrossJS abstractions.
- Alternatives: adopt a broad foreign-language runtime model; add wrappers for native Map/records; wait for a complete middle-layer design; prototype a bounded additive set.
- Rationale: a bounded working slice tests the semantics while leaving room for implementation evidence to change the design.
- Evidence: current bytes/dtype/collections/NDArray/Column implementation and tests; PRIM-001 exploratory draft.
- Consequences: Range is half-open and separate from existing inclusive range(); BitSet does not replace Column masks; checked operations are opt-in and do not alter NDArray promotion; ByteSpan borrowing is explicit and copying is opt-in.
- Revisit when: DATA-001 through DATA-004 or MID-001 identify conflicting lower-layer guarantees; consumer tests reveal missing semantics; CJS/ESM/type parity or performance evidence suggests changes.


## DEC-PRIM-002 — Namespace algebraic values to preserve existing utility names
- Status: trial.
- Decision: expose Option, Result and Variant as frozen namespaces, with descriptive top-level helper names where needed; do not export bare some/none/ok/err aliases.
- Motivation: the existing utility aggregate already exposes some from its asynchronous helper module. A bare Option.some export would silently change that established root API.
- Alternatives: overwrite the existing name; rename the existing helper; use namespaced algebraic constructors and preserve the old root binding.
- Evidence: source-backed module order and current util export map; CJS/ESM aggregate contract.
- Consequences: Option.some, Result.ok and Variant.of are discoverable without a breaking collision; direct named helpers use optionSome/resultOk names.
- Revisit when: a future major-version API policy explicitly permits renaming or reorganizing the legacy utility surface.


## DEC-PRIM-003 — Defer generic conversion and capability runtime abstractions
- Status: trial.
- Decision: reuse existing structural traits for capability contracts and keep conversion behavior explicit at adapter boundaries; do not add a generic CapabilitySet or ConversionDescriptor primitive in this draft.
- Motivation: provider capability is separate from operation meaning, and conversion behavior belongs to adapters until the middle-layer contract identifies shared semantics and an actual consumer.
- Alternatives: add a universal capability registry and conversion descriptor now; duplicate the trait system; keep adapter-specific contracts and revisit after MID-001.
- Evidence: existing src/util/traits.cjs structural contract API; current adapter boundaries; joint contract vocabulary that separates provider capability from operation meaning.
- Consequences: no competing capability model is introduced; adapters retain explicit lossless/lossy/materializing/transfer semantics where relevant; future common abstractions require consumer evidence.
- Revisit when: MID-001 or concrete adapter consumers identify stable cross-domain semantics that cannot be represented cleanly by existing traits and adapter contracts.


## DEC-STRAT-009 — Evidence pass 2: preserve measurement context
- Evidence update: Stack Overflow 2026 reports R 4.5% and Julia 1.5% of respondents (n=14,099); R Observatory reports a 73.8% share for the top 1% of CRAN packages and a median of 496 downloads in its one-mirror rolling 30-day view; JetBrains State of C++ 2025 (n=1,800) shows substantial system-package-manager and vendored-source use; the 2026 PHP survey (approximately 6,500 PHP developers) identifies API/service integration as a major workload; Edge AI and Vision Alliance 2026 gives a domain-specific ML framework mix.
- Interpretation: these sources strengthen the case for R, native C/C++, PHP service boundaries and workflow-specific ML profiles, but do not support a unified ranking. In particular, one-mirror CRAN downloads, specialist CV survey responses and C++ dependency-acquisition practices must retain their own denominators and caveats.
- Sources: https://survey.stackoverflow.co/2026/technology/data ; https://observe.rstats.dev/insights/use?channel=cran&eco=cran ; https://lp.jetbrains.com/the-state-of-cpp-2025/ ; https://lp.jetbrains.com/the-state-of-php-2026/ ; https://www.edge-ai-vision.com/wp-content/uploads/2026/12/Edge_AI_and_Vision_Alliance_Member_Briefing_20261201_FINAL.pdf


## DEC-DATA-001 — Use the canonical own-property dtype validator
- Status: trial.
- Decision: NumericStorage validates dtype names through the shared `isNumericDType()` predicate rather than truthiness lookup on the dtype map.
- Motivation: inherited object properties must not pass a closed dtype whitelist or produce storage with a non-typed-array payload.
- Alternatives: keep truthiness lookup; add local own-property checks; reuse the canonical validator.
- Evidence: DATA-001 source audit; regression cases for `constructor`, `toString`, `valueOf`, `hasOwnProperty` and `__proto__` in ESM and CommonJS.
- Consequences: unsupported inherited names consistently throw TypeError; the public dtype set is unchanged.
- Revisit when: dtype registry representation or validation semantics change.

## DEC-DATA-002 — Defer logical dtype width metadata changes
- Status: proposed.
- Decision: defer changing BigInt/Date width metadata until `bits` and `bytesPerElement` are explicitly defined as logical, in-memory or interchange representation.
- Motivation: Table ValueColumn stores JavaScript BigInt and Date values, while Arrow maps them to fixed-width integer/timestamp encodings.
- Alternatives: leave metadata undocumented; set logical widths to null; split logical and representation descriptors.
- Evidence: DATA-001 source audit of `src/util/dtype.cjs`, `src/util/table.cjs` and Arrow boundary tests.
- Consequences: existing metadata remains unchanged during the draft; adapters must not infer ValueColumn's physical storage from these fields.
- Revisit when: MID-001 defines representation ownership or an adapter consumes these fields.

## DEC-DATA-003 — Keep promotion grouping semantics provisional
- Status: proposed.
- Decision: retain current CrossJS promotion behavior while leaving staged-composition semantics open for the operation contract.
- Motivation: promoting a variadic set of original dtypes can differ from promoting an intermediate result dtype whose representable domain is wider.
- Alternatives: force associativity; retain current behavior without an associativity guarantee; use operation-specific promotion descriptors.
- Evidence: DATA-001 example `promote(int16,uint16)=int32`, `promote(int32,float32)=float64`, while `promote(int16,uint16,float32)=float32`.
- Consequences: no implicit API change; MID-001/OperationSpec must define operation-level semantics before stable promotion promises.
- Revisit when: chained arithmetic conformance or real workloads require a defined composition guarantee.


## DEC-DATA-004 — Keep generated strides safe for empty shapes
- Status: trial.
- Decision: when a zero-sized shape has an overflowing suffix stride product, reset that product to zero while preserving safe suffix strides.
- Motivation: no element is reachable in a zero-sized array, so an unaddressable suffix product must not make an otherwise valid shape fail.
- Alternatives: reject such shapes; use all-zero strides for every empty shape; preserve safe suffix strides and reset only overflowing products.
- Evidence: DATA-002 audit and ESM/CommonJS regression tests for leading-zero shapes with large trailing dimensions.
- Consequences: valid empty shapes remain constructible; every exposed stride is a safe integer; empty arrays remain contiguous by definition.
- Revisit when: a stable external layout contract requires a different canonical empty-stride representation.

## DEC-DATA-005 — Keep low-level NDArray view offsets storage-relative provisionally
- Status: proposed.
- Decision: retain current `view()` offsets relative to the shared NumericStorage and document that they are not confined to the source view's reachable span.
- Motivation: current behavior supports explicit low-level layout views, but the method name may imply parent-span confinement.
- Alternatives: constrain to the source view; retain storage-relative offsets; split parent-bounded and storage-view APIs.
- Evidence: DATA-002 source inspection of `NDArray.view()` and constructor bounds validation.
- Consequences: no observable behavior change; middle-layer consumers must choose intended view semantics explicitly.
- Revisit when: MID-001 identifies a consumer requiring parent-view confinement or a separate storage-view API.


## DEC-DATA-006 — Recognize cross-realm ArrayBuffer by intrinsic brand
- Status: trial.
- Decision: use the intrinsic ArrayBuffer byteLength getter to recognize genuine buffers across realms.
- Motivation: the public ArrayBufferLike input contract and cross-realm typed-array support should not reject a genuine raw buffer solely because instanceof is realm-local.
- Alternatives: keep instanceof; copy all cross-realm buffers through an external conversion; use intrinsic brand getter.
- Evidence: DATA-003 audit and ESM/CommonJS tests for cross-realm ArrayBuffer and SharedArrayBuffer.
- Consequences: cross-realm raw ArrayBuffer can be borrowed or copied explicitly; SharedArrayBuffer detection remains separate.
- Revisit when: another host runtime requires a different supported buffer brand.

## DEC-DATA-007 — Reject invalid explicit allocation values
- Status: trial.
- Decision: reject invalid explicit byteOffset, length, ownership and transfer descriptor values instead of coercing them to defaults.
- Motivation: only omitted values should receive defaults; null, NaN and invalid ownership labels must fail validation.
- Alternatives: preserve truthiness defaults; coerce invalid values; distinguish undefined from explicit invalid values.
- Evidence: DATA-003 invalid-option regression tests and source audit.
- Consequences: invalid byteOffset/length/ownership fails predictably; static allocate requires an explicit non-negative safe integer.
- Revisit when: the public option contract intentionally adds nullable or coercible forms.

## DEC-DATA-008 — Keep storage domains distinct from compute execution placement
- Status: proposed.
- Decision: keep storage allocation domains (`host/shared`) distinct from compute provider execution-placement labels (`cpu/webgpu`).
- Motivation: allocation backing and execution placement are independent axes and cannot be compared directly.
- Alternatives: conflate both under memoryDomain; rename compute field immediately; document distinct vocabularies and map in adapters.
- Evidence: DATA-003 audit of NumericStorage, Tensor and ComputeRegistry.
- Consequences: no public rename in this draft; adapters must make explicit capability mapping.
- Revisit when: MID-001 designs provider capability and memory transfer contracts.


## DEC-STRAT-009 — Evidence pass 3: ecosystem infrastructure and production context
- Evidence update: Julia's official project site reports 12,000+ registered packages and 100M+ cumulative downloads; Julia package-server maintainers publish daily request telemetry rollups by package/client/region/date and other dimensions. Microsoft reported 2,824 curated vcpkg ports in May 2026. The PostGIS project catalogue lists 716 public-record deployment entries across 92 countries. The 2025 CNCF survey (published January 2026) distinguishes inference hosting from model training/consumption. The 2026 computer-vision survey reports ONNX Runtime inference use at 40%, and Grab documents a production migration of more than half of online deployments to Triton with ONNX as its first migration phase.
- Interpretation: Julia merits continued numerical/scientific compatibility research; native dependency evidence must include distribution channels beyond registries; production GIS evidence supports database/service contracts; and ML compatibility should distinguish authoring/training from interchange, serving and inference.
- Sources: https://www.julialang.org/ ; https://discourse.julialang.org/t/announcing-package-download-stats/69073 ; https://devblogs.microsoft.com/cppblog/whats-new-in-vcpkg-may-2026/ ; https://www.postgis.net/casestudy/ ; https://www.linuxfoundation.org/hubfs/Research%20Reports/CNCF_Annual_Survey_Report_1.15.26.pdf ; https://www.edge-ai-vision.com/wp-content/uploads/2026/12/Edge_AI_and_Vision_Alliance_Member_Briefing_20261201_FINAL.pdf ; https://engineering.grab.com/modernising-grab-model-serving-platform


## DEC-DATA-009 — Keep null, missing and NaN distinct
- Status: trial.
- Decision: keep null, missing and NaN as three distinct logical states across numeric columns and table operations.
- Motivation: null and missing encode different absence states while NaN is a valid numeric payload; collapsing them changes filtering, aggregation, sorting and interchange.
- Alternatives: collapse undefined into null; treat NaN as missing; keep independent states.
- Evidence: DATA-004 behavior matrix and ESM/CommonJS tests for masks, grouping, joins, aggregates, Arrow and JSON.
- Consequences: separate masks/counts remain canonical; NDArray conversion requires explicit fill; Arrow missing export remains rejected.
- Revisit when: a consumer requires a deliberate normalization adapter.

## DEC-DATA-010 — Defer marker-safe mixed-object JSON to a versioned serialization contract
- Status: proposed.
- Decision: treat Table CSV as lossy text projection and defer marker-safe mixed-object JSON to a versioned serialization contract.
- Motivation: CSV has no universal null/missing/empty-string representation, and current JSON marker objects can collide with ordinary mixed object values.
- Alternatives: introduce CSV null/missing/type markers now; version a JSON tagged-value envelope immediately; document limitations and design a focused serialization version.
- Evidence: DATA-004 audit of Table/Series codecs and CSV/Arrow behavior.
- Consequences: no implicit wire-format changes in this draft; JSON marker collision remains an explicit open defect; CSV is not promoted as lossless interchange.
- Revisit when: a versioned Table/Series serialization milestone is scheduled.


## DEC-DATA-011 — Keep Date as a millisecond instant and snapshot ValueColumn values
- Status: trial.
- Decision: keep Date as a millisecond instant and snapshot/validate Date values in ValueColumn.
- Motivation: Date is mutable and invalid instances can defer failure to serialization; snapshots prevent accidental external mutation through common access paths.
- Alternatives: store Date references directly; convert all dates to numeric epoch values; clone valid Date inputs and outputs.
- Evidence: DATA-005 temporal audit and ESM/CJS Date snapshot, invalid-date and cross-realm tests.
- Consequences: valid dates remain ValueColumn objects; get/toArray no longer expose internal Date references; the raw public values array remains a shallow alias; TableIndex.labels is also a frozen but shallow Date alias.
- Revisit when: a broader immutable mixed-value representation is designed.

## DEC-DATA-012 — Keep Arrow timestamp support restricted to timezone-null milliseconds
- Status: trial.
- Decision: keep Arrow timestamp support restricted to timezone-null milliseconds and reject unsupported precision/timezone descriptors.
- Motivation: JavaScript Date cannot represent sub-millisecond precision or retain timezone identity.
- Alternatives: truncate high-precision values; ignore timezone metadata; reject unsupported descriptors and define future types separately.
- Evidence: DATA-005 temporal audit and Arrow timestamp boundary tests.
- Consequences: no silent precision/timezone loss; Arrow interoperability subset remains narrow and explicit.
- Revisit when: a dedicated high-precision/zoned timestamp representation is designed.


## DEC-WEB-001 — Serialize file-backed Storage writes and expose flush
- Status: trial.
- Decision: serialize file-backed Storage snapshots in mutation order. Each flush() call waits only for writes enqueued before that call and rejects if any write in that captured range failed; later writes cannot affect an earlier barrier. Concurrent flush calls independently observe failures in their captured ranges. The memory fallback provides a no-op flush().
- Motivation: independent unawaited file writes can complete out of order and allow an older snapshot to overwrite newer state. A sequence-bounded flush operation makes persistence completion and asynchronous errors observable without making Web Storage mutation methods asynchronous.
- Alternatives: keep independent writes and poll in tests; make setItem/removeItem/clear asynchronous; serialize queued snapshots with a per-call flush barrier.
- Consequences: setItem/removeItem/clear remain synchronous mutations; writes are queued in mutation order; each flush() is a barrier over its captured write sequence; later failures cannot reject an earlier barrier; concurrent barriers do not consume one another's errors; the queue continues after a failed write; memory storage has a no-op flush.
- Revisit when: storage persistence is replaced by a transactional/atomic backend or a broader durability contract is defined.
- Evidence: Node 18 first-attempt failure in CI run 53158201820, caused by unawaited independent `fs.writeFile` calls; current implementation in `src/web/storage-persist.js` and `src/web/internal/storage-write-queue.js`; deterministic deferred-writer tests in `test/web/node-coverage-expansion.test.mjs`.


## DEC-ARCH-001 — Normative layered core architecture and AI-first research mission
- Status: accepted.
- Decision: adopt the six-layer logical architecture `env` → `compat` → `foundation` → `domain` → `interoperability` → `ecosystems`, plus a layerless `shared` root. Native components from any language belong in `compat`; environment/hardware/OS/runtime providers and binaries belong in `env`. External JavaScript production dependencies are prohibited; non-JavaScript dependencies are permitted only as optional impossible-in-JavaScript capabilities or significant accelerators with a complete pure-JavaScript fallback. CrossJS is both an enterprise-quality library and a research project into safe ChatGPT-first development through GitHub integration with minimal routine human involvement.
- Motivation: establish one coherent architecture for all roadmap milestones while improving both product quality and the repeatability of AI-first engineering.
- Alternatives: retain the earlier four-component model; place hardware providers in compatibility; permit third-party JavaScript runtime dependencies; optimize automation without quality constraints; allow unrestricted shared dependencies.
- Evidence: maintainer-approved architecture discussion; `docs/CORE-ARCHITECTURE.md`; `docs/CHATGPT-CORE-ARCHITECTURE.md`; `conformance/core-architecture.json`; `docs/AI-FIRST-DEVELOPMENT-RESEARCH.md`.
- Consequences: every milestone records layer ownership, dependency direction, provider/dependency eligibility, compatibility and evidence. Architectural changes follow the synchronized top-down/bottom-up evolution protocol. Source migration requires inventory and an incremental plan. JavaScript production code is internalized; non-JavaScript providers are optional and provenance-controlled. AI workflow experiments measure throughput and human involvement without weakening correctness, security or evidence.
- Revisit when: implementation evidence shows a layer boundary prevents a materially better design; runtime/hardware/distribution constraints invalidate dependency assumptions; measured workflow evidence supports changing the AI-first operating model; or the maintainer explicitly revises project mission or invariants.

## DEC-PUB-001 — Keep unapproved adapter details out of public compatibility documentation
- Status: accepted.
- Decision: unapproved or user-designated-undocumented adapters may remain in internal source code and internal tests, but must not be named or exposed through public documentation, package manifests, conformance target registries, generated inventories or published compatibility claims until explicit maintainer approval.
- Motivation: prevent accidental public support claims and preserve roadmap discretion while distinguishing internal implementation experiments from the committed compatibility surface.
- Alternatives: publish every discovered adapter as a planned compatibility target; remove the underlying adapter implementation; retain internal implementation and tests while withholding public documentation and metadata until approval.
- Rationale: retaining internal implementation preserves future engineering options without creating an unintended public support commitment.
- Consequences: public documentation, package contents and conformance registries must not advertise unapproved adapters; internal implementation and tests remain unaffected unless separately directed; future publication requires explicit maintainer approval and a corresponding decision record.
- Revisit when: the maintainer explicitly approves public support and compatibility claims for a previously undocumented adapter.

## DEC-INTEROP-001 — Keep interoperability profile classifications within a canonical vocabulary
- Status: accepted.
- Decision: the `interoperability` field in ecosystem profiles uses only the canonical classifications `native-crossjs`, `api-compatible-subset`, `data-format-memory-interoperability`, and `optional-external-runtime-adapter`. Profile-specific capabilities and integration contracts remain in `focus`, `criticalBoundaries`, and `testedSurface` rather than becoming ad hoc classification values.
- Motivation: a stable classification vocabulary keeps maturity independent from interoperability type, preserves meaningful matrix validation, and allows ecosystem-specific capabilities to evolve without fragmenting the taxonomy.
- Alternatives: expand the classification vocabulary with every ecosystem-specific capability label; remove detailed capability information from ecosystem profiles; or normalize classifications while preserving capability detail in descriptive fields.
- Consequences: RAPIDS.ai Node is classified as an API-compatible subset, data-format/memory interoperability target, and optional external runtime adapter. Peculiar Ventures TypeScript Utilities is classified as an API-compatible subset and data-format/memory interoperability target. Profile-specific details remain in their descriptive fields. The `candidate` maturity state remains valid and is tested independently.
- Revisit when: the maintainer approves a new cross-ecosystem interoperability classification with a clear semantic definition and corresponding schema/test update.

## DEC-CI-LEDGER-001 — Check out before generating the CI test-run ledger
- Status: accepted.
- Decision: the `test-ledger` job checks out the repository before generating `reports/test-run-ledger.json`, then passes that generated file to the dependency-complete gate and uploads the same file as an artifact.
- Motivation: `actions/checkout` cleans the working tree. Generating an untracked ledger before checkout can cause checkout to delete it, leaving the gate with a missing file. Checkout-first ordering ensures the ledger is created after cleanup and is the exact file validated and published.
- Alternatives: preserve a pre-checkout ledger across cleanup; generate the ledger in a separate job and transfer it as an artifact; or check out first, generate once, validate and upload the same file.
- Consequences: checkout cannot remove the generated ledger, and the gate and artifact upload consume the same file. A successful gate and artifact upload directly verify the ordering.
- Evidence: `.github/workflows/ci.yml`; CI run `53205207144`, ledger job `164762568403`; artifact `18428126215` (`test-run-ledger-53205207144-1`).
- Revisit when: the ledger moves to a dedicated producer job or the CI workspace lifecycle changes.


## DEC-REL-001 — Roadmap-derived release maturity and version metadata
- Status: accepted.
- Decision: derive release maturity from explicit roadmap milestone states and priority gates; generate package version/release metadata and the README status block deterministically. Begin at `0.1.0-0.dev.0`.
- Motivation: the former `1.0.0-rc.21` label overstated readiness and drifted from the actual roadmap.
- Alternatives: manually maintained labels; aggregate completion percentages; explicit priority gates plus maintainer-approved release gates.
- Rationale: milestone priority and completion state provide actionable evidence, while aggregate percentages can be distorted by low-priority research. RC/stable status remains a maintainer decision.
- Consequences: P0/P1 incomplete means experimental; P0/P1 complete permits alpha; P0/P1/P2 complete permits beta. RC requires explicit approval and a non-empty completed milestone scope; stable requires explicit approval and a non-empty completed stable milestone scope after RC. Patch/minor/major increments are explicit release actions, never task counters.
- Evidence: maintainer direction and `docs/ROADMAP-WORK-REGISTRY.json`.
- Revisit when: roadmap priority taxonomy or versioning convention changes.


## DEC-ARCH-002 — Adjudicate dependencies from multi-owner files per edge

**Status:** trial

For files that combine multiple responsibilities, dependency ownership is assigned per exact edge (`from`, `to`, `kind`) rather than treating every possible owner pair as active. Each override must select source and target layers declared by the module inventory and must pass the same dependency-order checks as ordinary edges. Shared-to-nonshared and lower-to-higher dependencies remain violations; multi-owner status is not a blanket exception.

**Evidence:** exact-head architecture audit run 53234941208 on `d0c04e124ef7f2dfc5e55b743f343e92aa72715a`; source review of the 81 ambiguous edges; exact `src/` tree hash match between inventory source head `d106b42edf569dcc7730456e7225cc456a924eb9` and main baseline `ea16f9c6043ff48ef4dac3dd659a987bce256f6e`.

**Consequences:** ownership overrides are explicit and mechanically checked; they do not authorize source moves, public export changes or semantic changes. When a later migration splits a mixed file, the corresponding override should be removed and the new single-owner edge re-audited.

## DEC-HANDOFF-001 — Repository-contained agent handoff capsules

- Status: trial.
- Decision: implement agent handoff as an internal CrossJS capability. Store versioned manifests, self-contained Git bundles, research/evidence artifacts and integration receipts in ordinary tracked Git history within the CrossJS repository. Provide repository-owned schema, creation, verification and recovery code with no required external repository, package, LFS, object store or CI artifact.
- Motivation: contributor/session/workspace loss must not destroy unintegrated commits or institutional knowledge, while the repository remains self-contained, portable and reconstructible from its own history.
- Alternatives: a separate private handoff repository; CI artifacts; local-only bundles; patch-only transfer; repository-contained capsules. The separate repository is withdrawn because it introduces an avoidable repository/admin/availability dependency. CI artifacts and local-only bundles are not durable canonical storage. Patch-only transfer does not preserve complete Git object ancestry.
- Rationale: ordinary tracked files travel with clones, forks and exports. A Git bundle preserves source commit objects; a manifest and hashes make evidence verifiable; recovery imports objects into a non-branch private ref without changing the working tree. Local creation is explicitly not considered durable until committed, pushed to the shared development branch and fetched/recovered from a clean clone.
- Consequences: the first draft uses Node.js built-ins and Git only. It does not create remote branches, push, merge or write to main. Bundle size/repository growth, publication races, provenance authentication, immutable-record enforcement and ten-contributor operation remain pilot obligations. Package-script and roadmap-registry wiring must be coordinated with existing file owners before those shared files are edited.
- Evidence: docs/AGENT-HANDOFF-CAPABILITY.md; .agent/handoffs/README.md; conformance/agent-handoff.schema.json; scripts/agent-handoff.cjs; test/scripts/agent-handoff.test.cjs. Focused CI run 53257451045 at 4097e60bdb47892778cf4483e23c05dbc8be2604 passed syntax checks, schema JSON loading and all seven tests on Node 22.24.0/Git 2.56.1.
- Revisit when: exact-head tests or clean-clone recovery expose defects; bundle/repository growth is unacceptable; multi-contributor publication races lose or overwrite records; fresh clone/fork/export recovery fails; or maintainers approve a revised storage/security model.


## DEC-ARCH-003 — Detailed unified platform architecture review recommendation
- Status: proposed; agent review complete, maintainer disposition pending. This is not an adoption decision.
- Reviewed proposal revision: commit `1ab0f5ce113e959bc6cf8088bdf273b745c7a98b`; Git blob `28f20e1bc0cb6c9ae9c831f7721f81a30fc6ced4`.
- Recommendation: approve the detailed proposal as a supplement to the already accepted DEC-ARCH-001 baseline, with conditions. Preserve `docs/CORE-ARCHITECTURE.md` and DEC-ARCH-001 as the normative baseline until the maintainer explicitly approves the exact proposal revision.
- Rationale: the proposal's six-layer model and layerless shared root are consistent with the accepted core. It adds a coherent peer-domain model for scientific computing, EARTH/geospatial and physics, and clarifies foundation, provider, interoperability and ecosystem boundaries. No material conflict with the current normative core was found.
- Important distinction: the six-layer architecture is already adopted by DEC-ARCH-001. This review is about the additional integrated cross-domain and contract-governance detail, not a second adoption of the same layer model.
- Bottom-up evidence: the exact-tree report-only architecture audit (run 53286486331, job 165021184250) reported 1,062 source files, 997 classified, zero unclassified files, zero upward dependency edges, 367 vendor-review files and 42 external package import edges. The module ownership inventory assigns owners to all 1,017 runtime modules and records eight reconciled top-down/bottom-up conflicts. These results support architectural feasibility but do not constitute production enforcement or final ownership/legal/conformance qualification.
- Current implementation limits: foundation contracts are a partial migration slice; compute and interoperability capabilities are implemented subsets; Earth/3D Tiles remains a draft/partial implementation with explicit conformance gaps; and the ecosystem compatibility contract remains a proposed first draft, not a production validator or compatibility claim.
- Conditions recommended for approval:
  1. Treat the proposal as a detailed supplement; do not silently replace or weaken existing normative invariants.
  2. Keep the unresolved topics in proposal section 15 provisional and separately owned: stable contract IDs/versioning, canonical dtype registry, storage/resource contracts, provider lifecycle, determinism/tolerance vocabulary, Arrow/GeoArrow mappings, rendering boundaries, Earth type reconciliation, composition metadata, ecosystem profile references and evidence provenance.
  3. Preserve the staged migration plan and require bottom-up evidence before source relocation or ownership changes.
  4. Do not infer implementation, conformance, performance, compatibility, public API or production dependency approval from architectural adoption.
  5. After an effective maintainer approval, perform a separately tracked reconciliation of machine-readable architecture, agent guidance, contract catalogues and domain/ecosystem roadmaps against the exact approved revision.
- Alternatives considered: immediate normative adoption; approval with conditions; deferral pending more evidence; rejection. The review recommends approval with conditions because the architecture-level boundaries are coherent while implementation and contract details remain intentionally incomplete.
- Evidence: `docs/CORE-ARCHITECTURE.md`; `conformance/core-architecture.json`; `docs/FOUNDATION-CONTRACTS.md`; `docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md`; `docs/GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md`; `docs/EARTH-PORT-ARCHITECTURE.md`; `docs/ECOSYSTEM-COMPATIBILITY-CONTRACT.md`; `conformance/module-architecture.json`; `conformance/module-ownership-inventory.json`; exact-tree architecture audit run 53286486331.
- Maintainer disposition: pending. No normative status or machine architecture authority was changed. Post-approval reconciliation is not authorized by this agent recommendation.
- Revisit when: the maintainer records approve, approve-with-conditions, defer or reject for the exact reviewed proposal revision; or new bottom-up evidence materially changes architectural feasibility.


## DEC-REL-002 — Separate stable package metadata from volatile roadmap status
- Status: trial; validate through the release-status generator and package-boundary CI before treating this as a settled convention.
- Decision: keep `package.json` release metadata limited to the maturity-derived version, status, and source references. Generate detailed work-item counts, blockers, and priority breakdown in `conformance/release-status.json`, which is not part of the npm package files allowlist.
- Motivation: ordinary work-item registration, claim, and completion transitions can change roadmap metrics without changing release maturity. Storing those metrics in `package.json` changes the npm tarball hash and repeatedly invalidates package-boundary and dependency-provenance evidence, serializing otherwise independent agent work.
- Alternatives: retain volatile metrics in `package.json` and refresh package evidence after every registry transition; remove detailed metrics; or separate stable package metadata from a generated non-packaged report.
- Rationale: preserve full machine-readable release evidence and the existing CI freshness gate without making package identity depend on routine registry bookkeeping.
- Evidence: repeated exact-head release-status failures after registry-only transitions; CI run 53289851040 produced package SHA-256 `32815460a85ca527c1af78889393d12c0c4a6042e2374ead3a75dd5e01685da0` at 60,389,483 bytes before later roadmap metadata changes invalidated it.
- Consequences: `package.json` changes only when version/status changes; `conformance/release-status.json` is regenerated whenever the registry/policy changes; `release:status:check` validates both outputs.
- Revisit when: package consumers require additional release metadata beyond version/status, or the release maturity policy/publication process changes.


## DEC-DOM-001 — Operationalize L3 as peer domain contracts with preserved legacy facades
- Status: trial; this operationalizes the existing migration plan and does not change the normative layer order or adopt the broader foundational-architecture proposal.
- Decision: establish a machine-readable L3 domain contract catalogue. Each domain family has one CrossJS-owned semantic contract; implementations/providers conform to it; interoperability and ecosystem adapters translate or expose behavior without owning semantics. Preserve existing public `./util/*` subpaths, CJS/ESM behavior and declarations as compatibility facades during source relocation. Same-layer dependencies must remain acyclic.
- Motivation: the migration plan already assigns arrays, tables, tensors, numerical, geometry, geospatial, spatial and visualization semantics to L3. Existing implementations remain under `src/util` and public exports resolve there. A staged contract-first migration preserves observable behavior while separating canonical semantics from legacy paths, providers and external ecosystems.
- Alternatives: leave semantics permanently embedded in the util namespace; create one monolithic engine; create separate packages/public paths before contracts are stable; or copy upstream implementations instead of reproducing observable contracts.
- Evidence: `docs/ARCHITECTURE-MIGRATION-PLAN.md`, `docs/ARCHITECTURE-MODULE-MAP.md`, current `package.json` public subpaths and existing `test/util` suites. No `src/domain/**` implementation root exists yet; MID-001 remains open for storage lifetime/location/execution-target reconciliation.
- Consequences: domain contracts are catalogued in `conformance/domain-semantics.json`; legacy public paths remain stable until per-family conformance passes; domain families can be split into disjoint work items after the shared DAG is established; providers/formats/ecosystem adapters do not own semantics.
- Revisit when: maintainer review changes core layer invariants/public guarantees, exact-head ownership evidence changes, MID-001 changes the domain boundary, or a new cross-domain dependency/public export is proposed.
