# CrossJS: Project History, Architectural Decisions and AI-First Engineering Research

**Research status:** first comprehensive draft; evidence snapshot captured 2027-01-01.  
**Repository:** [jslegers/crossjs](https://github.com/jslegers/crossjs)  
**Principle:** preserve historical truth, current truth and unresolved interpretation as separate things.

## Abstract

This paper reconstructs the evolution of CrossJS from its repository history, pull-request records, selected review discussions and existing machine-readable audits. It treats CrossJS as both a software library and a research environment for AI-first engineering. The captured baseline contains **4,328 main-branch commits plus 353 development-branch commits (4,681 total)**, **197 pull requests** (185 merged, 1 open at capture), and 88 comments/review records across selected high-value PR discussions. Complete commit messages and PR descriptions are preserved in machine-readable archives so a future repository reset does not erase their contents.

## 1. Scope and evidence

The research combines Git commit metadata and full messages, PR metadata and descriptions, selected PR discussion timelines, current architecture/decision/audit/roadmap records, and source-backed implementation, test, conformance and CI evidence.

The snapshot spans 2026-12-29T00:55:47Z to 2027-01-01T18:36:19Z. The development delta is captured through d700c3f233664a128ec2f071ebd5c54f1aa9367d (2027-01-01T18:36:19Z). Git author metadata is not proof of human versus AI authorship. Attribution is made only where a direct instruction or explicit record supports it.

### Evidence archive

- Complete main baseline commit messages: conformance/history/commit-history-main-001.json, commit-history-main-002.json and commit-history-main-003.json (4328 records).
- Shared development branch delta: conformance/history/commit-history-dev-after-main-2027-01-01.json (353 additional records after the main baseline).
- Current repository refs: conformance/history/repository-refs-2027-01-01.json (2 branches, 0 tags, 0 releases at capture).
- Complete PR descriptions and metadata: conformance/history/pull-request-history.json (197 records).
- Selected discussions: conformance/history/key-pull-request-discussions.json (88 records across 5 PRs).
- Repository-wide discussion comments: conformance/history/repository-discussion-comments-2027-01-01.json (103 issue comments, 1 inline review comments, 1 submitted reviews and 1 review threads).
- Curated synthesis: conformance/project-history.json, conformance/project-decisions.json and conformance/ai-development-research.json.
- Baseline snapshots of the existing decision log and audit catalog: conformance/history/decision-log-snapshot-2027-01-01.json and conformance/history/audit-catalog-snapshot-2027-01-01.json.

This is a point-in-time snapshot, not a complete historical archive of deleted or abandoned refs, submitted PR reviews or review-thread resolution state.

## 2. Commit-message analysis

The captured main baseline has 4328 unique commit records; a further 353 development-branch commits are separately archived. Subject prefixes (main baseline): other=416, docs=991, chore=59, fix=547, test=667, perf=17, build=402, feat=610, types=160, ci=90, refactor=127, roadmap=5, audit=4, merge=7, revert=1, conformance=1, rebase=14, bench=8, vendor=71, compat=2, api=1, meta=2, web=106, deps=4, webgpu=6, undici=1, examples=1, report=8. Keyword incidence (non-exclusive): docs=1058, test=831, fix=680, feat=788, build=450, audit=125, architecture=53, roadmap=71, strategy=27, contract=141, traceability=63, quality=44, research=13, vendor=246, compatibility=348, node=821, web=429, data=212, numpy=23, pandas=21, arrow=77, geospatial=16, benchmark=7, typescript=83, ecmascript=41, buffer=72, series=56, tensor=93, runtime=274, coverage=135. These are descriptive counts, not measures of engineering value or authorship. Recorded Git identities: John Slegers=4327, github-actions[bot]=1. The repeated Git author identity does not establish who actually authored each change.

The existing decision log contains 26 records (proposed=15, trial=10, accepted=1), while the audit catalog contains 10 registered audits. The historical synthesis registry is additive and does not silently replace those existing records.

## 3. Historical evolution

### PHASE-01 — Initial repository and compatibility foundations

- initial repository bootstrap
- package and module structure
- language/runtime compatibility
- build and test foundations
- Undici/Fetch behavioral coverage and restoration of Node runtime coverage baselines
- Node 18/20/22/24 and browser-matrix CI stabilization

**Evidence:** commit-history-main-003.json, pull-request-history.json.  
**Status:** needs-commit-level thematic review.

### PHASE-02 — ECMAScript and Web-platform standards inventories

- specification-to-implementation inventories
- Test262 and WPT
- native-first fallbacks
- explicit partial-support claims

**Evidence:** PR #128, PR #129.  
**Status:** PR-level evidence captured; detailed commit mapping pending.

### PHASE-03 — Node.js compatibility and runtime facades

- Node built-in API coverage
- CJS/ESM parity
- browser/worker facades
- native passthrough and explicit unavailable operations

**Evidence:** pull-request-history.json.  
**Status:** PR-level evidence captured; detailed commit mapping pending.

### PHASE-04 — Vendor staging, provenance and internalization

- vendor staging workspace
- dependency boundary enforcement
- source provenance and licenses
- removal of excluded integrations

**Evidence:** pull-request-history.json.  
**Status:** PR-level evidence captured; detailed commit mapping pending.

### PHASE-05 — Cross-runtime data, numerical and spatial foundations

- shared storage and arrays
- tables and spatial primitives
- geospatial foundations
- avoid parallel competing data stacks

**Evidence:** PR #131, PR #137, PR #141.  
**Status:** PR-level evidence captured; detailed commit mapping pending.

### PHASE-06 — Public API auditing and evidence traceability

- public export inventory
- API-to-test mapping
- audit integrity
- explicit does-not-prove limits
- generated reports

**Evidence:** PR #143, PR #140, PR #144, PR #148, PR #153, PR #193.  
**Status:** PR-level evidence captured.

### PHASE-07 — Four-layer interoperability architecture

- data/memory
- numerical compute
- ML interoperability
- domain adapters
- canonical representations
- Arrow and tensor interchange
- vendor-neutral architecture

**Evidence:** PR #145, PR #147, PR #149, PR #150, PR #154, PR #155, PR #172, PR #175, PR #196.  
**Status:** historical evolution captured at PR level.

### PHASE-08 — DataFrame, Series and semantic contract refinement

- indexed Series
- table/index semantics
- dtype and missing-value behavior
- runtime/declaration consistency

**Evidence:** PR #194, PR #195, PR #196.  
**Status:** current work and prior decisions need reconciliation.

### PHASE-09 — AI-first development research and autonomous coordination

- GitHub-first agent workflow
- machine-readable roadmap registry
- leases and file-scope ownership
- human review after working drafts
- measurable autonomous development

**Evidence:** PR #196, key-pull-request-discussions.json.  
**Status:** research program exists; baseline metrics not yet complete.

### PHASE-10 — Transition to six-layer implementation architecture

- environment providers
- compatibility
- shared root
- foundation
- domain engines
- interoperability
- ecosystem compatibility
- report-only architecture auditing

**Evidence:** PR #197, conformance/architecture-migration-plan.json.  
**Status:** active draft; no production migration claim.

## 4. Architectural design choices

### HIST-DEC-001 — Observable compatibility with implementation independence

**Status:** adopted. **Attribution:** maintainer-explicit.

**Decision.** Reproduce selected upstream public interfaces and observable behavior while independently designing internal implementations; do not copy private implementation details unless the compatibility contract requires it.

**Motivation.** Preserve migration familiarity and relied-upon semantics while allowing CrossJS to optimize performance, portability, interoperability and maintainability.

**Alternatives.** Copy upstream internal architectures; Expose only CrossJS-native APIs; Provide compatibility surfaces over independent internals

**Evidence.** pull-request: PR #196 — Merged strategy establishes behavioral/API/semantic compatibility as the public promise and implementation independence as a positive design requirement.

**Consequences.** Separate observable compatibility requirements from internal implementation notes. Keep upstream compatibility, CrossJS-native APIs and extensions distinguishable. Use differential and workflow-level evidence rather than relying on symbol presence.

**Related decisions:** DEC-STRAT-001.

### HIST-DEC-002 — Implementation-led incremental design

**Status:** adopted. **Attribution:** maintainer-explicit.

**Decision.** Prefer building a meaningful working draft early and refining it through implementation, tests, observed behavior and review rather than over-engineering a pre-draft specification when consequences remain unclear.

**Motivation.** Real implementation evidence often exposes design trade-offs that cannot be resolved reliably through extensive up-front specification alone.

**Alternatives.** Exhaustive pre-design before implementation; Unstructured code-first development; Bounded draft-first implementation with explicit contracts and evidence

**Evidence.** pull-request-comment: PR #196 comment 2027-01-01T04:25:39Z — Maintainer explicitly requested this as a first principle of human–AI collaboration. commit: d80b6e8a54811ec8c2b2fa4256ebfe35797f63da — docs: adopt draft-first decision protocol (2027-01-01T04:35:37Z).

**Consequences.** Draft decisions remain provisional until qualified. Record motivation, alternatives, evidence, status and revisit conditions in machine-readable and human-readable form. Human review generally follows a working first draft and evidence, not every intermediate action.

**Related decisions:** DEC-STRAT-002.

### HIST-DEC-003 — Dual human-readable and machine-readable decision records

**Status:** adopted. **Attribution:** maintainer-explicit.

**Decision.** Every consequential design decision and its motivation must be recorded in both machine-readable JSON/YAML and human-readable Markdown, with stable IDs and consistency checks.

**Motivation.** Enable human review, AI-agent retrieval, automation, collaboration and later reconsideration without depending on chat or commit history.

**Alternatives.** Markdown-only records; JSON-only records; Linked dual representation; One machine source with generated Markdown

**Evidence.** pull-request-comment: PR #196 comment 2027-01-01T04:25:39Z — Maintainer explicitly requested paired records. pull-request: PR #196 — The current strategy includes synchronized decision log artifacts. commit: ba382b11cc53b94dd4063a842f30ed775fd8aad8 — docs: adopt draft-first decision protocol (2027-01-01T04:35:35Z).

**Consequences.** Avoid independent manual duplication where generation can safely provide Markdown. Validate stable IDs and source/evidence references. Preserve history and status transitions.

**Related decisions:** DEC-STRAT-003.

### HIST-DEC-004 — Ecosystem-driven compatibility target selection

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Select compatibility targets through evidence-backed assessment of historical, current and prospective ecosystem relevance, rather than choosing targets solely from current implementation coverage or popularity anecdotes.

**Motivation.** Align CrossJS with real user workflows and durable interoperability demand across languages, platforms and domains.

**Alternatives.** Current-code-led selection; Popularity-only ranking; Multidimensional evidence-backed assessment

**Evidence.** pull-request: PR #196 — Establishes repeatable ecosystem research, evidence quality and candidate scoring. commit: 0b18d2ee54ede940ae15a316edfff258f908d9ac — docs: define ecosystem-driven compatibility strategy (2027-01-01T04:15:38Z).

**Consequences.** Preserve provenance, dates, confidence and non-comparable metrics. Separate target categories and workflow profiles. Do not publish unverified rankings or blend incompatible evidence.

**Related decisions:** DEC-STRAT-004.

### HIST-DEC-005 — Top-down and bottom-up contract convergence

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Reconcile consumer-facing requirements with source-backed lower-layer guarantees before making intermediate representations and shared contracts normative.

**Motivation.** Avoid abstractions that are theoretically attractive but infeasible, and low-level designs that discard user-visible semantics.

**Alternatives.** Top-down design only; Bottom-up implementation inventory only; Parallel passes with explicit convergence

**Evidence.** pull-request: PR #196 — Strategy defines top-down and bottom-up intermediate-representation convergence. roadmap: MID-001 — Contract reconciliation work depends on data, dataframe, ML and GIS audits. commit: 0b141b00ba4f2c4321a3595035fbe5cfabf2203d — docs(architecture): add layered contract design procedure (2026-12-31T22:12:24Z). commit: bd5762a94fa6084917248c880ce1e01d4b485ccf — docs: connect contract procedure to compatibility strategy (2027-01-01T04:15:48Z).

**Consequences.** Record both consumer and implementation evidence. Keep unresolved seams provisional. Require one semantic owner per shared contract.

**Related decisions:** DEC-STRAT-005.

### HIST-DEC-006 — Separate compatibility, native and extension API surfaces

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Distinguish upstream-compatible APIs, CrossJS-native APIs and CrossJS extensions rather than blending them into an ambiguous surface.

**Motivation.** Allow CrossJS improvements without silently changing upstream observable semantics or overstating compatibility.

**Alternatives.** Blended API surface; Compatibility-only API surface; Distinct but interoperable surfaces

**Evidence.** pull-request: PR #196 — Defines explicit compatibility surfaces and status vocabulary.

**Consequences.** Document surface ownership and compatibility target/version. Expose non-equivalent optimizations explicitly. Keep compatibility claims feature-scoped.

**Related decisions:** DEC-STRAT-006.

### HIST-DEC-007 — Multidimensional compatibility claims

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Report API, behavior, semantics, workflows, platforms and interoperability separately for each target/version; report performance separately.

**Motivation.** Symbol coverage alone does not establish migration success or drop-in compatibility.

**Alternatives.** Single API coverage percentage; Unweighted checklist; Target-specific multidimensional scorecards

**Evidence.** pull-request: PR #196 — Defines target-specific compatibility profiles and criteria for any 90% drop-in claim. pull-request: PR #193 — Audit catalog documents the scope and non-proofs of each audit.

**Consequences.** Require representative workflows for broad compatibility claims. Benchmark performance separately with reproducible workloads. State what every audit does not prove.

**Related decisions:** DEC-STRAT-007.

### HIST-DEC-008 — Four-layer shared data and compute architecture

**Status:** superseded. **Attribution:** repository-evidence.

**Decision.** Organize shared capabilities into data/memory, numerical compute, ML interoperability and domain adapters, with vendor-neutral representations and explicit zero-copy conditions.

**Motivation.** Unify data science, machine learning, geospatial, visualization and graphics without binding canonical semantics to one vendor framework.

**Alternatives.** Separate domain-specific storage and compute stacks; Vendor-framework-centered architecture; Shared four-layer foundation

**Evidence.** pull-request: PR #137 — Introduces cross-cutting data and compute foundation. pull-request: PR #145 — Broadens GIS alignment into a vendor-neutral four-layer architecture. pull-request: PR #147 — Aligns README to the four-layer architecture. commit: 775ffc03f4b1a3456b2103aef6def837e4cda130 — docs: align README with four-layer architecture (2026-12-31T05:36:23Z). commit: 0a02b7cf88dd4a41e68feafc0d97db5af10a7261 — docs: clarify four-layer implementation placement (2026-12-31T05:36:27Z).

**Consequences.** Shared storage, dtype, ownership and execution contracts. Zero-copy only where operation-level constraints permit. Preserve domain/vendor semantics at adapter boundaries.

**Related decisions:** DEC-ARCH-001.

**Successor:** DEC-ARCH-001.

### HIST-DEC-009 — Zero-copy is an explicit per-operation guarantee

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Promise zero-copy only when dtype/layout, memory domain, mutability, ownership and lifetime actually permit sharing; make copies, transfers and readbacks explicit.

**Motivation.** Prevent vague zero-copy claims from hiding allocations, semantic conversions or lifetime hazards.

**Alternatives.** Treat zero-copy as a global feature claim; Allow implicit fallback copies; Specify sharing/copy behavior per operation

**Evidence.** pull-request: PR #137 — Defines explicit memory-domain and transfer behavior. pull-request: PR #145 — States zero-copy as a per-operation guarantee. pull-request-comment: PR #155 — Records detailed worker-boundary, offset, ownership and view conformance. commit: 762c753922807fbf6adb35641882177503b150c9 — test(util): assert zero-copy worker transfer detaches sender (2026-12-31T11:07:57Z). commit: 364083856c986d68accd1aba5c683e0b6aefba14 — test(data): verify NDArray typed-array dtype and zero-copy inference (2026-12-31T06:16:28Z).

**Consequences.** Test backing-buffer identity, aliasing, detachment and offsets. Represent copy/borrow/transfer semantics in descriptors and declarations. Do not silently fallback between memory domains.

### HIST-DEC-010 — Standards-derived ECMAScript and Web-platform inventories

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Maintain specification-to-implementation inventories tied to normative standards and external conformance suites such as Test262 and WPT.

**Motivation.** Replace broad or informal completeness claims with granular, standards-traceable coverage and explicit limitations.

**Alternatives.** Manual feature lists; Vendor implementation metadata alone; Standards-derived registries with generated documentation and test mapping

**Evidence.** pull-request: PR #128 — Introduces ECMAScript completeness inventory and Test262 mapping. pull-request: PR #129 — Establishes Web-platform inventory and WPT harness improvements. commit: 803a681b0d1e0662ccfe2ce2d5d026e02e310a2b — build: add generated ECMAScript compatibility inventory (2026-12-31T01:07:43Z). commit: c7949e4e0daebf1407525edcf813789bcb3d0a0a — docs(conformance): add Web Platform API inventory (2026-12-31T01:48:44Z).

**Consequences.** Machine-readable registry is canonical. Generated documentation and stale-output checks. Distinguish planned, partial, implemented and verified behavior.

### HIST-DEC-011 — Native-first runtime facades and explicit unsupported operations

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Prefer native passthrough where the host provides the target API, with explicit portable facades and explicit unsupported operations where host behavior cannot be reproduced.

**Motivation.** Avoid unnecessary reimplementation and avoid pretending browser/worker environments provide Node-only facilities.

**Alternatives.** Always reimplement runtime APIs; Unconditional native passthrough; Native-first with capability-aware facades

**Evidence.** pull-request: PR #129 — Native-first behavior remains default and fallbacks are opt-in. pull-request: PR #189 — Adds explicit unavailable operations to browser HTTP/TLS facades. commit: e11270cdcb608d53c7ad3e99afed600bb10c1834 — feat(node): add native-first crypto compatibility adapter (2026-12-30T16:10:42Z). commit: 765e42f5b377007c14edb50dba55d4311288f572 — docs: explain native-first lazy loading entry points (2026-12-30T14:16:16Z).

**Consequences.** Document runtime/platform conditions. Test CJS/ESM and browser/worker parity. Represent unsupported operations explicitly.

### HIST-DEC-012 — Audit integrity and explicit limits of evidence

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Treat audits as scoped evidence with explicit does-not-prove boundaries, and audit the audit catalog itself for wiring and evidence integrity.

**Motivation.** Prevent automated checks from being mistaken for stronger guarantees than they establish.

**Alternatives.** Unqualified green CI as a general correctness claim; Ad hoc audit descriptions; Machine-readable audit catalog plus meta-audit

**Evidence.** pull-request: PR #193 — Adds audit catalog, integrity script and tests. pull-request: PR #143 — Introduces public API traceability. commit: 6acf8130b6f5aa825dcc075e320a24718dcdbec3 — test(quality): wire audit integrity into npm scripts (2026-12-31T17:20:06Z). commit: 9e510a3da2387fd3011d87139290a815d140e162 — feat(audit): add public API export traceability audit (2026-12-31T05:11:41Z).

**Consequences.** Every audit declares scope and limitations. Validate command, script, test, docs and CI references. Keep API parity, behavioral parity and assertion coverage distinct.

### HIST-DEC-013 — Single shared development branch and integration PR

**Status:** adopted. **Attribution:** maintainer-explicit.

**Decision.** For the active development cycle, all agent work must be coordinated on one development branch and one open integration PR; agents must claim non-overlapping file scopes and serialize shared registry writes.

**Motivation.** Reduce merge conflicts, duplicate integration lanes and fragmented review/validation state.

**Alternatives.** Independent branches and PRs per agent; One shared branch/PR with explicit ownership and concurrency controls

**Evidence.** pull-request: PR #193 — Establishes one development lane. pull-request: PR #196 — Continues independent non-overlapping work items on the shared branch. pull-request: PR #197 — Architecture migration remains on the existing branch and PR. commit: 47388f01e1bb8d3169bfa79cfc63643f228aa9a0 — docs: associate strategy milestone with shared development PR (2027-01-01T04:16:43Z).

**Consequences.** Use roadmap leases and exact blob SHA optimistic concurrency. Avoid overlapping file scopes. Batch commits while CI matrix is running to avoid cancellation churn.

### HIST-DEC-014 — Machine-readable roadmap and leased work coordination

**Status:** adopted. **Attribution:** repository-evidence.

**Decision.** Use a repository-native machine-readable work registry with stable work IDs, dependencies, explicit file scopes, statuses, leases and completion evidence to coordinate autonomous agents.

**Motivation.** Allow agents to discover and claim work without relying on ephemeral chat context, while reducing collisions and abandoned ownership.

**Alternatives.** Chat-only task assignment; Issue-only tracking; Machine-readable repository work registry with optimistic concurrency

**Evidence.** pull-request: PR #196 — Connects strategy to contract design and roadmap coordination. repository-file: docs/ROADMAP-WORK-REGISTRY.json — Defines claim protocol, lease expiry and stale-blob conflict handling. commit: 3beb4d8b7fda995150ae9785d976b61ac30914c1 — docs: clarify roadmap claim lease metadata (2026-12-31T21:27:58Z).

**Consequences.** Agents inspect current head and registry before writing. Claims must be renewed and released or completed. No force updates or unverified success claims.

### HIST-DEC-015 — Normative six-layer logical architecture; incremental physical migration

**Status:** adopted. **Attribution:** maintainer-explicit.

**Decision.** Adopt the six-layer env → compat → foundation → domain → interoperability → ecosystems logical architecture plus a layerless shared root. The physical source-tree migration remains incremental and evidence-gated.

**Motivation.** Provide coherent responsibility and dependency boundaries for all roadmap work while avoiding premature source relocation or public API changes.

**Alternatives.** Retain legacy four-directory layout; Physically reorganize without semantic ownership changes; Incremental evidence-led migration with report-only boundary auditing and facade preservation

**Evidence.** pull-request: PR #197 — Draft migration plan and report-only auditor; no production migration or API change claimed. repository-file: conformance/architecture-migration-plan.json — Fourteen milestones with dependencies and exit criteria. accepted-decision: docs/DECISION-LOG.json#DEC-ARCH-001 — The current decision log explicitly marks the six-layer logical architecture and AI-first research mission accepted. commit: d2375f9d5208dfef1519674629c8774ac1793f85 — docs(decisions): adopt layered core architecture (2027-01-01T16:16:44Z). commit: c83df0d4146e9c38257bfd5f430b4020fbfd858d — docs(architecture): establish layered core and AI-first research (2027-01-01T16:15:51Z).

**Consequences.** Do not claim migration complete while modules remain unclassified. Preserve public exports and declarations through facades. Architecture enforcement should ratchet only after classification and evidence improve. Distinguish adoption of the logical architecture from completion of physical source migration.

**Related decisions:** DEC-ARCH-001.

### HIST-DEC-016 — Research AI-first development as a measurable engineering discipline

**Status:** adopted. **Attribution:** maintainer-explicit.

**Decision.** Treat CrossJS as both a software library and a research environment for highly automated ChatGPT-first development through GitHub, measuring quality-adjusted throughput, human involvement, collision rate, rework and evidence quality.

**Motivation.** Discover reproducible ways to build complex software with minimal routine human intervention without sacrificing correctness, security or maintainability.

**Alternatives.** Treat agent usage as an informal productivity aid; Optimize only for code output or elapsed time; Run controlled workflow experiments with quality as a hard constraint

**Evidence.** repository-file: docs/AI-FIRST-DEVELOPMENT-RESEARCH.md — Defines mission, research questions, experimental method and candidate metrics. pull-request: PR #196 — Connects agent protocol, research methodology and evidence-based compatibility strategy. commit: d853a51cd53c124aa666e78027e95d9d7607febe — docs: adopt AI-first development protocol (2026-12-31T20:17:31Z). commit: 8697a26740333dfeb466b4748648f649e0129ac1 — docs: document AI-first task and verification workflow (2026-12-31T20:17:16Z).

**Consequences.** Record baselines and limitations before claiming process improvements. Keep humans in control of consequential public promises, merge/release and external side effects. Prefer durable repository artifacts over chat-only context.

**Related decisions:** DEC-ARCH-001.

## 5. Existing decision-log baseline

The original decision log is preserved as an exact baseline snapshot. The following records remain separately authoritative in docs/DECISION-LOG.json pending a deliberate consolidation; they are not silently replaced by the historical synthesis above.

| ID | Title | Status |
| DEC-STRAT-001 | Observable compatibility, implementation independence | proposed |
| DEC-STRAT-002 | Implementation-led incremental design | proposed |
| DEC-STRAT-003 | Dual human/machine decision records | proposed |
| DEC-STRAT-004 | Ecosystem-driven target selection | proposed |
| DEC-STRAT-005 | Top-down and bottom-up convergence | proposed |
| DEC-STRAT-006 | Separate compatibility, native and extension surfaces | proposed |
| DEC-STRAT-007 | Target-specific multidimensional compatibility | proposed |
| DEC-STRAT-008 | Maintainer approval for 1.0.0 promises | proposed |
| DEC-STRAT-009 | Separate ecosystem adoption metrics and preserve provenance | proposed |
| DEC-PRIM-001 | Additive language-neutral primitive draft | trial |
| DEC-PRIM-002 | Namespace algebraic values to preserve existing utility names | trial |
| DEC-PRIM-003 | Defer generic conversion and capability runtime abstractions | trial |
| DEC-DATA-001 | DEC-DATA-001 | trial |
| DEC-DATA-002 | DEC-DATA-002 | proposed |
| DEC-DATA-003 | DEC-DATA-003 | proposed |
| DEC-DATA-004 | Keep generated strides safe for empty shapes | trial |
| DEC-DATA-005 | Keep low-level NDArray view offsets storage-relative provisionally | proposed |
| DEC-DATA-006 | DEC-DATA-006 | trial |
| DEC-DATA-007 | DEC-DATA-007 | trial |
| DEC-DATA-008 | DEC-DATA-008 | proposed |
| DEC-DATA-009 | DEC-DATA-009 | trial |
| DEC-DATA-010 | DEC-DATA-010 | proposed |
| DEC-DATA-011 | DEC-DATA-011 | trial |
| DEC-DATA-012 | DEC-DATA-012 | trial |
| DEC-WEB-001 | Serialize file-backed Storage writes and expose flush | proposed |
| DEC-ARCH-001 | Normative layered core architecture and AI-first research mission | accepted |

## 6. Audit catalog and evidence boundaries

The audit catalog makes each audit scope and non-proofs explicit. These are audit definitions, not claims that every check passed at the current head.

| Audit ID | Name | Command | Does not prove |
| public-api-surface | Public package API and export-target audit | audit:api | Behavioral correctness of every export; Assertion-level coverage of every symbol; Complete Node or browser standard conformance |
| runtime-export-symbol-parity | Runtime export-symbol parity | audit:exports | Behavioral equivalence; Synchronous require compatibility for Promise-returning CJS bridges; Real browser execution of browser-conditioned targets; DOM, worker, graphics or security-context compatibility; Whether the currently reported CJS/ESM export-name differences are intentional; they require explicit review. |
| declaration-runtime-parity | Declaration/runtime export parity | audit:declarations | TypeScript signature or overload correctness; Generic/type-level compatibility; Parity for every package subpath or runtime |
| api-test-file-traceability | API-area-to-test-file traceability | test:traceability | That mapped tests assert every mapped API; That a test passes on every supported runtime; That the test mapping is complete or semantically precise |
| generated-artifact-and-doc-drift | Generated source and documentation drift | test:generated | Correctness of manually maintained prose; Behavioral correctness of generated runtime code; Completeness of upstream API compatibility |
| node-runtime-matrix | Node runtime and coverage matrix | test:node | Behavior on every Node patch release; Native addon behavior on every OS/architecture; Full parity for all Node APIs |
| browser-and-web-platform | Browser and Web-platform validation | test:web:browser:matrix | Complete WPT conformance; Every browser version or device; All browser tests are blocking: selected smoke/WPT/performance steps are explicitly continue-on-error |
| external-runtime-conformance | Optional external-runtime interoperability | test:external-runtime | Full ecosystem API parity; Arrow IPC/Flight/C Data Interface or nested-type support; PyTorch/NumPy runtime bridges or GPU tensor interoperability |
| audit-integrity-meta-audit | Audit catalog integrity | audit:integrity | That an audit's algorithm is correct; That evidence is sufficient for every claim; That an existing test is meaningful beyond its reviewed assertions |
| typescript-public-contracts | TypeScript public API contract coverage | test:types | Behavioral correctness of runtime implementations; Complete Node.js behavioral parity or full Web-platform type parity beyond the inventoried declaration surfaces; Complete upstream ECMAScript, Fetch, Streams, URL or utility ecosystem API parity; Correctness of declarations that are not exercised by explicit positive or negative contract assertions |

## 7. Selected pull-request milestones

| PR | Title | State | Head branch | Changed files |
| [#1](https://github.com/jslegers/crossjs/pull/1) | Restore vendored Undici coverage and add behavioural tests | merged | fix/node22-coverage-vendor-exclusion |  |
| [#2](https://github.com/jslegers/crossjs/pull/2) | Expose Node 22 coverage detail for Undici remediation | closed | test/undici-node22-coverage |  |
| [#3](https://github.com/jslegers/crossjs/pull/3) | Exercise vendored Undici with its upstream Node 22 suite | merged | test/undici-node22-coverage-verified |  |
| [#4](https://github.com/jslegers/crossjs/pull/4) | test: deepen vendored Undici parser and cache coverage | merged | test/undici-deep-protocol-coverage |  |
| [#9](https://github.com/jslegers/crossjs/pull/9) | ci: restore Node and browser matrices with performance reports | merged | ci/node-browser-matrix-performance-report |  |
| [#10](https://github.com/jslegers/crossjs/pull/10) | ci: report quality for every Node and browser environment | merged | ci/per-environment-quality-reporting |  |
| [#11](https://github.com/jslegers/crossjs/pull/11) | test: restore Node coverage baseline and expand retry coverage | merged | test/restore-production-coverage-scope |  |
| [#12](https://github.com/jslegers/crossjs/pull/12) | fix: restore Node 18/20 CI and expand Undici coverage | merged | fix/node18-20-ci-and-undici-coverage |  |
| [#13](https://github.com/jslegers/crossjs/pull/13) | test: fix WebSocket parser coverage on Node 22/24 | merged | fix/websocket-byteparser-coverage |  |
| [#14](https://github.com/jslegers/crossjs/pull/14) | test: expand Node filesystem adapter coverage | merged | test/node-fs-adapter-coverage |  |
| [#17](https://github.com/jslegers/crossjs/pull/17) | test: expand Node runtime code coverage | merged | test/node-coverage-expansion |  |
| [#18](https://github.com/jslegers/crossjs/pull/18) | Feat/es foundations node readline | merged | feat/es-foundations-node-readline |  |
| [#19](https://github.com/jslegers/crossjs/pull/19) | feat: add Iterator Helpers and readline compatibility | merged | feat/es-foundations-node-readline |  |
| [#20](https://github.com/jslegers/crossjs/pull/20) | test: extend Node and Web platform coverage | merged | test/coverage-report-and-node-gaps |  |
| [#22](https://github.com/jslegers/crossjs/pull/22) | docs: document consolidated source architecture | merged | refactor/canonical-src-layout |  |
| [#23](https://github.com/jslegers/crossjs/pull/23) | feat(runtime): add central lazy feature resolution | merged | feat/runtime-lazy-feature-resolution |  |
| [#24](https://github.com/jslegers/crossjs/pull/24) | fix: restore Node test matrix with ESM-native feature resolver | merged | fix/node-matrix-esm-resolver-and-dead-files |  |
| [#25](https://github.com/jslegers/crossjs/pull/25) | refactor(web): replace vendored runtimes with first-party adapters | merged | refactor/web-first-party-no-vendor |  |
| [#26](https://github.com/jslegers/crossjs/pull/26) | refactor(node): integrate vendor implementations into components | merged | refactor/integrate-node-vendor-components |  |
| [#27](https://github.com/jslegers/crossjs/pull/27) | refactor(util): centralize cross-domain utilities | merged | refactor/shared-util-component |  |
| [#32](https://github.com/jslegers/crossjs/pull/32) | feat(es): expand modular ECMAScript shims and fix Cloudflare smoke test | merged | feat/es-shim-completion-cloudflare-smoke |  |
| [#39](https://github.com/jslegers/crossjs/pull/39) | Fix stalled Node test runs and add structural traits | merged | feat/node-test-watchdog-and-util-traits |  |
| [#40](https://github.com/jslegers/crossjs/pull/40) | Rebuild IO test suite and re-enable Node coverage | merged | test/rebuild-io-suite |  |
| [#43](https://github.com/jslegers/crossjs/pull/43) | Fix Node coverage scope for vendored sources | merged | fix/node-coverage-vendor-scope |  |
| [#48](https://github.com/jslegers/crossjs/pull/48) | feat: add ML vector and regression metrics | merged | feat/ml-dojo-utility-expansion |  |
| [#49](https://github.com/jslegers/crossjs/pull/49) | refactor: consolidate utility module architecture | merged | refactor/util-architecture-consolidation |  |
| [#50](https://github.com/jslegers/crossjs/pull/50) | refactor: reorganize ML transformer utilities | merged | refactor/ml-transformers-layout |  |
| [#52](https://github.com/jslegers/crossjs/pull/52) | Merge pull request #50 from jslegers/refactor/ml-transformers-layout | merged | main |  |
| [#53](https://github.com/jslegers/crossjs/pull/53) | feat: improve feature detection and quality reporting | merged | quality/feature-detection-conformance |  |
| [#54](https://github.com/jslegers/crossjs/pull/54) | refactor: internalize Canvas JavaScript and native layers | merged | refactor/canvas-internalization |  |
| [#56](https://github.com/jslegers/crossjs/pull/56) | Merge pull request #55 from jslegers/main | merged | refactor/canvas-internalization |  |
| [#60](https://github.com/jslegers/crossjs/pull/60) | Feat/vendor runtime peers | merged | feat/vendor-runtime-peers |  |
| [#61](https://github.com/jslegers/crossjs/pull/61) | Feat/vendor runtime dependencies | merged | feat/vendor-runtime-dependencies |  |
| [#62](https://github.com/jslegers/crossjs/pull/62) | Merge pull request #61 from jslegers/feat/vendor-runtime-dependencies | merged | main |  |
| [#63](https://github.com/jslegers/crossjs/pull/63) | Refs/heads/feat/vendor runtime dependencies | merged | feat/vendor-runtime-dependencies |  |
| [#64](https://github.com/jslegers/crossjs/pull/64) | refactor: consolidate vendored runtimes and Dawn binary loading | merged | refactor/consolidate-vendor-binaries |  |
| [#65](https://github.com/jslegers/crossjs/pull/65) | Feat/vendor runtime dependencies | closed | feat/vendor-runtime-dependencies |  |
| [#67](https://github.com/jslegers/crossjs/pull/67) | Refactor/internalize vendor components | closed | refactor/internalize-vendor-components |  |
| [#68](https://github.com/jslegers/crossjs/pull/68) | feat(web): bundle WebRTC data channels and internalize IndexedDB | merged | feat/webrtc-indexeddb-web |  |
| [#71](https://github.com/jslegers/crossjs/pull/71) | vendor: add ConvergentMachines libraries | merged | vendor/convergent-machines-libraries |  |
| [#74](https://github.com/jslegers/crossjs/pull/74) | perf: audit native-first loading and measure cold imports | merged | perf/native-first-lazy-core |  |
| [#77](https://github.com/jslegers/crossjs/pull/77) | feat(node): add native-first crypto compatibility adapter | merged | feat/node-crypto-compat |  |
| [#78](https://github.com/jslegers/crossjs/pull/78) | feat(crypto): harmonize Web Crypto providers across web and Node | merged | feat/crypto-provider-harmonization |  |
| [#80](https://github.com/jslegers/crossjs/pull/80) | refactor(es): modularize ECMAScript provenance and conformance mapping | merged | feat/ecmascript-modular-refactor |  |
| [#81](https://github.com/jslegers/crossjs/pull/81) | Make ECMAScript Array shims standalone and tree-shakeable | merged | feat/es-standalone-array-polyfills |  |
| [#83](https://github.com/jslegers/crossjs/pull/83) | Feat/node crypto compat | merged | feat/node-crypto-compat |  |
| [#84](https://github.com/jslegers/crossjs/pull/84) | Feat/node fs stream compat | merged | feat/node-fs-stream-compat |  |
| [#85](https://github.com/jslegers/crossjs/pull/85) | Merge with main | merged | main |  |
| [#86](https://github.com/jslegers/crossjs/pull/86) | Node process compatibility and documentation refresh | merged | feat/node-process-compat-docs |  |
| [#87](https://github.com/jslegers/crossjs/pull/87) | Node events and timers compatibility | merged | feat/node-events-timers-parity |  |
| [#88](https://github.com/jslegers/crossjs/pull/88) | Feat/node buffer util compat | merged | feat/node-buffer-util-compat |  |
| [#90](https://github.com/jslegers/crossjs/pull/90) | feat(node): native path and os compatibility | merged | feat/node-path-os-compat |  |
| [#91](https://github.com/jslegers/crossjs/pull/91) | feat(fs): improve VirtualFS filesystem interoperability | merged | feat/node-fs-interop |  |
| [#92](https://github.com/jslegers/crossjs/pull/92) | feat(stream): use native Node streams with portable browser fallback | merged | feat/node-stream-interop |  |
| [#93](https://github.com/jslegers/crossjs/pull/93) | Merge pull request #92 from jslegers/feat/node-stream-interop | merged | main |  |
| [#95](https://github.com/jslegers/crossjs/pull/95) | docs(gpu): add AI and compute easter eggs | merged | docs/gpu-ai-easter-eggs |  |
| [#96](https://github.com/jslegers/crossjs/pull/96) | feat(node): add native worker_threads compatibility | merged | feat/node-worker-threads |  |
| [#97](https://github.com/jslegers/crossjs/pull/97) | refactor(vendor): enforce runtime boundaries and isolate PostgreSQL | merged | refactor/vendor-boundaries |  |
| [#98](https://github.com/jslegers/crossjs/pull/98) | feat(node): add native child_process compatibility | closed | feat/node-child-process |  |
| [#99](https://github.com/jslegers/crossjs/pull/99) | test(vendor): enforce PostgreSQL dependency boundary | merged | refactor/vendor-runtime-isolation |  |
| [#100](https://github.com/jslegers/crossjs/pull/100) | feat(node): add native child_process compatibility | merged | feat/node-child-process-rebased |  |
| [#101](https://github.com/jslegers/crossjs/pull/101) | feat(node): add native net and tls compatibility | merged | feat/node-net-tls |  |
| [#102](https://github.com/jslegers/crossjs/pull/102) | feat(node): add native http and https compatibility | merged | feat/node-http-https |  |
| [#103](https://github.com/jslegers/crossjs/pull/103) | Add new main updates | merged | main |  |
| [#104](https://github.com/jslegers/crossjs/pull/104) | Merge pull request #103 from jslegers/main | merged | refactor/postgres-dependency-isolation |  |
| [#105](https://github.com/jslegers/crossjs/pull/105) | feat(node): add native dns and dgram compatibility | merged | feat/node-dns-dgram |  |
| [#106](https://github.com/jslegers/crossjs/pull/106) | feat(node): add native dns and dgram compatibility | merged | feat/node-http-https |  |
| [#107](https://github.com/jslegers/crossjs/pull/107) | feat(node): add cluster repl tty and zlib compatibility | merged | feat/node-runtime-misc |  |
| [#108](https://github.com/jslegers/crossjs/pull/108) | Feat/node stream interop | merged | feat/node-stream-interop |  |
| [#109](https://github.com/jslegers/crossjs/pull/109) | feat(node): add runtime introspection and diagnostics APIs | merged | feat/node-runtime-introspection |  |
| [#110](https://github.com/jslegers/crossjs/pull/110) | feat(node): add HTTP/2 and runtime internals compatibility | closed | feat/node-runtime-internals |  |
| [#111](https://github.com/jslegers/crossjs/pull/111) | Feat/node http2 | merged | feat/node-http2 |  |
| [#112](https://github.com/jslegers/crossjs/pull/112) | feat(node): add native http2 compatibility | merged | feat/node-http2 |  |
| [#113](https://github.com/jslegers/crossjs/pull/113) | feat(node): add HTTP/2 and runtime internals compatibility | closed | feat/node-runtime-internals-validated |  |
| [#114](https://github.com/jslegers/crossjs/pull/114) | feat(node): add native stream and timer promises subpaths | merged | feat/node-promises-subpaths |  |
| [#115](https://github.com/jslegers/crossjs/pull/115) | feat(node): complete remaining runtime module exports | closed | feat/node-runtime-completions |  |
| [#116](https://github.com/jslegers/crossjs/pull/116) | Isolate PostgreSQL runtime dependencies | merged | refactor/postgres-dependency-isolation |  |
| [#117](https://github.com/jslegers/crossjs/pull/117) | feat(node): complete remaining runtime module exports | merged | feat/node-runtime-completions-validated |  |
| [#118](https://github.com/jslegers/crossjs/pull/118) | Feat/node versioned runtime apis | merged | feat/node-versioned-runtime-apis |  |
| [#119](https://github.com/jslegers/crossjs/pull/119) | Integrate vendored URLPattern polyfill | merged | feat/urlpattern-polyfill-integration |  |
| [#121](https://github.com/jslegers/crossjs/pull/121) | feat: expand Node.js runtime API coverage | merged | feat/node-http2 |  |
| [#124](https://github.com/jslegers/crossjs/pull/124) | Merge changes to main | merged | main |  |
| [#125](https://github.com/jslegers/crossjs/pull/125) | Update from main | merged | main |  |
| [#126](https://github.com/jslegers/crossjs/pull/126) | Merge pull request #122 from jslegers/main | merged | feat/urlpattern-polyfill-integration |  |
| [#127](https://github.com/jslegers/crossjs/pull/127) | feat: expand Node.js URL and console runtime coverage | merged | feat/node-url-console |  |
| [#128](https://github.com/jslegers/crossjs/pull/128) | feat: establish ECMAScript completeness inventory and conformance roadmap | merged | feat/ecmascript-completeness |  |
| [#129](https://github.com/jslegers/crossjs/pull/129) | feat: improve Web Platform API completeness and conformance | merged | feat/web-platform-completeness |  |
| [#130](https://github.com/jslegers/crossjs/pull/130) | build(util): stage utility references and enforce vendor boundaries | merged | feat/util-vendor-staging |  |
| [#131](https://github.com/jslegers/crossjs/pull/131) | feat(util): expand data, mathematics and geometry foundations | merged | feat/util-data-math-geometry |  |
| [#133](https://github.com/jslegers/crossjs/pull/133) | chore(vendor): exclude SQL database integrations | merged | chore/exclude-sql-database-vendors |  |
| [#137](https://github.com/jslegers/crossjs/pull/137) | feat(util): shared compute and data interoperability foundation | merged | feat/util-columnar-table |  |
| [#139](https://github.com/jslegers/crossjs/pull/139) | fix(util): repair nested WKT parsing and storage tests | merged | fix/geodesy-wkt-and-storage-tests |  |
| [#140](https://github.com/jslegers/crossjs/pull/140) | docs: add API-to-implementation traceability | merged | docs/api-implementation-traceability |  |
| [#141](https://github.com/jslegers/crossjs/pull/141) | Feat/geospatial foundations | merged | feat/geospatial-foundations |  |
| [#142](https://github.com/jslegers/crossjs/pull/142) | docs: align geospatial roadmap with implemented foundations | merged | docs/geospatial-capability-alignment |  |
| [#143](https://github.com/jslegers/crossjs/pull/143) | feat(audit): public API traceability and compatibility inventory | merged | audit/public-api-traceability-luciad |  |
| [#144](https://github.com/jslegers/crossjs/pull/144) | Audit/public api traceability | merged | audit/public-api-traceability-luciad-rebased |  |
| [#145](https://github.com/jslegers/crossjs/pull/145) | Docs/geospatial capability alignment | merged | docs/geospatial-capability-alignment |  |
| [#146](https://github.com/jslegers/crossjs/pull/146) | Docs/four layer architecture readme | merged | docs/four-layer-architecture-readme |  |
| [#147](https://github.com/jslegers/crossjs/pull/147) | Docs: align README with four-layer architecture | merged | docs/four-layer-architecture-readme-pr146 |  |
| [#148](https://github.com/jslegers/crossjs/pull/148) | Docs: continue API-to-implementation traceability | merged | docs/pr-146-api-implementation-traceability |  |
| [#149](https://github.com/jslegers/crossjs/pull/149) | feat(data): add Arrow-compatible columnar buffer interchange | merged | feat/arrow-buffer-interoperability |  |
| [#150](https://github.com/jslegers/crossjs/pull/150) | feat(data): unify canonical dtype and memory contracts | merged | feat/canonical-dtype-memory-contract |  |
| [#152](https://github.com/jslegers/crossjs/pull/152) | Merge pull request #151 from jslegers/main | merged | feat/canonical-dtype-memory-contract |  |
| [#153](https://github.com/jslegers/crossjs/pull/153) | Docs/pr 146 api implementation traceability | merged | docs/pr-146-api-implementation-traceability |  |
| [#154](https://github.com/jslegers/crossjs/pull/154) | feat(data): add Arrow chunked arrays and record batches | merged | feat/arrow-chunked-record-batches |  |
| [#155](https://github.com/jslegers/crossjs/pull/155) | feat(ml): define tensor interchange and ecosystem conformance | merged | feat/tensor-interchange-contract |  |
| [#157](https://github.com/jslegers/crossjs/pull/157) | test(ml): expand Transformers.js runtime conformance | merged | fix/generated-column-esm-cast |  |
| [#159](https://github.com/jslegers/crossjs/pull/159) | Update from main | merged | main |  |
| [#162](https://github.com/jslegers/crossjs/pull/162) | feat(data): preserve missing values and casting conformance | merged | feat/nullable-casting-conformance |  |
| [#163](https://github.com/jslegers/crossjs/pull/163) | Feat/web platform completeness | merged | feat/web-platform-completeness |  |
| [#164](https://github.com/jslegers/crossjs/pull/164) | Update from main | merged | main |  |
| [#165](https://github.com/jslegers/crossjs/pull/165) | Vendor/convergent machines npm packages | merged | vendor/convergent-machines-npm-packages |  |
| [#166](https://github.com/jslegers/crossjs/pull/166) | test(data): align missing-value conversion assertion | merged | feat/nullable-casting-conformance |  |
| [#168](https://github.com/jslegers/crossjs/pull/168) | Update from main | merged | main |  |
| [#169](https://github.com/jslegers/crossjs/pull/169) | Update from main | merged | main |  |
| [#172](https://github.com/jslegers/crossjs/pull/172) | test(arrow): validate primitive buffers against Apache Arrow JS | merged | feat/apache-arrow-runtime-conformance |  |
| [#174](https://github.com/jslegers/crossjs/pull/174) | Merge pull request #170 from jslegers/main | merged | conformance/numpy-same-kind-boundaries |  |
| [#175](https://github.com/jslegers/crossjs/pull/175) | test(arrow): validate primitive buffers against PyArrow | merged | feat/pyarrow-runtime-conformance |  |
| [#177](https://github.com/jslegers/crossjs/pull/177) | Merge with main | closed | main |  |
| [#178](https://github.com/jslegers/crossjs/pull/178) | Merge from main | merged | main |  |
| [#179](https://github.com/jslegers/crossjs/pull/179) | Merge pull request #178 from jslegers/main | merged | feat/node-buffer-util-compat |  |
| [#180](https://github.com/jslegers/crossjs/pull/180) | test(node): make Buffer inspect ellipsis assertion explicit | merged | fix/buffer-inspect-ellipsis-assertion |  |
| [#182](https://github.com/jslegers/crossjs/pull/182) | Merge pull request #181 from jslegers/main | merged | fix/buffer-inspect-ellipsis-assertion |  |
| [#184](https://github.com/jslegers/crossjs/pull/184) | Merge pull request #183 from jslegers/main | merged | fix/buffer-inspect-ellipsis-assertion |  |
| [#185](https://github.com/jslegers/crossjs/pull/185) | feat(node): add fs/promises, dns/promises and util/types subpaths | merged | feat/node-http2 |  |
| [#186](https://github.com/jslegers/crossjs/pull/186) | Feat/node runtime internals | merged | feat/node-runtime-internals |  |
| [#189](https://github.com/jslegers/crossjs/pull/189) | fix(node): align browser HTTP/TLS facades with Node 24 | merged | fix/node24-browser-facade-parity |  |
| [#191](https://github.com/jslegers/crossjs/pull/191) | Merge pull request #189 from jslegers/fix/node24-browser-facade-parity | merged | main |  |
| [#192](https://github.com/jslegers/crossjs/pull/192) | Merge pull request #191 from jslegers/main | merged | fix/node24-browser-facade-parity |  |
| [#193](https://github.com/jslegers/crossjs/pull/193) | feat(util): consolidate indexed Series and architecture audit improvements | merged | dev/architecture-audit-quality |  |
| [#194](https://github.com/jslegers/crossjs/pull/194) | feat(data): add indexed Series foundation | closed | feat/node-http2 |  |
| [#195](https://github.com/jslegers/crossjs/pull/195) | feat(data): add indexed tabular semantics and TypeScript contracts | merged | dev/architecture-audit-quality |  |
| [#196](https://github.com/jslegers/crossjs/pull/196) | docs: establish ecosystem-driven compatibility strategy | merged | dev/architecture-audit-quality |  |
| [#197](https://github.com/jslegers/crossjs/pull/197) | Draft: layered architecture migration and AI-first delivery protocol | open | dev/architecture-audit-quality |  |

## 8. AI-first development as a research program

CrossJS treats highly automated ChatGPT-first development through GitHub as a research objective. The hypothesis is that repository-native context, bounded work claims, deterministic tests, independent verification and durable evidence can reduce routine human intervention while preserving engineering quality. This is not a claim that the workflow is already fully autonomous or proven superior.

- **Quality is a hard constraint:** Optimize verified engineering throughput, not raw code output or elapsed time. Correctness, compatibility, security, reproducibility, maintainability and honest uncertainty are non-negotiable.
- **Implementation-led incremental design:** Build useful working drafts early, then refine with tests, observed behavior, benchmarks and review. Keep consequential decisions provisional until evidence justifies acceptance.
- **Repository-native durable context:** Architecture, roadmap, task ownership, decisions and evidence must live in inspectable repository artifacts rather than relying on ephemeral chat context.
- **Bounded autonomous work:** Agents may continue through sufficiently specified milestones without routine human supervision, but must stop at unresolved consequential decisions, permission boundaries, security concerns or missing evidence.
- **One integration lane:** Follow the active one-branch/one-PR policy, use file-scope claims and optimistic concurrency, and never force-update shared work.
- **Independent verification:** Separate implementation from verification where practical; distinguish focused tests, full CI, API accuracy, external conformance and unverified checks.
- **Documentation is tested:** Machine-readable project knowledge and generated human documentation are maintained with the same discipline as code and tests.

Candidate metrics include verified throughput, cycle time, human interventions, tool friction, collision rate, escaped defects, verification completeness, rework and evidence quality. No measured baseline is yet claimed.

## 9. Current architecture transition

The four-layer architecture (data/memory, numerical compute, ML interoperability and domain adapters) was a major consolidation step, not an eternal constraint. The six-layer env → compat → foundation → domain → interoperability → ecosystems logical architecture plus a layerless shared root is now accepted in DEC-ARCH-001. The physical source-tree migration remains incremental and evidence-gated; the current PR #197 is a draft migration plan, not proof that source relocation is complete. Its report-only auditor and provisional classifications must not be interpreted as proof of compliance. The initial report inventoried 903 runtime/native source files, provisionally classified 493, left 406 unclassified, identified 242 vendor/provenance review files and detected zero upward edges among currently classified modules. This is not a compliance claim because the legacy util component remained unclassified; see the report artifact recorded in conformance/project-history.json.

## 10. Research limitations and confidence

- The main-branch commit archive is complete for the captured 4,328-record baseline. A 353-record development-branch delta is captured through d700c3f233664a128ec2f071ebd5c54f1aa9367d (2027-01-01T18:36:19Z); its own archive-creation commit and later commits are not included. The current-ref snapshot records 2 branches, 0 tags and 0 releases; deleted or abandoned refs are not recoverable from that point-in-time inventory.
- All 197 PR descriptions and all 103 repository issue comments are archived, along with 1 inline review comment, 1 submitted review and 1 review thread. Review/thread endpoints were checked for nine PRs; the other 188 PRs have not yet been queried for submitted reviews or thread state.
- Historical phases are a first-pass synthesis. Exact commit evidence is mapped for 13 of 16 curated decisions (21 commit references); full thematic review across all captured messages remains outstanding.
- A merged PR proves integration, not that every proposal in its body became a permanent architectural rule.
- Git identity does not establish whether an AI agent or a human authored a commit.
- CI success is evidence only for the exact commit, workflow and checks actually run; skipped and continue-on-error checks are not equivalent to passes.

## 11. Repository reset preservation checklist

Before deleting or replacing the repository, verify that the archive includes every relevant branch and tag; full commit messages and parent relationships; PR descriptions, reviews, inline comments and issue comments; releases and tags; decision histories and status transitions; audit outputs and CI evidence; and external references needed to interpret decisions. Verify counts, unique identifiers, checksums and cross-references. The present snapshot is a strong first draft but is **not yet sufficient to certify a complete repository deletion**.

## 12. Next research work

1. Finish commit-level thematic and decision mapping across the 4,328 main-baseline messages and 353 captured development-branch messages.
2. Capture the development archive creation commit and subsequent commits, then archive all remaining branches, tags, releases and PR discussions.
3. Link every significant decision to exact commits, PR comments, source modules and tests.
4. Integrate incremental history capture and documentation synchronization into the every-commit CI pipeline.
5. Measure AI-first workflow baselines and compare process experiments.
6. Update this research whenever architecture, roadmap or workflow decisions change.

## Appendix A. Machine-readable source of truth

The JSON registries under conformance/ are canonical structured research sources. This Markdown paper is generated from them. Commit and PR archives preserve original source records; the decision registry contains curated interpretation and provenance.
