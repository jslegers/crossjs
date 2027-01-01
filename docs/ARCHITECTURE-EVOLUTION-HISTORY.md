# CrossJS Architecture Evolution History

**Generated from:** conformance/project-history.json and conformance/project-decisions.json.

## Evolution timeline

### PHASE-01 — Initial repository and compatibility foundations

- initial repository bootstrap
- package and module structure
- language/runtime compatibility
- build and test foundations
- Undici/Fetch behavioral coverage and restoration of Node runtime coverage baselines
- Node 18/20/22/24 and browser-matrix CI stabilization

Evidence: commit-history-main-003.json, pull-request-history.json. Status: needs-commit-level thematic review.

### PHASE-02 — ECMAScript and Web-platform standards inventories

- specification-to-implementation inventories
- Test262 and WPT
- native-first fallbacks
- explicit partial-support claims

Evidence: PR #128, PR #129. Status: PR-level evidence captured; detailed commit mapping pending.

### PHASE-03 — Node.js compatibility and runtime facades

- Node built-in API coverage
- CJS/ESM parity
- browser/worker facades
- native passthrough and explicit unavailable operations

Evidence: pull-request-history.json. Status: PR-level evidence captured; detailed commit mapping pending.

### PHASE-04 — Vendor staging, provenance and internalization

- vendor staging workspace
- dependency boundary enforcement
- source provenance and licenses
- removal of excluded integrations

Evidence: pull-request-history.json. Status: PR-level evidence captured; detailed commit mapping pending.

### PHASE-05 — Cross-runtime data, numerical and spatial foundations

- shared storage and arrays
- tables and spatial primitives
- geospatial foundations
- avoid parallel competing data stacks

Evidence: PR #131, PR #137, PR #141. Status: PR-level evidence captured; detailed commit mapping pending.

### PHASE-06 — Public API auditing and evidence traceability

- public export inventory
- API-to-test mapping
- audit integrity
- explicit does-not-prove limits
- generated reports

Evidence: PR #143, PR #140, PR #144, PR #148, PR #153, PR #193. Status: PR-level evidence captured.

### PHASE-07 — Four-layer interoperability architecture

- data/memory
- numerical compute
- ML interoperability
- domain adapters
- canonical representations
- Arrow and tensor interchange
- vendor-neutral architecture

Evidence: PR #145, PR #147, PR #149, PR #150, PR #154, PR #155, PR #172, PR #175, PR #196. Status: historical evolution captured at PR level.

### PHASE-08 — DataFrame, Series and semantic contract refinement

- indexed Series
- table/index semantics
- dtype and missing-value behavior
- runtime/declaration consistency

Evidence: PR #194, PR #195, PR #196. Status: current work and prior decisions need reconciliation.

### PHASE-09 — AI-first development research and autonomous coordination

- GitHub-first agent workflow
- machine-readable roadmap registry
- leases and file-scope ownership
- human review after working drafts
- measurable autonomous development

Evidence: PR #196, key-pull-request-discussions.json. Status: research program exists; baseline metrics not yet complete.

### PHASE-10 — Transition to six-layer implementation architecture

- environment providers
- compatibility
- shared root
- foundation
- domain engines
- interoperability
- ecosystem compatibility
- report-only architecture auditing

Evidence: PR #197, conformance/architecture-migration-plan.json. Status: active draft; no production migration claim.

## Architecture decisions

### HIST-DEC-008 — Four-layer shared data and compute architecture

**superseded** — Organize shared capabilities into data/memory, numerical compute, ML interoperability and domain adapters, with vendor-neutral representations and explicit zero-copy conditions.

Evidence: PR #137, PR #145, PR #147, 775ffc03f4b1a3456b2103aef6def837e4cda130, 0a02b7cf88dd4a41e68feafc0d97db5af10a7261. Related decisions: DEC-ARCH-001.

### HIST-DEC-009 — Zero-copy is an explicit per-operation guarantee

**adopted** — Promise zero-copy only when dtype/layout, memory domain, mutability, ownership and lifetime actually permit sharing; make copies, transfers and readbacks explicit.

Evidence: PR #137, PR #145, PR #155, 762c753922807fbf6adb35641882177503b150c9, 364083856c986d68accd1aba5c683e0b6aefba14.

### HIST-DEC-010 — Standards-derived ECMAScript and Web-platform inventories

**adopted** — Maintain specification-to-implementation inventories tied to normative standards and external conformance suites such as Test262 and WPT.

Evidence: PR #128, PR #129, 803a681b0d1e0662ccfe2ce2d5d026e02e310a2b, c7949e4e0daebf1407525edcf813789bcb3d0a0a.

### HIST-DEC-011 — Native-first runtime facades and explicit unsupported operations

**adopted** — Prefer native passthrough where the host provides the target API, with explicit portable facades and explicit unsupported operations where host behavior cannot be reproduced.

Evidence: PR #129, PR #189, e11270cdcb608d53c7ad3e99afed600bb10c1834, 765e42f5b377007c14edb50dba55d4311288f572.

### HIST-DEC-015 — Normative six-layer logical architecture; incremental physical migration

**adopted** — Adopt the six-layer env → compat → foundation → domain → interoperability → ecosystems logical architecture plus a layerless shared root. The physical source-tree migration remains incremental and evidence-gated.

Evidence: PR #197, conformance/architecture-migration-plan.json, docs/DECISION-LOG.json#DEC-ARCH-001, d2375f9d5208dfef1519674629c8774ac1793f85, c83df0d4146e9c38257bfd5f430b4020fbfd858d. Related decisions: DEC-ARCH-001.

## Four-layer to layered transition

The four-layer model established a shared data and compute foundation with vendor-neutral domain adapters. The six-layer logical architecture is accepted; the physical source-tree migration remains incremental and evidence-gated. Environment/provider boundaries, language/platform compatibility, shared primitives, canonical domain semantics, interoperability formats and ecosystem compatibility are independently visible. Existing public exports and declarations must be preserved through facades unless an explicit breaking-change decision is made.
