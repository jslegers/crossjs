# Ecosystem compatibility contract adoption roadmap

**Status:** Proposed roadmap addendum. It is subordinate to the [core architecture](CORE-ARCHITECTURE.md), the [ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md), and the [architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md). It does not replace the shared work registry or claim that any milestone is complete.

**Machine-readable record:** [`conformance/ecosystem-contract-roadmap.json`](../conformance/ecosystem-contract-roadmap.json)  
**Contract:** [Ecosystem compatibility contract](ECOSYSTEM-COMPATIBILITY-CONTRACT.md)

## Delivery principles

- Work in small, evidence-producing slices; do not require a complete speculative framework before the first executable validator.
- Keep this work on the existing shared development branch and PR. Do not create a feature branch or a second development PR.
- Claim work through the shared registry before editing files covered by another active lease. This addendum is not permission to bypass file-scope coordination.
- Preserve the six-layer architecture and existing public exports. No physical source-tree move or public API change is implied.
- Treat target profiles and generated documentation as proposed until their source records, tests and documentation ownership are registered.
- Escalate legal, licensing, security, destructive-action, permission and consequential public-contract questions before proceeding.

## Milestones

| ID | Milestone | Dependencies | Exit evidence |
|---|---|---|---|
| ECO-CONTRACT-001 | Reconcile schema and claim vocabulary | Core architecture; contract design procedure | Reviewed schema, field definitions, claim/evidence matrix, explicit open questions and decision record |
| ECO-CONTRACT-002 | Harden runtime validator and TypeScript contract | 001; repository-pinned tooling | Positive/negative tests for dangling references, layer graph, claim states, fixture integrity, platform scope, lifecycle and source provenance; compiler/typecheck passes |
| ECO-CONTRACT-003 | Register generated documentation | 001–002; documentation architecture | Canonical source/output ownership, deterministic generator, drift check, documentation registry entry and tests |
| ECO-PROFILE-001 | Create pinned RAPIDS/cuDF research profile | 001–003; foundation/data/Arrow contracts | Exact versions/commits, platform matrix, scoped public API/type map, reproducible observations, explicit exclusions |
| ECO-CONFORMANCE-001 | Implement narrow CPU-side cuDF/Arrow conformance slice | ECO-PROFILE-001; domain table/series and interoperability contracts | Differential fixtures for selected operations, null/NaN, dtype, order, errors, mutation/copy and interchange; bounded claims |
| ECO-COMPOSE-001 | Compose a cross-domain vector-to-inference workflow | Stable GIS, array/table, CRS and inference slices | End-to-end tests with independent semantic attribution, stable feature identity/order, explicit CRS/dtype/null policy and deterministic CPU inference |
| ECO-PROVIDER-001 | Evaluate optional RAPIDS/CUDA provider integration | CPU conformance; env/provider lifecycle contracts | Capability matrix, lifecycle/error/fallback tests and end-to-end benchmarks including transfer/setup costs; no mandatory native dependency |

## Sequencing and boundaries

The initial executable work should be the schema/validator, not an implementation of a broad ecosystem facade. The first target profile should be narrow and pinned. A CPU-only CrossJS implementation is the baseline; GPU/provider evaluation comes later and cannot redefine domain semantics.

The original vector-to-inference pilot is retained as a useful composition milestone, but not as the first conformance pilot. Starting with that entire workflow would combine several independent upstream contracts and make failures difficult to localize. The cuDF/Arrow slice provides a smaller first vertical slice; later composition can reuse its validated data/interchange contracts.

The RAPIDS candidate's low-confidence scores are not a cross-ecosystem ranking. Reassess priorities only after applying a common rubric to all candidates.

## Governance and completion

Before a milestone starts, its exact file scope and dependencies must be checked against the current work registry and active leases. The shared registry remains the authoritative source for assignment, owner, lease, status and completion evidence; this addendum is a proposed sequence, not a parallel registry.

A milestone is complete only when its exit evidence is linked, tests pass on the current PR head, generated artifacts are current, and any decision changes are recorded in both human-readable and machine-readable form. Passing a validator does not establish upstream compatibility; compatibility claims remain bounded to the tested version, platform and surface.

## Mandatory immediate follow-on: full source-draft review

**Status: completed — static review.**

The required immediate follow-on, `ECO-CONTRACT-REVIEW-001`, has been completed. All seven files in `drafts/session-33a1e866/ecosystem-contract/` were read in full from `main@9da03de46fd0f42472e78da33de65b70e48383d2`.

- [Full human-readable review](ECOSYSTEM-CONTRACT-FULL-REVIEW.md)
- [Machine-readable review record](../conformance/ecosystem-contract-full-review.json)

The review records 16 findings, concrete alternatives, accepted/modified/deferred/rejected dispositions and six unresolved design questions. The source-draft generator tests, profile-validator tests and TypeScript compilation were inspected but **not executed**; the review does not claim they passed.

**Sequencing clarification:** The shared work-registry item `ECO-CONTRACT-003` is complete for documentation ownership integration. The broader roadmap milestone `ECO-CONTRACT-003` remains proposed until `ECO-CONTRACT-001` and `ECO-CONTRACT-002` are completed. The next implementation gate is therefore schema/claim reconciliation, followed by validator and TypeScript hardening—not a RAPIDS profile or provider implementation.


## Supplemental review: EARTH contract integration and post-migration layering

**Status: design investigation complete; integration remains proposed and blocked on the architecture handoff.** This section records the relationship between the ecosystem compatibility model and the existing EARTH contract family on `dev/architecture-audit-quality`. It does not promote EARTH draft contracts to stable public APIs or claim their runtime implementation is complete.

### Findings from the EARTH contract family

The EARTH work already contains a more domain-specific contract stack than the generic ecosystem profile draft:

- Core geodesy: CRS definitions, ordered axes and units, coordinate values, ellipsoids, transforms, projections, registries and structured errors.
- Geometry and spatial: CRS-bound geometry, structural/topological validation, measurements, bounds, spatial queries and indexes.
- Discretization and tessellation: tolerance spaces, segment constraints, discontinuity/antimeridian policies and curve/path representations.
- Scene, terrain and tile contracts: view/camera state, layers and scene composition, terrain sources, scene-tile hierarchy/content, implicit tiling and tile transforms.
- Ecosystem interoperability: feature/raster/elevation/tile/map-image/scene-tile/point-cloud sources, metadata, service descriptions, paging, attribution and resource links.
- Ecosystem adapter profiles: versioned CesiumJS/Luciad candidate mappings, evidence stages, exclusions and the shared OGC 3D Tiles 1.1 mapping.

The EARTH ecosystem decision record explicitly keeps Earth core ecosystem-neutral and places vendor-facing adapters outside the core. It separates public-source evidence, black-box observation, inferred contract, Earth contract, compatibility profile and independent implementation. That is directly compatible with the adopted ecosystem contract's evidence model.

### Recommended integration model

Do not merge the two schemas into one giant profile. Use a layered composition with explicit references:

1. **EARTH domain contracts are the semantic authorities.** Geodesy, geometry, spatial, discretization, tessellation, scene and terrain contracts define CrossJS-owned observable semantics. Ecosystem claims should reference these contract IDs/types and their owning component, rather than redefining their semantics in an ecosystem-specific profile.
2. **EARTH interoperability contracts define neutral exchange boundaries.** Feature, raster, elevation, tile, scene-tile, point-cloud and service contracts belong to the interoperability boundary where they translate external formats/protocols to and from domain-owned values. Keep protocol-specific details out of domain contracts.
3. **EARTH ecosystem profiles are instances of the generic ecosystem profile schema.** Each CesiumJS/Luciad profile should pin exact product/API version and platform, then map upstream symbols/workflows to EARTH contract IDs, methods/types and conformance cases. Evidence stage must remain explicit; current public-documentation-only mappings are candidate evidence, not parity.
4. **Adapters are ecosystem-facing integration components.** They may depend on the neutral EARTH domain and interoperability contracts and on lower layers, but neither EARTH core nor domain contracts may depend on adapters or vendor SDKs. Where the six-layer model is applied, place vendor-facing compatibility facades in `ecosystems`; place format/service translation in `interoperability`; place host, graphics, native and hardware providers in `env`.
5. **Provider capabilities are not semantic contracts.** Browser, Node, worker, desktop, WebGPU, WASM and native providers implement environment capabilities behind explicit provider/lifecycle contracts. Provider selection must not alter CRS, geometry, scene or data semantics. Preserve the portable JavaScript baseline and explicit unavailable-provider behavior.
6. **Standards profiles sit at the interoperability edge.** OGC 3D Tiles 1.1 should map to neutral scene-tile, transform, implicit-tiling and payload contracts. It must not import a vendor renderer's screen-space-error or refinement policy into the domain model. Known gaps remain explicit profile findings until covered by contracts and tests.

### Proposed crosswalk

| Existing EARTH contract family | Six-layer ownership target | Ecosystem-contract relationship |
|---|---|---|
| Core geodesy and shared value primitives | `foundation` for reusable units/types/errors/lifecycle; `domain` for CRS/geodesy semantics | Referenced by claims and fixtures; no per-vendor redefinition |
| Geometry, spatial, discretization, tessellation | `domain` | Semantic owner for mapped upstream geometry/spatial workflows |
| Scene, terrain, view and camera | `domain` | Semantic owner for client-visible scene/view behavior; renderer-independent |
| Feature/raster/elevation/tile/point-cloud/service contracts | `interoperability` over `foundation` and `domain` | Neutral translation and resource/data exchange targets |
| CesiumJS/Luciad adapter profiles and facade mappings | `ecosystems` | Versioned upstream API/workflow claims, evidence and conformance references |
| Browser/Node/worker/desktop, graphics and native providers | `env` | Platform/provider matrix and lifecycle evidence; never the semantic owner |
| Generic helpers | layerless `shared` | May be consumed by all layers; must import no layer or ecosystem type |

This is a logical ownership crosswalk, not an instruction to move files immediately. Final ownership must be reconciled against the completed module inventory, dependency graph and migration order. A contract may span layers only by splitting the responsibilities and references; it must not create upward dependencies.

### Required schema bridge

Extend the generic ecosystem profile with stable references to the neutral contract catalogue, rather than copying the EARTH interfaces into each profile. The bridge should minimally capture:

- `contractId` and contract version/revision;
- owning layer and semantic component ID;
- referenced TypeScript symbol/type and operation, where applicable;
- upstream public symbol/workflow and exact target version;
- mapping kind (direct, adapter, composition, format bridge, unsupported);
- conformance case IDs and evidence IDs;
- explicit conversion/loss semantics (CRS, axis order, units, vertical reference, dimensions, precision, ownership/copy, cancellation, errors, lifecycle);
- status of the EARTH contract itself (draft, implemented subset, stable) separately from upstream compatibility verification.

The generic validator should resolve these references against a machine-readable contract catalogue and architecture ownership map. A profile must not claim a compatibility case against a missing, draft-only or differently owned contract without an explicit blocked/unverified disposition. Avoid treating TypeScript symbol names as permanent identifiers; use stable contract IDs and keep symbol references as traceability metadata.

### Sequencing after architecture migration

Add the following work in dependency order, after `ARCH-MIG-004` has produced the reconciled module ownership map and migration order:

| Proposed milestone | Depends on | Exit evidence |
|---|---|---|
| `ECO-EARTH-001` — Contract and ownership crosswalk | `ARCH-MIG-004`, `ECO-CONTRACT-001` | Every EARTH contract family has a stable ID, version/status, semantic owner, layer, dependencies and relation to the generic profile schema; conflicts and split responsibilities are decision-recorded |
| `ECO-EARTH-002` — Machine-readable contract catalogue and schema bridge | `ECO-EARTH-001`, `ECO-CONTRACT-002` | Validator resolves profile references to contract IDs, component/layer owners, symbols and cases; dangling references, layer violations and unsupported status transitions have negative tests |
| `ECO-EARTH-003` — Conformance/evidence alignment | `ECO-EARTH-002`, EARTH contract-specific tests | Shared fixture/evidence identity and provenance; Earth semantic tests remain vendor-neutral; ecosystem differential cases reference the same neutral contract and exact upstream profile |
| `ECO-EARTH-004` — First 3D Tiles vertical slice | `ECO-EARTH-003`, scene-tile/transform/implicit-tiling contract readiness | Version-pinned standard profile, explicit supported/gap matrix, reproducible reference observations and independent adapter tests; no blanket Cesium/Luciad parity claim |
| `ECO-EARTH-005` — Adapter implementation and provider qualification | `ECO-EARTH-004`, relevant `env` provider contracts | Independently implemented adapter, portable baseline, provider/lifecycle tests, exact platform matrix and bounded conformance results |

The existing generic ECO-CONTRACT-001/002 gates remain prerequisites. The cuDF/Arrow RAPIDS pilot remains a separate ecosystem/domain slice and must not be made dependent on Earth. Likewise, Earth's 3D Tiles work should not be forced into the RAPIDS pilot. Both consume the same generic evidence/profile machinery while retaining domain-specific contracts and fixtures.

### Additional findings to carry into validator hardening

- The current EARTH interoperability declaration imports `EarthTerrainSource` from the scene/terrain contract, while the scene/terrain declaration imports resource and tile types from the interoperability contract. This creates a type-level circular dependency between the two files. It may be workable for TypeScript, but the semantic dependency should be reviewed and split into a lower-level resource/source contract or a narrowly defined shared interface to avoid an architectural cycle.
- The ecosystem interoperability declaration also contains scene-tile types that overlap with the dedicated scene/terrain contract family. Establish one canonical owner for scene-tile descriptor/payload/source types and re-export or reference it; do not maintain parallel structural definitions that can drift.
- EARTH contract files are explicitly marked design-only. The generic profile validator must distinguish a contract's design status from implementation and conformance status, so a well-typed draft cannot accidentally be treated as an implemented semantic baseline.
- Existing EARTH TypeScript checks are useful compile-time evidence, but they do not prove runtime behavior. Preserve separate typecheck, domain contract tests, adapter tests and upstream differential observations.
- The existing EARTH component architecture is itself marked draft. Its ownership/dependency declarations must be reconciled with the normative six-layer architecture and completed module inventory before being used as an authoritative layer registry.

No production source move, public export, new dependency or compatibility claim is authorized by this crosswalk. The next actionable step remains the post-migration ECO-CONTRACT-001 reconciliation, with EARTH included as an existing contract family to map—not as a competing architecture.

## Post-migration handoff: resume contract adoption

**Status: blocked pending completion of `ARCH-MIG-004`.** This is an intentional sequencing gate, not abandoned work. The next agent should resume `ECO-CONTRACT-001` after the shared work registry marks `ARCH-MIG-004` done and the six-layer module ownership map and migration order are available.

### Pickup instructions

1. Check the latest `docs/ROADMAP-WORK-REGISTRY.json`, confirm `ARCH-MIG-004` is complete, and claim `ECO-CONTRACT-001` before editing.
2. Read the adopted contract and schema, the full review report and JSON record, and the completed architecture module map. Reconcile the schema, claim/evidence vocabulary, version/platform scope and API/type traceability against the architecture evidence.
3. Resolve or explicitly disposition the six open questions and 16 findings in the full review. Record every material decision and its motivation in both Markdown and machine-readable form.
4. Complete `ECO-CONTRACT-001` before starting `ECO-CONTRACT-002` (validator and TypeScript hardening). Continue the existing dependency order; do not jump ahead to the RAPIDS profile, conformance or provider work.

### Required starting material

- [Adopted contract](ECOSYSTEM-COMPATIBILITY-CONTRACT.md) and [machine-readable contract](../conformance/ecosystem-compatibility-contract.json)
- [Full source-draft review](ECOSYSTEM-CONTRACT-FULL-REVIEW.md) and [machine-readable review](../conformance/ecosystem-contract-full-review.json)
- [Architecture module map](ARCHITECTURE-MODULE-MAP.md) and [machine-readable ownership map](../conformance/module-architecture.json)
- [Core architecture](CORE-ARCHITECTURE.md)

### Guardrails

- Preserve behavioural compatibility with implementation independence; distinguish compatibility requirements, documented extensions and invisible internal optimizations.
- Do not approve source reuse from package-level license metadata alone. Require file-level provenance, licensing and redistribution evidence.
- Keep the CPU/portable baseline independent of optional GPU providers and bound compatibility claims to the tested version, platform and surface.
- Do not add public references to the previously excluded adapter brand.
- Continue on `dev/architecture-audit-quality` and PR #197. Respect the shared work registry, active leases and file-scope boundaries; do not create another branch or PR.

The machine-readable handoff is recorded alongside `ECO-CONTRACT-001` in `conformance/ecosystem-contract-roadmap.json`. The shared work registry remains authoritative for assignment and lease coordination; its corresponding pickup item must be registered or refreshed when its currently active registry editor releases that scope.



## Foundational architecture adoption and gated reconciliation

**Status: review preparation documented; adoption pending.** The detailed [CrossJS foundational architecture proposal](CROSSJS-FOUNDATIONAL-ARCHITECTURE.md) is the baseline for the next formal maintainer review. It is not yet normative. The existing core architecture and approved decision records remain authoritative until an explicit, effective maintainer decision is recorded under the [architecture evolution protocol](ARCHITECTURE-EVOLUTION-PROTOCOL.md).

### Review gate

The review must explicitly assess six-layer coherence and dependency direction; peer ownership of scientific computing and EARTH/geospatial domains; domain-neutral foundation scope; provider capability, storage and execution separation; interoperability versus ecosystem facade boundaries; stable contract identity and evidence governance; bottom-up migration feasibility; security/licensing; and enforceable conformance. The decision must be **approved**, **approved with conditions**, **deferred** or **rejected**, pin the exact proposal revision, and be recorded with a stable ID in both Markdown and JSON decision logs. Conditional approval must state whether it is effective immediately or only after specified closure evidence. Silence, links, tests or documentation merges do not imply approval.

### Post-approval reconciliation work package

The following sequence is a gated plan, not an authorization to start before an effective approval. Each milestone must be claimed and scoped in the shared work registry; dependencies, file scopes and active leases must be checked before editing.

| ID | Milestone | Gate/dependencies | Required exit evidence |
|---|---|---|---|
| FARCH-REVIEW-001 | Formal foundational architecture adoption review | Proposal revision pinned; current normative baseline and bottom-up inventory available | Explicit maintainer outcome; stable decision ID; exact approved/deferred/rejected revision; rationale, alternatives, conditions and unresolved-question dispositions synchronized in docs/DECISION-LOG.md and .json |
| FARCH-RECON-001 | Canonical contract catalogue reconciliation | Effective approval of FARCH-REVIEW-001 | Canonical IDs, versions, owners, layer assignments and dependency edges reconciled; domain-specific contract schemas retained and cross-referenced; duplicate/circular ownership decisions recorded; catalogue validation and traceability evidence |
| FARCH-RECON-002 | Agent instruction reconciliation | Effective approval; FARCH-RECON-001 ownership vocabulary stable | Agent instructions consistently encode approved layer rules, review/approval boundaries, evidence requirements and no-implementation-without-authorization constraints; instruction audit identifies all changed entry points |
| FARCH-RECON-003 | Machine-readable architecture reconciliation | Effective approval; FARCH-RECON-001 | conformance/core-architecture.json and related registries match approved revision; schema validation, deterministic checks and cross-reference tests pass; no proposal-only status remains ambiguous |
| FARCH-RECON-004 | Decision-record reconciliation | Effective approval; FARCH-REVIEW-001 | Markdown/JSON decision logs contain the same decision and explicit amendment/supersession links; historical decisions preserved; consistency checks pass |
| FARCH-RECON-005 | Migration and domain/ecosystem roadmap reconciliation | Effective approval; FARCH-RECON-001 through 004 | docs/ARCHITECTURE-MIGRATION-PLAN.md, relevant domain roadmaps and ecosystem roadmap reflect approved ownership and dependency order; milestones have non-overlapping file scopes, owners, acceptance/evidence and rollback safeguards; shared registry handoffs synchronized |
| FARCH-RECON-006 | Cross-artifact architecture consistency audit | FARCH-RECON-001 through 005 | Independent review confirms human, agent, machine, contract, decision and roadmap artifacts agree with exact approved revision; all discrepancies dispositioned; no implementation or compatibility claims exceed evidence |

### Guardrails

- If the review is deferred or rejected, reconciliation milestones remain blocked; update only the review record and proposal status needed to reflect that outcome.
- If approval is conditional, only work explicitly permitted by the decision may proceed; unresolved conditions remain blocking where specified.
- Do not merge generic ecosystem and EARTH domain schemas into a monolithic schema. Reference stable domain contracts through generic profile records.
- Keep RAPIDS/scientific and EARTH/geospatial domains independent; shared foundation and evidence infrastructure must not create semantic coupling.
- Adoption does not authorize source relocation, public exports, production dependencies, provider implementation or new compatibility claims.
- Keep contract maturity, runtime implementation and upstream conformance independent and evidence-backed.
- The active ARCH-MIG-002 work scope currently includes docs/ARCHITECTURE-MIGRATION-PLAN.md; its direct edit is deferred until that lease is released or coordinated. FARCH-RECON-005 is the explicit handoff for that post-approval plan update.

## Draft-directory reconciliation and closure

**Disposition: incorporated into the roadmap; prototype files are no longer required as working inputs.**

The complete contents of the former `drafts/` directory have been mapped to canonical roadmap records. This is a requirements and decision incorporation, not an assertion that the proposed validator, generator, TypeScript model, or upstream compatibility profile has been implemented or accepted for production.

| Draft artifact | Roadmap destination | Disposition |
|---|---|---|
| `drafts/session-33a1e866/ecosystem-contract/PROPOSAL.md` | ECO-CONTRACT-001; ECO-CONTRACT-REVIEW-001; this roadmap | Accepted with modifications; six-layer ownership, evidence requirements, compatibility boundaries and pilot sequencing retained. |
| `drafts/session-33a1e866/ecosystem-contract/proposal.json` | `conformance/ecosystem-contract-roadmap.json`; ECO-CONTRACT-001; ECO-PROFILE-001; ECO-CONFORMANCE-001; ECO-COMPOSE-001; ECO-PROVIDER-001 | Machine-readable target, evidence, reuse and sequencing requirements retained; low-confidence scores are not rankings. |
| `drafts/session-33a1e866/ecosystem-contract/contract.ts` | ECO-CONTRACT-001 and ECO-CONTRACT-002 | Type model is a reviewed design input; canonical schema adoption requires reconciliation and strict compilation. |
| `drafts/session-33a1e866/ecosystem-contract/generate-markdown.mjs` | ECO-CONTRACT-003 | Deterministic generation and validation requirements retained; prototype is not adopted as the canonical generator. |
| `drafts/session-33a1e866/ecosystem-contract/generate-markdown.test.mjs` | ECO-CONTRACT-003 | Generator regression requirements retained; tests were inspected, not executed. |
| `drafts/session-33a1e866/ecosystem-contract/profile-validation.mjs` | ECO-CONTRACT-002 | Validator requirements and identified gaps retained; prototype is not a canonical compatibility gate. |
| `drafts/session-33a1e866/ecosystem-contract/profile-validation.test.mjs` | ECO-CONTRACT-002 | Positive/negative validation requirements retained; tests were inspected, not executed. |
| `drafts/ecosystem-contract-refinement/contracts.d.ts` | MID-002 in `docs/MIDDLE-LAYER-RESOURCE-EXECUTION-RECONCILIATION.md` and `conformance/middle-layer-resource-execution-reconciliation.json` | Resource lifetime, storage-location, chunked/labeled array, logical-plan and provider-capability concepts are represented as design requirements; no proposed declaration is adopted as a public API. |

The seven ecosystem-contract source artifacts were reviewed file-by-file in `docs/ECOSYSTEM-CONTRACT-FULL-REVIEW.md` and `conformance/ecosystem-contract-full-review.json`. That review records 16 findings and explicitly distinguishes static inspection from executed tests. The MID-002 proposal records the separate cross-cutting type sketch and its design-only status.

**Deletion gate:** all eight files are accounted for above; ongoing work now points to canonical roadmap, review, and proposal records. The draft source files may therefore be removed without losing an active task definition. Historical review records may retain their former paths as provenance references.

