# CrossJS Design Decision Reference

**Generated from:** conformance/project-decisions.json.

## HIST-DEC-001 — Observable compatibility with implementation independence

- **Status:** adopted
- **Attribution:** maintainer-explicit
- **Decision:** Reproduce selected upstream public interfaces and observable behavior while independently designing internal implementations; do not copy private implementation details unless the compatibility contract requires it.
- **Motivation:** Preserve migration familiarity and relied-upon semantics while allowing CrossJS to optimize performance, portability, interoperability and maintainability.
- **Alternatives:** Copy upstream internal architectures; Expose only CrossJS-native APIs; Provide compatibility surfaces over independent internals
- **Evidence:** pull-request — PR #196: Merged strategy establishes behavioral/API/semantic compatibility as the public promise and implementation independence as a positive design requirement.
- **Consequences:** Separate observable compatibility requirements from internal implementation notes.; Keep upstream compatibility, CrossJS-native APIs and extensions distinguishable.; Use differential and workflow-level evidence rather than relying on symbol presence.
- **Revisit when:** A compatibility requirement appears to depend on an internal detail.; Internal optimization changes observable timing, precision, errors, lifecycle or resource behavior.
- **Related decisions:** DEC-STRAT-001

## HIST-DEC-002 — Implementation-led incremental design

- **Status:** adopted
- **Attribution:** maintainer-explicit
- **Decision:** Prefer building a meaningful working draft early and refining it through implementation, tests, observed behavior and review rather than over-engineering a pre-draft specification when consequences remain unclear.
- **Motivation:** Real implementation evidence often exposes design trade-offs that cannot be resolved reliably through extensive up-front specification alone.
- **Alternatives:** Exhaustive pre-design before implementation; Unstructured code-first development; Bounded draft-first implementation with explicit contracts and evidence
- **Evidence:** pull-request-comment — PR #196 comment 2027-01-01T04:25:39Z: Maintainer explicitly requested this as a first principle of human–AI collaboration. | commit — d80b6e8a54811ec8c2b2fa4256ebfe35797f63da: docs: adopt draft-first decision protocol (2027-01-01T04:35:37Z).
- **Consequences:** Draft decisions remain provisional until qualified.; Record motivation, alternatives, evidence, status and revisit conditions in machine-readable and human-readable form.; Human review generally follows a working first draft and evidence, not every intermediate action.
- **Revisit when:** Draft-first repeatedly causes avoidable rework or risk.; Documentation overhead outweighs decision traceability.
- **Related decisions:** DEC-STRAT-002

## HIST-DEC-003 — Dual human-readable and machine-readable decision records

- **Status:** adopted
- **Attribution:** maintainer-explicit
- **Decision:** Every consequential design decision and its motivation must be recorded in both machine-readable JSON/YAML and human-readable Markdown, with stable IDs and consistency checks.
- **Motivation:** Enable human review, AI-agent retrieval, automation, collaboration and later reconsideration without depending on chat or commit history.
- **Alternatives:** Markdown-only records; JSON-only records; Linked dual representation; One machine source with generated Markdown
- **Evidence:** pull-request-comment — PR #196 comment 2027-01-01T04:25:39Z: Maintainer explicitly requested paired records. | pull-request — PR #196: The current strategy includes synchronized decision log artifacts. | commit — ba382b11cc53b94dd4063a842f30ed775fd8aad8: docs: adopt draft-first decision protocol (2027-01-01T04:35:35Z).
- **Consequences:** Avoid independent manual duplication where generation can safely provide Markdown.; Validate stable IDs and source/evidence references.; Preserve history and status transitions.
- **Revisit when:** A generated single-source approach can eliminate drift without reducing human readability or reviewability.
- **Related decisions:** DEC-STRAT-003

## HIST-DEC-004 — Ecosystem-driven compatibility target selection

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Select compatibility targets through evidence-backed assessment of historical, current and prospective ecosystem relevance, rather than choosing targets solely from current implementation coverage or popularity anecdotes.
- **Motivation:** Align CrossJS with real user workflows and durable interoperability demand across languages, platforms and domains.
- **Alternatives:** Current-code-led selection; Popularity-only ranking; Multidimensional evidence-backed assessment
- **Evidence:** pull-request — PR #196: Establishes repeatable ecosystem research, evidence quality and candidate scoring. | commit — 0b18d2ee54ede940ae15a316edfff258f908d9ac: docs: define ecosystem-driven compatibility strategy (2027-01-01T04:15:38Z).
- **Consequences:** Preserve provenance, dates, confidence and non-comparable metrics.; Separate target categories and workflow profiles.; Do not publish unverified rankings or blend incompatible evidence.
- **Revisit when:** The ecosystem taxonomy or evidence landscape changes materially.
- **Related decisions:** DEC-STRAT-004

## HIST-DEC-005 — Top-down and bottom-up contract convergence

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Reconcile consumer-facing requirements with source-backed lower-layer guarantees before making intermediate representations and shared contracts normative.
- **Motivation:** Avoid abstractions that are theoretically attractive but infeasible, and low-level designs that discard user-visible semantics.
- **Alternatives:** Top-down design only; Bottom-up implementation inventory only; Parallel passes with explicit convergence
- **Evidence:** pull-request — PR #196: Strategy defines top-down and bottom-up intermediate-representation convergence. | roadmap — MID-001: Contract reconciliation work depends on data, dataframe, ML and GIS audits. | commit — 0b141b00ba4f2c4321a3595035fbe5cfabf2203d: docs(architecture): add layered contract design procedure (2026-12-31T22:12:24Z). | commit — bd5762a94fa6084917248c880ce1e01d4b485ccf: docs: connect contract procedure to compatibility strategy (2027-01-01T04:15:48Z).
- **Consequences:** Record both consumer and implementation evidence.; Keep unresolved seams provisional.; Require one semantic owner per shared contract.
- **Revisit when:** A domain demonstrates that dual-pass reconciliation adds cost without meaningful correctness or interoperability benefit.
- **Related decisions:** DEC-STRAT-005

## HIST-DEC-006 — Separate compatibility, native and extension API surfaces

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Distinguish upstream-compatible APIs, CrossJS-native APIs and CrossJS extensions rather than blending them into an ambiguous surface.
- **Motivation:** Allow CrossJS improvements without silently changing upstream observable semantics or overstating compatibility.
- **Alternatives:** Blended API surface; Compatibility-only API surface; Distinct but interoperable surfaces
- **Evidence:** pull-request — PR #196: Defines explicit compatibility surfaces and status vocabulary.
- **Consequences:** Document surface ownership and compatibility target/version.; Expose non-equivalent optimizations explicitly.; Keep compatibility claims feature-scoped.
- **Revisit when:** User evidence demonstrates that the separation materially harms discoverability or adoption.
- **Related decisions:** DEC-STRAT-006

## HIST-DEC-007 — Multidimensional compatibility claims

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Report API, behavior, semantics, workflows, platforms and interoperability separately for each target/version; report performance separately.
- **Motivation:** Symbol coverage alone does not establish migration success or drop-in compatibility.
- **Alternatives:** Single API coverage percentage; Unweighted checklist; Target-specific multidimensional scorecards
- **Evidence:** pull-request — PR #196: Defines target-specific compatibility profiles and criteria for any 90% drop-in claim. | pull-request — PR #193: Audit catalog documents the scope and non-proofs of each audit.
- **Consequences:** Require representative workflows for broad compatibility claims.; Benchmark performance separately with reproducible workloads.; State what every audit does not prove.
- **Revisit when:** Validated evidence demonstrates a simpler metric predicts migration outcomes more accurately.
- **Related decisions:** DEC-STRAT-007

## HIST-DEC-008 — Four-layer shared data and compute architecture

- **Status:** superseded
- **Attribution:** repository-evidence
- **Decision:** Organize shared capabilities into data/memory, numerical compute, ML interoperability and domain adapters, with vendor-neutral representations and explicit zero-copy conditions.
- **Motivation:** Unify data science, machine learning, geospatial, visualization and graphics without binding canonical semantics to one vendor framework.
- **Alternatives:** Separate domain-specific storage and compute stacks; Vendor-framework-centered architecture; Shared four-layer foundation
- **Evidence:** pull-request — PR #137: Introduces cross-cutting data and compute foundation. | pull-request — PR #145: Broadens GIS alignment into a vendor-neutral four-layer architecture. | pull-request — PR #147: Aligns README to the four-layer architecture. | commit — 775ffc03f4b1a3456b2103aef6def837e4cda130: docs: align README with four-layer architecture (2026-12-31T05:36:23Z). | commit — 0a02b7cf88dd4a41e68feafc0d97db5af10a7261: docs: clarify four-layer implementation placement (2026-12-31T05:36:27Z).
- **Consequences:** Shared storage, dtype, ownership and execution contracts.; Zero-copy only where operation-level constraints permit.; Preserve domain/vendor semantics at adapter boundaries.
- **Revisit when:** The six-layer architecture migration is rejected or materially revised.
- **Related decisions:** DEC-ARCH-001
- **Superseded by:** DEC-ARCH-001

## HIST-DEC-009 — Zero-copy is an explicit per-operation guarantee

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Promise zero-copy only when dtype/layout, memory domain, mutability, ownership and lifetime actually permit sharing; make copies, transfers and readbacks explicit.
- **Motivation:** Prevent vague zero-copy claims from hiding allocations, semantic conversions or lifetime hazards.
- **Alternatives:** Treat zero-copy as a global feature claim; Allow implicit fallback copies; Specify sharing/copy behavior per operation
- **Evidence:** pull-request — PR #137: Defines explicit memory-domain and transfer behavior. | pull-request — PR #145: States zero-copy as a per-operation guarantee. | pull-request-comment — PR #155: Records detailed worker-boundary, offset, ownership and view conformance. | commit — 762c753922807fbf6adb35641882177503b150c9: test(util): assert zero-copy worker transfer detaches sender (2026-12-31T11:07:57Z). | commit — 364083856c986d68accd1aba5c683e0b6aefba14: test(data): verify NDArray typed-array dtype and zero-copy inference (2026-12-31T06:16:28Z).
- **Consequences:** Test backing-buffer identity, aliasing, detachment and offsets.; Represent copy/borrow/transfer semantics in descriptors and declarations.; Do not silently fallback between memory domains.
- **Revisit when:** A new runtime provides a stronger portable sharing contract.

## HIST-DEC-010 — Standards-derived ECMAScript and Web-platform inventories

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Maintain specification-to-implementation inventories tied to normative standards and external conformance suites such as Test262 and WPT.
- **Motivation:** Replace broad or informal completeness claims with granular, standards-traceable coverage and explicit limitations.
- **Alternatives:** Manual feature lists; Vendor implementation metadata alone; Standards-derived registries with generated documentation and test mapping
- **Evidence:** pull-request — PR #128: Introduces ECMAScript completeness inventory and Test262 mapping. | pull-request — PR #129: Establishes Web-platform inventory and WPT harness improvements. | commit — 803a681b0d1e0662ccfe2ce2d5d026e02e310a2b: build: add generated ECMAScript compatibility inventory (2026-12-31T01:07:43Z). | commit — c7949e4e0daebf1407525edcf813789bcb3d0a0a: docs(conformance): add Web Platform API inventory (2026-12-31T01:48:44Z).
- **Consequences:** Machine-readable registry is canonical.; Generated documentation and stale-output checks.; Distinguish planned, partial, implemented and verified behavior.
- **Revisit when:** Standards or conformance harnesses change materially.

## HIST-DEC-011 — Native-first runtime facades and explicit unsupported operations

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Prefer native passthrough where the host provides the target API, with explicit portable facades and explicit unsupported operations where host behavior cannot be reproduced.
- **Motivation:** Avoid unnecessary reimplementation and avoid pretending browser/worker environments provide Node-only facilities.
- **Alternatives:** Always reimplement runtime APIs; Unconditional native passthrough; Native-first with capability-aware facades
- **Evidence:** pull-request — PR #129: Native-first behavior remains default and fallbacks are opt-in. | pull-request — PR #189: Adds explicit unavailable operations to browser HTTP/TLS facades. | commit — e11270cdcb608d53c7ad3e99afed600bb10c1834: feat(node): add native-first crypto compatibility adapter (2026-12-30T16:10:42Z). | commit — 765e42f5b377007c14edb50dba55d4311288f572: docs: explain native-first lazy loading entry points (2026-12-30T14:16:16Z).
- **Consequences:** Document runtime/platform conditions.; Test CJS/ESM and browser/worker parity.; Represent unsupported operations explicitly.
- **Revisit when:** A portable implementation becomes feasible and compatibility requirements justify it.

## HIST-DEC-012 — Audit integrity and explicit limits of evidence

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Treat audits as scoped evidence with explicit does-not-prove boundaries, and audit the audit catalog itself for wiring and evidence integrity.
- **Motivation:** Prevent automated checks from being mistaken for stronger guarantees than they establish.
- **Alternatives:** Unqualified green CI as a general correctness claim; Ad hoc audit descriptions; Machine-readable audit catalog plus meta-audit
- **Evidence:** pull-request — PR #193: Adds audit catalog, integrity script and tests. | pull-request — PR #143: Introduces public API traceability. | commit — 6acf8130b6f5aa825dcc075e320a24718dcdbec3: test(quality): wire audit integrity into npm scripts (2026-12-31T17:20:06Z). | commit — 9e510a3da2387fd3011d87139290a815d140e162: feat(audit): add public API export traceability audit (2026-12-31T05:11:41Z).
- **Consequences:** Every audit declares scope and limitations.; Validate command, script, test, docs and CI references.; Keep API parity, behavioral parity and assertion coverage distinct.
- **Revisit when:** Audit architecture changes or evidence classes become obsolete.

## HIST-DEC-013 — Single shared development branch and integration PR

- **Status:** adopted
- **Attribution:** maintainer-explicit
- **Decision:** For the active development cycle, all agent work must be coordinated on one development branch and one open integration PR; agents must claim non-overlapping file scopes and serialize shared registry writes.
- **Motivation:** Reduce merge conflicts, duplicate integration lanes and fragmented review/validation state.
- **Alternatives:** Independent branches and PRs per agent; One shared branch/PR with explicit ownership and concurrency controls
- **Evidence:** pull-request — PR #193: Establishes one development lane. | pull-request — PR #196: Continues independent non-overlapping work items on the shared branch. | pull-request — PR #197: Architecture migration remains on the existing branch and PR. | commit — 47388f01e1bb8d3169bfa79cfc63643f228aa9a0: docs: associate strategy milestone with shared development PR (2027-01-01T04:16:43Z).
- **Consequences:** Use roadmap leases and exact blob SHA optimistic concurrency.; Avoid overlapping file scopes.; Batch commits while CI matrix is running to avoid cancellation churn.
- **Revisit when:** Maintainer explicitly changes repository integration policy.

## HIST-DEC-014 — Machine-readable roadmap and leased work coordination

- **Status:** adopted
- **Attribution:** repository-evidence
- **Decision:** Use a repository-native machine-readable work registry with stable work IDs, dependencies, explicit file scopes, statuses, leases and completion evidence to coordinate autonomous agents.
- **Motivation:** Allow agents to discover and claim work without relying on ephemeral chat context, while reducing collisions and abandoned ownership.
- **Alternatives:** Chat-only task assignment; Issue-only tracking; Machine-readable repository work registry with optimistic concurrency
- **Evidence:** pull-request — PR #196: Connects strategy to contract design and roadmap coordination. | repository-file — docs/ROADMAP-WORK-REGISTRY.json: Defines claim protocol, lease expiry and stale-blob conflict handling. | commit — 3beb4d8b7fda995150ae9785d976b61ac30914c1: docs: clarify roadmap claim lease metadata (2026-12-31T21:27:58Z).
- **Consequences:** Agents inspect current head and registry before writing.; Claims must be renewed and released or completed.; No force updates or unverified success claims.
- **Revisit when:** The registry becomes a bottleneck or a more reliable coordination mechanism is adopted.

## HIST-DEC-015 — Normative six-layer logical architecture; incremental physical migration

- **Status:** adopted
- **Attribution:** maintainer-explicit
- **Decision:** Adopt the six-layer env → compat → foundation → domain → interoperability → ecosystems logical architecture plus a layerless shared root. The physical source-tree migration remains incremental and evidence-gated.
- **Motivation:** Provide coherent responsibility and dependency boundaries for all roadmap work while avoiding premature source relocation or public API changes.
- **Alternatives:** Retain legacy four-directory layout; Physically reorganize without semantic ownership changes; Incremental evidence-led migration with report-only boundary auditing and facade preservation
- **Evidence:** pull-request — PR #197: Draft migration plan and report-only auditor; no production migration or API change claimed. | repository-file — conformance/architecture-migration-plan.json: Fourteen milestones with dependencies and exit criteria. | accepted-decision — docs/DECISION-LOG.json#DEC-ARCH-001: The current decision log explicitly marks the six-layer logical architecture and AI-first research mission accepted. | commit — d2375f9d5208dfef1519674629c8774ac1793f85: docs(decisions): adopt layered core architecture (2027-01-01T16:16:44Z). | commit — c83df0d4146e9c38257bfd5f430b4020fbfd858d: docs(architecture): establish layered core and AI-first research (2027-01-01T16:15:51Z).
- **Consequences:** Do not claim migration complete while modules remain unclassified.; Preserve public exports and declarations through facades.; Architecture enforcement should ratchet only after classification and evidence improve.; Distinguish adoption of the logical architecture from completion of physical source migration.
- **Revisit when:** Module inventory reveals a better separation or a migration milestone fails its evidence-based exit criteria.
- **Related decisions:** DEC-ARCH-001

## HIST-DEC-016 — Research AI-first development as a measurable engineering discipline

- **Status:** adopted
- **Attribution:** maintainer-explicit
- **Decision:** Treat CrossJS as both a software library and a research environment for highly automated ChatGPT-first development through GitHub, measuring quality-adjusted throughput, human involvement, collision rate, rework and evidence quality.
- **Motivation:** Discover reproducible ways to build complex software with minimal routine human intervention without sacrificing correctness, security or maintainability.
- **Alternatives:** Treat agent usage as an informal productivity aid; Optimize only for code output or elapsed time; Run controlled workflow experiments with quality as a hard constraint
- **Evidence:** repository-file — docs/AI-FIRST-DEVELOPMENT-RESEARCH.md: Defines mission, research questions, experimental method and candidate metrics. | pull-request — PR #196: Connects agent protocol, research methodology and evidence-based compatibility strategy. | commit — d853a51cd53c124aa666e78027e95d9d7607febe: docs: adopt AI-first development protocol (2026-12-31T20:17:31Z). | commit — 8697a26740333dfeb466b4748648f649e0129ac1: docs: document AI-first task and verification workflow (2026-12-31T20:17:16Z).
- **Consequences:** Record baselines and limitations before claiming process improvements.; Keep humans in control of consequential public promises, merge/release and external side effects.; Prefer durable repository artifacts over chat-only context.
- **Revisit when:** Measured outcomes show that the workflow increases defects, rework or reviewer burden.
- **Related decisions:** DEC-ARCH-001
