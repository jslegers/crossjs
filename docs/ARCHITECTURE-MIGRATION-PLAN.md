# CrossJS layered architecture migration plan

**Status:** Active incremental plan. See the [core architecture](CORE-ARCHITECTURE.md), [human–AI delivery protocol](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md) and [machine-readable milestones](../conformance/architecture-migration-plan.json). The reconciled per-module target ownership and facade sequence are maintained in the [architecture module map](ARCHITECTURE-MODULE-MAP.md).

## Baseline

The main-branch baseline contains 1,087 tracked files under `src/`: 43 under `src/es/`, 257 under `src/node/`, 262 under `src/web/`, and 524 under `src/util/`. These are path counts, not module counts. `src/util/` is a mixed legacy component and remains unclassified until each module is inspected. The existing dependency-graph generator is the preferred source for static imports/re-exports, literal loader calls, computed loader sites, generated boundaries, package classifications, cycles and platform-boundary candidates.

## Non-negotiable constraints

1. Preserve public exports, declarations, observable behavior and runtime conditions.
2. No flag-day moves; every relocation is small, reversible and validated.
3. Classify by responsibility/evidence, not directory or language alone.
4. `shared` must import no layer and is not a dumping ground.
5. OS/runtime/hardware/native providers belong in `env`; language-native compatibility belongs in `compat`.
6. Audit all vendored JS, peers, optional integrations and production reachability. Existing presence is not proof of policy compliance.
7. Non-JS providers are optional and must satisfy one of the two approved core-architecture categories.
8. Preserve dtype, memory ownership, null/missing, geometry/CRS, error and fallback semantics.
9. Architecture checks start report-only. Unknowns remain visible, not guessed.
10. Apply the human–AI iterative delivery protocol to every milestone.

## Detailed migration milestones

| ID | Milestone | Dependencies | Exit criteria |
|---|---|---|---|
| ARCH-MIG-001 | Report-only architecture inventory and boundary auditor | — | Deterministic report of layer direction, shared imports, cycles, unclassified modules, vendor edges, unresolved loaders and package dependency candidates; tests cover auditor logic; no source move/API change. |
| ARCH-MIG-002 | Complete bottom-up module ownership inventory | 001, GRAPH-001 | Every runtime/native module has an owner/layer or explicit unresolved decision; responsibility, consumers, public status, runtime/platform, generated/vendor state, confidence and evidence recorded. |
| ARCH-MIG-003 | Audit JS internalization and non-JS providers | 001, GRAPH-001 | Every JS package/vendor source is dev-only staging, internalized first-party code or a production-policy violation; every native dependency has optionality, category, provenance, license, binary/source and platform evidence. |
| ARCH-MIG-004 | Reconcile top-down contracts and bottom-up ownership | 002, 003, DATA-001–005, DF-001, ML-001 | One semantic owner per contract; legal dependency graph; exceptions documented; facade and rollback plan for every move. |
| ARCH-MIG-005 | Establish L0 `env` | 004 | Environment detection, host bindings, CPU/GPU/CUDA/WebGPU, OS/architecture providers, native binary manifests, lifecycle and failure contracts explicit and optional. |
| ARCH-MIG-006 | Establish L1 `compat` | 004, 005 | ECMAScript/Node/Web separated from host mechanics; Python/PHP/Clojure/C++/Rust components added only with scoped profiles; legacy exports retained. |
| ARCH-MIG-007 | Establish layerless `shared` | 004 | Generic public utilities/private helpers import no layer, assume no host, and private helpers do not leak publicly. |
| ARCH-MIG-008 | Establish L2 `foundation` | 004, 005, 007 | Domain-neutral types, errors, dtype metadata, memory/storage, collections, lifecycle and capabilities have one owner and tested semantics. |
| ARCH-MIG-009 | Establish L3 `domain` | 004, 008 | Numerical, arrays, tables, tensors, geometry, geospatial, spatial and visualization semantics are CrossJS-owned; same-layer graph acyclic. |
| ARCH-MIG-010 | Establish L4 `interoperability` | 004, 008, 009 | Arrow, ONNX, GeoJSON, WKB/WKT, Parquet and service bridges translate to/from CrossJS contracts and explicitly handle lossy conversion. |
| ARCH-MIG-011 | Establish L5 `ecosystems` | 004, 006, 009, 010 | Selected NumPy, pandas, PyTorch, Transformers.js and approved geospatial APIs map to domain contracts with versioned evidence-bounded profiles. |
| ARCH-MIG-012 | Preserve package exports and declarations continuously | Incremental across 005–011 | Existing exports/conditions remain valid or have approved migration; CJS/ESM/browser/Node/worker/type tests pass. |
| ARCH-MIG-013 | Ratchet architecture/dependency enforcement | 001–004, 012 | Verified layer/shared/cycle/platform/vendor/JS-dependency/provider rules become blocking only after report-only findings and false positives are understood; exceptions narrow, owned and expiring. |
| ARCH-MIG-014 | Production qualification and closeout | 002–013 | Exact-head tests, compatibility, performance, security, licensing, platform, docs and independent review complete; no unresolved critical/high findings; human and AI agree production-ready. |
| ARCH-MIG-015 | Post-reconciliation technical remediation and provider qualification | 004 | Resolve outstanding 002/003 findings after ownership reconciliation: JS/vendor loading, package/tarball boundaries, loader/import reachability, native provider provenance/failure semantics and cross-layer defects. Preserve exports and validate focused tests and exact-head CI. |

### Sequencing

- ARCH-MIG-001 and GRAPH-001 may run in parallel only on disjoint files.
- ARCH-MIG-002 and 003 may run in parallel only with disjoint scopes.
- No physical moves before ARCH-MIG-004 reconciles ownership.
- Package facades/declarations are updated continuously, not postponed.
- Report-only checks do not imply current compliance.
- A milestone is not done because documentation exists or code compiles; its acceptance criteria and evidence must be satisfied.

## Initial classification

Initial rules are provisional audit hints: `src/es/` → compat; `src/node/` and `src/web/` → compat subject to env splits; native C/C++ under `src/node/canvas/src/` → provisional env; `src/util/` → unclassified mixed legacy source; `src/shared/` → shared. Package entries, tests, examples, docs, scripts and generated outputs are supporting roles.

## Dependency and vendor audit

The manifest has no `dependencies` or `optionalDependencies`, but declares JavaScript-looking peers `gpu.js` and `indexeddb`. Inspect metadata, imports, reachability, optionality and published artifacts before deciding whether these are valid optional integrations or policy violations.

The tree contains vendored/generated material including core-js, protobufjs, bigeasy, URLPattern, WebRTC-related assets and node-canvas native sources. Inclusion under `src/` or an npm `files` allowlist does not prove JS internalization. Record upstream/version, license, provenance, notices, build generation, production reachability, replacement strategy and behavioral tests. Do not delete/relocate before reachability, license, contract, notices and regression evidence are established.

## Migration mechanics

Introduce layer roots gradually; separate npm packages are not required. Move modules only after ownership and dependency contracts are agreed. Keep old package subpaths as facades/re-exports; preserve conditional exports, CJS/ESM, declarations, side effects and runtime behavior. Update source generators, not generated outputs. Keep package installers as composition surfaces. Extract the lowest stable contract rather than adding bidirectional imports. Update SOURCE-LAYOUT, IMPLEMENTATION-INVENTORY, API traceability, package exports, declarations, feature metadata, docs and tests as evidence warrants.

## Overall definition of done

Every runtime/native module has an evidence-backed owner; dependencies flow downward; shared imports no layer; production JS imports no external JS package or staged vendor code; every non-JS provider is optional and policy-compliant; public exports and runtime conditions are preserved or explicitly versioned; tests/conformance/interoperability/platform/security/license/benchmark evidence support claims; CI enforces only verified invariants; and the human–AI delivery protocol has been followed.


## ARCH-MIG-001 first-draft evidence

- The report-only auditor and its initial regression suite passed on commit `3f0d5980c9364de22ceeb82470a0ed8c549d0aff`.
- API accuracy passed on draft head `4b2a592ae45d1c78118e8b1a6a7d78be9554a551`.
- The architecture audit workflow passed and published [the report artifact](https://github.com/jslegers/crossjs/actions/runs/53168278917/artifacts/18413231560).
- Initial report: **903** runtime/native source files; **493** classified by provisional rules; **406** unclassified; **242** vendor/provenance-review files; **0** upward dependency observations among currently classified modules.
- This is not a compliance claim: the mixed legacy `src/util/` tree and other modules remain unclassified. Static import edges do not prove runtime reachability.
- Full CI on the first PR head was cancelled before all Node matrix jobs completed (Node 18, 20 and 24 were cancelled); this is not a pass. A fresh exact-head run is required before the first draft is considered broadly validated.
- The auditor has since been extended to enumerate external package import edges (including optional peers and dev-dependency leakage); that refinement awaits its own CI result.


## ARCH-MIG-003 early findings

A separate [dependency internalization plan](DEPENDENCY-INTERNALIZATION-PLAN.md) records the first concrete production-boundary findings. In particular, root `package.json` includes `vendor/` in its published files allowlist, and `src/web/http-adapters.js` dynamically loads Undici 6.21.3 from `vendor/node_modules`. This is a confirmed policy blocker, not merely an unverified package candidate. The top-level vendor tree currently contains 336 tracked files and includes staging-only npm packages and research snapshots.

Do not remove `vendor/` from package publication until the Undici runtime path has been replaced by host-native capabilities or internalized under CrossJS ownership, all other runtime references are checked, and package tarball/consumer tests prove that the staging tree is unnecessary. The same audit identifies already-internalized GPU.js and IndexedDB implementations, internalized WebGPU/WebRTC wrappers with native binary providers, and a build-time Cesium glTF alias to a local compatibility subset.


## Refined ARCH-MIG-001 audit report

The report-only auditor now separates package import edges by source scope and records manually verified computed-loader mappings and build-time aliases. On PR head `e6301ff6f3842288efc5aa5b12720ad9b8236b09`, the dedicated architecture audit workflow passed (run [53171089614](https://github.com/jslegers/crossjs/actions/runs/53171089614)).

The refined report records 903 runtime/native source files, 493 provisionally classified, 406 unclassified, 242 vendor/provenance-review files, 7 cycles, 101 unresolved/computed loader sites and 612 edges touching unclassified modules. It reports no upward edges among currently classified modules, which is not a compliance claim. It also distinguishes 53 package-import edges from source under `src/`, 78 from top-level vendor staging and 50 from development/tooling paths. One manually verified computed runtime import from `src/web/http-adapters.js` into `vendor/node_modules/undici` is confirmed. See [Dependency internalization plan](DEPENDENCY-INTERNALIZATION-PLAN.md).

The next meaningful migration work is therefore not a wholesale directory move. It is the bottom-up module ownership inventory (ARCH-MIG-002) and a focused production dependency/vendor audit (ARCH-MIG-003), with particular attention to the Undici runtime path and the fact that `vendor/` is currently included in the package allowlist.


## RAPIDS-informed engineering and portability milestones

The detailed source-backed findings, trade-offs and limitations are recorded in [RAPIDS portability and engineering research](RAPIDS-PORTABILITY-AND-ENGINEERING-RESEARCH.md). These milestones extend the architecture migration; they do not authorize copying upstream code, adding native dependencies or promising ecosystem parity.

| ID | Milestone | Dependencies | Exit criteria |
|---|---|---|---|
| ENG-CI-001 | Reusable CI, dependency-complete gate and artifact provenance | ARCH-MIG-001, GRAPH-001 | Reusable workflow boundaries preserve the impact planner; a stable final gate runs after all mandatory jobs; dependency-closure validation proves all required jobs feed the gate; intentional skips are distinguished from failures/unexpected skips; cross-PR artifacts are pinned to exact source SHA/platform/toolchain/ABI/configuration; retries are bounded and transient-only; compiler caches have safe keys/trust boundaries; action refs are immutable and permissions least-privilege; failure-injection tests cover fail/cancel/skip/missing cases. |
| ENG-DOC-001 | Multi-language documentation extraction and evidence-linked publication | DOC-GOV-001, DOC-GOV-003, ARCH-CONTRACT-001 | Canonical contracts/registries remain authoritative; JS/TS, C/C++, Rust, WASM and schema extractors normalize into documented metadata; native API artifacts can be reused in site assembly; API/contract claims link to conformance tests and exact evidence; executable examples declare runtime/platform; link checks, PR previews, versioned publication and reproducible builds pass. Sphinx or another renderer remains presentation-only. |
| GPU-MEM-001 | RMM-informed provider-neutral memory-resource and execution-lifecycle contracts | ARCH-MIG-004/005/008, DATA-003, ML-001 | Specify allocation/resource, pools, alignment, ownership, lifetime, accounting and release; separate storage location from execution target; define JS, shared-memory, WASM, WebGPU and optional CUDA capabilities; specify synchronization/queue ordering/transfer/mapping/failure; forbid silent copies/readbacks/fallback; pure JS baseline works without CUDA; conformance covers lifetime, aliasing, alignment, exhaustion and ordering. |
| GPU-ALG-001 | Portable GPU algorithm feasibility: tree inference and image-processing primitives | GPU-MEM-001, ARCH-MIG-009/010/011 | Build an independent JS CPU reference for bounded decision-tree inference; define model import, missing/default branch, categorical split, feature ordering, precision and outputs; qualify WASM and optional WebGPU against shared differential fixtures; benchmark end-to-end including transfers and warmup; select GPU only when measured; separately study cuCIM-inspired algorithms versus codec/I/O complexity, licenses and provenance; baseline requires no CUDA/native provider. |

### Research-driven ecosystem contract refinements

- Preserve the normative six-layer order `env -> compat -> foundation -> domain -> interoperability -> ecosystems` and layerless `shared`. Hardware/runtime providers belong to env; formats, protocols, model and service translation belong to interoperability. These are logical ownership areas, not necessarily separate packages.
- Model ecosystem targets by public workflows and versioned sub-surfaces, not vendor equivalence or blanket parity. Keep geospatial server, desktop GIS and browser mapping profiles distinct; do not infer one from another or claim blanket parity.
- Decompose SciPy into bounded submodules/workflows. Keep PyTorch, TensorFlow/Keras, scikit-learn, JAX and TensorFlow.js distinct. Prioritize tensor/model interchange and bounded inference/preprocessing before broad training API parity.
- Track pandas, GeoPandas, Shapely, Rasterio and xarray as distinct data-model/workflow targets. Prioritize Arrow/Parquet interoperability before claiming Polars/DuckDB lazy-query semantics.
- Keep OpenLayers, MapLibre GL JS, deck.gl, Turf.js and D3-geo distinct. Track C++, Julia, Rust, R and Java first as reference/provider/interoperability ecosystems; promote only with demand and executable conformance evidence.
- Do not infer browser/WASM portability from a C++/Python API or a language binding. Separate algorithm portability from codecs, native I/O, host APIs, hardware execution and distribution constraints.

The Copilot review material recovered during this task is documented with explicit acceptance and caveats in the research document. The exact `drafts/session-33a1e866/ecosystem-contract/` directory was not present in the current branch tree or other repository branch at review time; the recovered pasted Markdown is related ecosystem-contract material but is not proven to be that exact session draft. A line-by-line review of the named folder remains pending until that folder is restored or supplied.


## PeculiarVentures ecosystem audit milestones

The organisation-wide repository census, recommendations, layer ownership, licensing and portability findings are recorded in [PeculiarVentures ecosystem audit](PECULIARVENTURES-ECOSYSTEM-AUDIT.md). Fifteen candidate compatibility profiles were added to `conformance/compatibility-targets.json`; these are behavioral targets, not approvals to import upstream source.

| ID | Milestone | Dependencies | Exit criteria |
|---|---|---|---|
| PV-BINARY-001 | Byte-stream and primitive codec conformance | ARCH-MIG-004/007/008 | Audit current CrossJS byte/stream primitives; compare ByteStream.js and @peculiar/utils; specify bounds, offsets, endianness, integer/BigInt, encoding, ownership, mutation and error semantics; implement pure-JS baseline; provenance/license-audit any source reuse. |
| PV-FONT-001 | TrueType font format feasibility and bounded implementation | PV-BINARY-001, ARCH-MIG-010 | Decide font support scope; define table profile and explicit exclusions; test malformed and valid fonts; implement independent parser/writer/subsetter for selected tables; deterministic round trips and resource limits. |
| PV-PDF-001 | PDF format scope and independent implementation feasibility | PV-BINARY-001, PV-PKI-001, PV-FONT-001, ARCH-MIG-010 | Separate inspect/parse/create/edit/repair/render/forms/sign/encrypt workflows; document PDF object/xref/stream/incremental update contracts; avoid AGPL-3.0 source reuse absent explicit legal approval; differential fixtures and adversarial input limits. |
| PV-PKI-001 | ASN.1, X.509 and PKI interoperability foundation | PV-BINARY-001, ARCH-MIG-010 | Define bounded BER/DER and canonical DER; implement selected ASN.1/X.509/CSR/CRL/CMS/OCSP/TSP profiles; separate parsing, signature verification, path building, trust and revocation; crypto via provider contracts; differential fixtures. |
| PV-CRYPTO-001 | WebCrypto compatibility and crypto provider conformance | ARCH-MIG-003/005/006 | Define WebCrypto-compatible public surface and provider capabilities; qualify browser and Node providers with algorithm/key/error vectors; treat @peculiar/webcrypto as research-only until independent review; custom crypto requires current vectors and security review. |
| PV-HARDWARE-001 | Optional PKCS#11, smart-card, HSM and local-service providers | PV-CRYPTO-001, PV-PKI-001, ARCH-MIG-005 | Define provider contracts; keep PKCS#11/PCSC/HID/USB/NFC/BLE/native addons/local agents in env; explicit session, consent, key-handle and failure semantics; no direct browser/WASM hardware claim; emulator and real-device qualification. |
| PV-CV-001 | GammaCV vision-kernel portability study | GPU-MEM-001, ARCH-MIG-009/010 | Select overlapping image kernels; define numerical tolerances; compare pure JS, WASM SIMD and optional WebGPU; benchmark end-to-end including transfers and warmup; no-GPU fallback and shader provenance. |

### Accepted design constraints from the audit

- Keep `shared` limited to small host-independent primitives; byte cursor and bitstream abstractions must not bypass existing foundation memory/stream contracts.
- Keep ASN.1, PDF, font, X.509, CMS, XMLDSIG, SSH, ACME, COSE/CBOR, Protobuf, PIV/SCP/CTAP and barcode wire formats in interoperability. Domain owns higher-level document/text/vision semantics only if those domains are explicitly accepted.
- WebCrypto and PKCS#11 familiar public surfaces may be compat facades; browser/Node crypto, native PKCS#11 modules, PC/SC, smart-card readers, Fortify/local agents and WebGL/WebGPU are env providers.
- Pure JavaScript remains the baseline for portable algorithms. WASM is optional and does not make crypto automatically secure or constant-time. Browser APIs cannot directly replace host HSM, PKCS#11 or smart-card access.
- No production external JS dependency. Any reused JS dependencies must be internalized with exact source provenance, notices, license and generated-code review.
- Peculiar PDF and ACME TypeScript source is AGPL-3.0; no source reuse without an explicit legal/product licensing decision. Standards-based independent implementations remain possible.
- Do not use the historical asmcrypto.js as the default cryptographic provider; prefer platform crypto APIs and independently audited providers.


## Physics as a first-class domain

Physics is an independent L3 domain capability. It is not owned by GIS, geometry or visualization. GIS can supply spatial reference frames, terrain and environmental data; visualization can display simulation snapshots and provide interaction; neither should define the physics model or own its clock/state.

The physics domain should be decomposed into independently specified capabilities: physical quantities and units; coordinate frames and time; kinematics and dynamics; 2D/3D rigid-body mechanics; particle systems; field/potential models; numerical ODE integration; and specialist fluid, continuum, FEM, granular and celestial models. These require distinct validation and must not be implied by generic mechanics support.

Keep rendering, scene graphs, user input, animation-frame scheduling, wall-clock timers, device APIs and acceleration providers outside physics semantics. A simulation must run headlessly. Rendering consumes snapshots/events; the scheduler advances an explicit simulation clock. Distinguish simulation time from wall-clock time and rendering cadence.

Matter.js is a strong behavioral reference for portable 2D rigid-body mechanics (MIT, package 0.20.0), including bodies/composites, polygon geometry, collision detection/resolution, contacts, friction/restitution, constraints, sleeping, raycasts and time scaling. It is not a general multiphysics engine or 3D solver. Reproduce selected observable behavior with CrossJS-owned internals; do not import it as a production dependency.

pSEngine is useful as a reference for educational simulation authoring and presentation workflows: time-stepped animation, canvas/p5.js drawing, mathematical notation and examples such as electric fields and solar-system motion. GitHub metadata and LICENSE say GPL-3.0 while package.json says MIT and README summarizes a permissive condition. Treat source as GPL-3.0 and do not reuse it until the rights holder resolves this conflict in writing. Its package metadata points at a legacy MecanicaScience URL, uses old webpack tooling, and latest observed commit is from 2022. Its README does not establish solver accuracy or general-purpose physics coverage. Reference-only, not a port target.

| ID | Milestone | Dependencies | Exit criteria |
|---|---|---|---|
| PHYS-001 | Physics domain contracts, solver taxonomy and engine conformance | ARCH-MIG-004, ARCH-MIG-008, ARCH-MIG-009 | Physics is independent L3 domain; units/dimensions, frames, simulation time, state, forces/fields, integration, constraints, collision/contact and solver capabilities are specified; model/render/scheduler/provider boundaries are explicit; Matter.js 2D rigid-body profile and pSEngine reference-only profile are bounded; deterministic pure-JS baselines and numerical fixtures exist; GIS/visualization composition is tested; license conflicts are resolved before any source reuse. |

Do not begin with a wholesale Matter.js port. First agree the physics contracts and target capability tiers, then implement a small independent pure-JS reference core and compare it with Matter.js on a bounded 2D rigid-body suite. Add WASM SIMD/WebGPU/native backends only after correctness, determinism and end-to-end performance have been measured.


## ARCH-MIG-015 — post-reconciliation technical remediation

This is a deliberately deferred milestone. It **does not block completion of ARCH-MIG-002, ARCH-MIG-003 or ARCH-MIG-004**. Those milestones must finish the evidence inventories and reconcile ownership first; ARCH-MIG-015 then turns the resulting findings into owned remediation work.

The current findings to carry forward include:

- **Undici:** unresolved/missing loader target in the Web Fetch adapter, with Node-version and fallback behavior requiring an explicit tested contract.
- **RealDOM:** production loading from vendor staging and its transitive `@webqit/observer` / `@webqit/util` closure; provenance completeness is not production-policy compliance.
- **Package publication:** `vendor/` is in the package allowlist. Verify a real lifecycle-aware `npm pack --dry-run --json` and consumer install before changing the allowlist; prove required generated/runtime assets remain available.
- **Reachability:** reconcile computed loaders and external package imports against exports and production entrypoints. Classify every remaining edge as production, build, test, development or unresolved with evidence.
- **Native/provider qualification:** document and test Dawn/WebGPU, WebRTC, Canvas/Cairo, WebGL/headless-gl, Wasmtime and related providers for source/binary provenance, licenses, integrity, platform/ABI support, optionality, capability detection, missing-provider behavior and fallback semantics.
- **Cross-layer contracts:** disposition the inventory findings around WASI secure randomness, memory availability during instantiation, clock IDs, filesystem stubs and runtime/declaration signature parity.
- **Validation independence:** ensure focused vendor/provenance tests run independently of unrelated documentation jobs; regenerate snapshots and retain exact-head evidence.

No source relocation, vendor deletion or behavior change is authorized by this milestone's creation. Each remediation requires an ARCH-MIG-004 ownership decision, a scoped change, regression evidence, and a facade/rollback plan where public behavior is affected. The milestone is a prerequisite for architecture enforcement and production closeout where its findings affect those gates.


## Owner-directed priority: finish the existing-codebase migration first

**Priority decision (2027-01-02):** The immediate engineering objective is to complete the migration of the existing CrossJS codebase into the approved six-layer architecture, not to expand new ecosystem/platform capabilities or pursue unrelated quality work. The integration lane remains the single shared branch `dev/architecture-audit-quality` and its sole open PR (#211).

### Work sequence

1. **ARCH-MIG-002 — finish evidence-backed ownership reconciliation.** Revalidate the per-file inventory against the current source tree; resolve every split, layerless composition root, generated sibling, native source/header and remaining low-confidence ownership record; ensure consumers, public exposure, host/platform, generation and provenance/license evidence are current. Explicit unresolved decisions are acceptable only when reasoned, owned and linked to follow-up work.
2. **ARCH-MIG-003 — finish the production dependency/provider boundary audit.** Reconcile JavaScript internalization and vendor staging, native-provider provenance and optionality, computed loaders, package imports and actual package publication/consumer evidence. Keep findings source-backed and distinguish verified behavior from static-scan limitations.
3. **ARCH-MIG-004 — reconcile the target module map and migration order.** Resolve one semantic owner per contract, legal dependency direction, facade/rollback strategy and move order. No physical source moves before this reconciliation is accepted.
4. **ARCH-MIG-005–012 — migrate incrementally through env, compat, shared, foundation, domain, interoperability and ecosystems**, updating facades, package exports and declarations continuously. Move small coherent slices with tests and reversible compatibility surfaces; do not perform wholesale directory moves.
5. **ARCH-MIG-013–014 — ratchet verified architecture rules and complete production qualification.** Enforcement and closeout follow actual migration evidence, not provisional path classification.

### Scope control while migration is the priority

- Pause new ecosystem research, speculative API expansion, broad performance work and unrelated architecture redesign unless a concrete migration dependency requires it.
- Keep ENG-CI-001 changes limited to correctness/reliability needed to obtain trustworthy migration validation. Do not spend the migration window on reusable-workflow extraction, generalized caching or unrelated CI features.
- Park MID-001 follow-on contract redesign once its current source/test reconciliation is preserved; reopen only where ARCH-MIG-004 demonstrates a concrete ownership conflict.
- Preserve the existing package API and behavior. No public breaking change, wholesale move, merge or release is implied by this priority decision.
- The current ownership inventory is not yet a completion certificate: its recorded source head is older than the current shared branch, but a commit comparison through the priority-decision head found no changes under `src/`, so the recorded source tree remains current. Per-file owner assignments remain provisional, and multi-layer/null target-layer rows require explicit reconciliation.

This priority decision supersedes the general sequencing in the engineering backlog until ARCH-MIG-014 is accepted or the owner changes direction.


### ARCH-MIG-002 evidence reconciliation — 2027-01-02

A commit comparison from the inventory's recorded `sourceHead` (`12463ad88770f554a336f72fbdff72610a8ce52d`) to shared-branch head `0662ef6af253b3c04efb59cef78491d070ecf10f` covered 47 commits and found **no changed paths under `src/`**. The inventory's source baseline therefore remains current for the present source tree; its age alone is not a reason to regenerate it. Subsequent commits in this priority update are documentation/registry-only.

The comparison exposed a stale summary in `conformance/module-architecture.json` and `docs/IMPLEMENTATION-INVENTORY.md`: the canonical `conformance/module-ownership-inventory.json` contains 1,229 tracked `src/` files, **991 runtime modules** (944 JS/TS and 47 native source/header files), and **238 supporting artifacts**. The summary had reported 993/946/47/232. Corrected the architecture registry and implementation-inventory documentation to match the actual arrays.

All 991 runtime rows have non-empty values for the five deeper evidence fields (consumers, public exposure, host/platform, provenance/license and generated-output relationship). The architecture registry's old 854/139 split was stale and has been corrected to 991/0 for field presence, explicitly not as a claim of equal evidence strength or finalized semantic ownership. All 991 runtime module ownership decisions remain provisional pending ARCH-MIG-004.

There are 41 rows with `targetLayer: null`; these are not 41 unowned modules. Their `targetOwnerDecision`/ `targetLayers` records describe multi-layer facade/provider splits, generated outputs or supporting/build metadata. Three additional rows are explicitly marked split or layerless composition roots. Reconciliation must inspect those semantic owner decisions and dependency edges rather than force every file into one layer. The root composition entry remains a cross-layer facade, not a semantic owner. No source move is authorized by this count correction.

### Source-baseline refresh — 2027-01-02

The ownership inventory is pinned to source commit `d106b42edf569dcc7730456e7225cc456a924eb9` / root tree `0f994ab2ba74c556d13cfef860a52b7711f0a886`. The current recursive `src/` tree contains 1,229 tracked files: 991 runtime modules (944 JS/TS and 47 native source/header files) plus 238 supporting artifacts. The API manifest was reclassified as build/test metadata after confirming its documentation/conformance consumers; 14 runtime files are now explicit layerless composition roots and 40 retain multi-layer ownership. The 991 runtime ownership decisions remain provisional until ARCH-MIG-004.


## Historical source-tree audit baseline

The exhaustive 2027-01-02 source-tree placement audit and immutable 991-module inventory snapshot are preserved in [ARCHITECTURE-MIGRATION-AUDIT-BASELINE.md](ARCHITECTURE-MIGRATION-AUDIT-BASELINE.md), [architecture-migration-dashboard.json](../conformance/architecture-migration-dashboard.json) and [the archived full inventory](../conformance/history/architecture-migration-inventory-2027-01-02.json). Future audits must add dated successor snapshots and must not overwrite this baseline.


## Top-level vendor runtime-use audit — 2027-01-02

The source and manifest audit found no direct production-library imports from the repository's top-level `vendor/` directory. The manifest does contain `usedBy` edges for several upstream packages, but those edges point to source-owned, internalized paths under `src/`, not to top-level vendor files. Examples include WebGPU, GPU.js and GPU mocks, IndexedDB, Bigeasy/Destructible/B-tree, RealDOM and its helper packages, WebRTC, and node-canvas.

The remaining cases are distinct:

- `node-addon-api` is build-time-only through the Canvas `binding.gyp`; it is not a runtime library dependency.
- `undici` is marked not used; the external runtime fallback was removed.
- `reflex-js`, `linked-dom`, and the staged numerical/geospatial packages have no library-component runtime `usedBy` edges.
- `js-pytorch` is source-staged but not integrated; its only recorded path is within its own top-level staging tree.
- The top-level `vendor/` directory is excluded from the package publication allowlist. The internalized source trees under `src/` remain subject to their own provenance, license and behavior audits.

## Vendor dependency internalization addendum — ARCH-MIG-015

The manifest confirms that vendor-origin dependencies remain active through source-owned, internalized paths under `src/`. This addendum makes complete internalization an explicit migration acceptance gate; it does not authorize direct imports from the top-level `vendor/` staging directory.

1. Every runtime-used vendor-origin package must resolve to an independently maintained, source-owned implementation or compatibility adapter under `src/`. Manifest `usedBy` edges must point to those internalized paths, never to top-level staging files.
2. No production runtime import may resolve through the top-level `vendor/` directory or a development-only staging copy. Architecture/import-graph CI must fail on such an edge.
3. Each internalized component must retain pinned source provenance, file/package license and attribution review, notices, source integrity evidence, observable-behavior tests and documented platform/fallback semantics. Compatibility is behavioral; upstream implementation code is not to be copied wholesale.
4. Build-time-only dependencies such as `node-addon-api` must remain outside the runtime dependency graph and be explicitly identified in build metadata.
5. Unintegrated staging packages such as `js-pytorch`, `reflex-js`, `linked-dom` and the staged numerical/geospatial packages remain excluded from package publication and must have no library-component runtime imports. Any future adoption requires a separately reviewed migration item with provenance, licensing, conformance and consumer evidence.
6. Package lifecycle/tarball and clean consumer-install tests must prove that top-level staging is excluded while all required internalized runtime assets are present.

**Current disposition:** the manifest's active package edges resolve to internalized `src/` paths; `node-addon-api` is build-time-only; `undici` is unused; staged/unintegrated packages remain excluded. No direct top-level vendor runtime import was found. ARCH-MIG-015 remains available to execute the remaining import-graph, license, platform and consumer qualification gates.


## Build-time documentation extraction boundary — ENG-DOC-001

Cross-language API extraction is a build-time documentation concern, not a new runtime architecture layer or production dependency. The extractor consumes checked-in declarations, headers, schemas and pinned toolchain outputs; it emits provenance-bearing machine-readable records and human-readable, versioned catalog publications.

The first implementation supports JavaScript/TypeScript declaration inventories, conservative C/C++ header scanning and Doxygen XML, rustdoc JSON, WebAssembly text (WAT), WIT, JSON Schema and Protocol Buffers. Rustdoc JSON and WebAssembly text must be generated from pinned toolchains and source revisions. No Rust or WebAssembly implementation source is currently present in the repository, so those adapters are fixture-tested until real inputs are added.

Every catalog record carries a source path, source version/kind, SHA-256 digest, symbol inventory, evidence links and an explicit license-review status. Records marked review-required are not license clearance and cannot be treated as approved for reuse. The catalog is explicitly not a compatibility guarantee, ABI proof or permission to reuse upstream implementation. CI validates deterministic output and publishes a pull-request preview artifact; immutable versioned Markdown is retained under `docs/api/<version>/`.

The extractor uses Node built-ins only. It must not add a production JavaScript dependency, alter runtime provider selection, or displace the pure-JavaScript semantic baseline. Native toolchains remain optional documentation/build inputs; missing toolchains or generated artifacts must be reported as unavailable evidence rather than silently treated as success.

**Priority directive (2027-01-02):** existing-codebase migration is the absolute highest-priority workstream. When a blocker is resolved, the next available agent immediately picks up the next unblocked migration item; no unrelated work takes precedence and no available migration capacity is left idle. Material progress, blockers, decisions, evidence and handoffs are recorded in-repository. The single shared development branch/PR and single-owner file boundaries remain mandatory. The read-only vendor/staging audit follows migration and TS-025 qualification; no vendor or dependency-policy changes precede its recorded findings. The canonical policy is `docs/DEVELOPMENT-FIRST-PROMOTION-POLICY.md`; the machine-readable directive and GOV-001 acceptance criteria are in `docs/ROADMAP-WORK-REGISTRY.json`.


## ARCH-MIG-007 execution record — 2027-01-02

The first shared-root slice is committed on `dev/architecture-audit-quality` at `07c87151e87f03824a7daddd70023152b7522a00`: generic collections now have a canonical implementation under `src/shared/collections.cjs` and generated ESM under `src/shared/collections.mjs`. The old `src/util/collections.cjs` and `.mjs` paths are compatibility facades. The generator mapping was extended; package exports and public declarations were not changed. Added direct shared/facade identity tests and updated the source-layout and shared-root contract documentation. The source inventory is refreshed to 1,241 tracked `src/` files, 1,003 runtime modules (956 JS/TS, 47 native) and 238 supporting artifacts. Dependency-graph, architecture, API and full exact-head CI evidence is still pending; this tranche is not yet marked complete.


## ARCH-MIG-017 — shared array utilities and ECMAScript compatibility boundary audit — 2027-01-02

**Disposition:** Read-only source/consumer audit complete; no runtime, generated, package or public declaration files changed. The follow-on implementation is separately tracked as ARCH-MIG-019 and is gated by ARCH-MIG-006 compatibility-layer work and ARCH-MIG-008 ownership/inventory reconciliation.

### Current source and consumer evidence

The current \`src/util/array.cjs\` is a 468-line, hand-maintained CommonJS module with generated ESM at \`src/util/array.mjs\`. It imports \`ArrayList\` from the legacy \`src/util/collections.cjs\` facade. Its responsibilities are mixed:

- **Generic/layerless helpers:** iterable grouping, zipping, aggregation, selection, movement/toggling, flattening, sorting, statistics, normalization/rescaling, array-like adapters, generic iteration/search, aligned x/y helpers, numeric comparator and the \`Arrays\` convenience class.
- **ECMAScript compatibility helpers:** \`arrayAt\`, \`arrayToReversed\`, \`arrayToSorted\`, \`arrayToSpliced\`, \`arrayWithIndex\`, classic Array prototype algorithms (\`forEach\`, \`map\`, \`some\`, \`every\`, \`indexOf\`, \`lastIndexOf\`, \`reduce\`, \`reduceRight\`, \`find\`, \`findIndex\`), classic static algorithms (\`from\`, \`of\`, \`isArray\`) and the non-enumerable \`__polyfillMethods\` registry.

The module is provisionally classified as a \`shared\` candidate in \`conformance/module-ownership-inventory.json\`, but the compatibility functions are language-semantic implementations and must not be moved into the layerless shared root. The comment “Shared classic Array prototype methods” means reused by multiple installers/facades; it must not be read as a \`shared\` architecture-layer classification.

\`src/web/array.js\` imports the combined \`src/util/array.mjs\` but re-exports only the ECMAScript compatibility helpers. This creates an unnecessary dependency on the mixed util module. The package exports \`./util/array\` and \`./util/arrays\` both point to the same CJS/ESM util module; \`./web/array\` points to the Web facade. The canonical util aggregate includes the \`array\` module and \`conformance\` export map routes generic and compatibility names through it. These public routes and declarations must remain unchanged.

The ECMAScript layer already has independent modules for \`Array.prototype.at\`, \`toReversed\`, \`toSorted\`, \`toSpliced\`, \`with\`, and classic methods under \`src/es/array-*.cjs/.mjs\`. \`scripts/generate-esm.cjs\` generates ESM for all \`src/es/*.cjs\` modules and uses an explicit export mapping for \`src/util/array.cjs\`. \`test/node/es-array-standalone.test.mjs\` asserts that standalone ES shims do not import the general array utility. Keep that independence invariant.

Relevant existing tests:
- \`test/util/arrays.test.mjs\` — generic \`Arrays\`, iterable helpers and x/y helpers.
- \`test/util/array-ml-dojo.test.mjs\` — generic statistics, normalization, array-like adapters and aligned x/y helpers.
- \`test/util/array-es-implementations.test.mjs\` — non-mutating Array proposal methods, classic Array method semantics, ES installer behavior, and Web/util facade identity.
- \`test/node/es-array-standalone.test.mjs\` — standalone ES shim isolation and installer behavior.

### Source-backed design finding

The compatibility algorithms are implemented twice: once in \`src/util/array.cjs\` and again in the standalone \`src/es/array-*.cjs\` modules. They are not guaranteed to be identical. One concrete divergence is \`arrayClassicStaticMethods.isArray\` in the util module, which uses \`Object.prototype.toString\`, while \`src/es/array-classic.cjs\` prefers the native \`Array.isArray\` operation and only uses the tag fallback when unavailable. The existing compatibility test does not cover a spoofed \`Symbol.toStringTag\` object. The current test label “shared Array algorithms implement non-mutating proposal methods” also conflates reusable code with the architectural shared layer.

### Recommended staged ownership split

1. Move generic iterable/statistical/array helpers and \`Arrays\` into a canonical \`src/shared/array.cjs\` implementation. It must import \`ArrayList\` directly from \`src/shared/collections.cjs\`, never through the legacy util facade. Generate \`src/shared/array.mjs\` with the repository generator.
2. Centralize the reusable ECMAScript helper surface behind a compatibility-owned aggregator under \`src/compat/ecmascript/array.cjs\`. Reuse the already-tested standalone \`src/es/array-*.cjs\` implementations rather than creating a third implementation. Generate the ESM companion and preserve the standalone shim modules' no-util-import rule.
3. Retain \`src/util/array.cjs/.mjs\` as the existing public compatibility/composition facade. It re-exports the generic shared helpers and compatibility helpers without changing \`./util/array\`, \`./util/arrays\`, the aggregate util namespace, declarations or observable behavior. Preserve the CJS default object's non-enumerable \`__polyfillMethods\` property; it must not become a new named ESM export.
4. Change \`src/web/array.js\` to consume the compatibility-owned array aggregator directly; it should not import the generic util facade for compatibility-only exports.
5. Update the module ownership inventory and dependency-edge audit after ARCH-MIG-008 releases those files. Classify \`src/shared/array\` as shared, the compatibility aggregator as compat, and the util facade as a deliberate composition/compatibility facade with exact source/target owner-pair edges. Do not use blanket multi-owner exceptions.
6. Keep package export paths and declaration surfaces unchanged. Update the explicit generator export list and add tests for CJS/ESM identity, util/Web compatibility facade identity, \`__polyfillMethods\`, the \`Array.isArray\` spoofing edge, and the standalone shim no-util-import invariant.

### Implementation gate and acceptance

ARCH-MIG-019 owns the source extraction and tests. It depends on ARCH-MIG-006 (compatibility target directory/ownership coordination), ARCH-MIG-008 (module ownership inventory and dependency-edge reconciliation), and completion of this audit. No source move or generated-file edit is authorized by ARCH-MIG-017. The implementation must preserve all existing public exports, package subpaths, CJS/ESM behavior, Web facade identity and standalone ES shim independence; exact-head API, generated-file, dependency-graph and full CI evidence are required before closing the follow-on item.


## ARCH-MIG-020 — secure random helper test-first boundary — 2027-01-02

\`src/util/random.cjs\` mixes two responsibilities in a small public module:

- \`customRandom(randomBytes, alphabet, size)\` is host-neutral and receives its entropy source as an injected function. It performs rejection sampling over an arbitrary byte source.
- \`secureBytes\` selects Web Crypto or Node crypto; \`customAlphabet\` and \`nanoid\` bind the generic generator to this host-provided entropy source.

The current module imports \`secureRandomBytes\` from \`src/util/crypto.cjs\` and falls back to \`node:crypto.randomBytes\`. Its generated ESM companion is \`src/util/random.mjs\`. The module is recorded as a shared/environment split in the ownership inventory. Existing \`test/util/crypto.test.mjs\` covers the crypto provider and \`secureRandomBytes\`, but there was no dedicated test for the public random/nanoid utility API.

Added \`test/util/random.test.mjs\`, automatically discovered by \`scripts/run-util-tests.cjs\`, with deterministic coverage for:
- injected byte-source output and rejection of out-of-range alphabet samples;
- provider, alphabet and output-size validation;
- \`secureBytes\` output length/type using the host secure provider;
- \`customAlphabet\` and \`nanoid\` alphabet/size constraints;
- CommonJS/ESM parity for the default alphabet and deterministic \`customRandom\`.

The test-first slice was followed by ARCH-MIG-021, which extracted the injected-byte algorithm and `DEFAULT_ALPHABET` into `src/shared/random.cjs` with a generated `src/shared/random.mjs`. `src/util/random.cjs` and its generated Node ESM companion now retain the public API while delegating identifier shaping to shared and secure entropy acquisition to the host/provider boundary. `src/util/random-browser.mjs` now imports the same shared algorithm and retains Web Crypto-only entropy. Existing `./util/random` Node require/import and browser conditions, aggregate exports and declarations remain unchanged. `test/util/random.test.mjs` now verifies deterministic parity across shared, Node and browser implementations. Exact-head generator, runtime, dependency-graph and full CI qualification remain pending.

## ARCH-MIG-021 — shared random identifier extraction — 2027-01-02

**Disposition:** Staged source extraction preserving the existing public util facade and host-specific entropy behavior.

- Added `src/shared/random.cjs` as the canonical host-neutral owner of `DEFAULT_ALPHABET` and `customRandom`. It accepts an injected byte source and contains no provider, Node, browser or other layer imports.
- Added the generated `src/shared/random.mjs` mapping to `scripts/generate-esm.cjs`.
- Updated `src/util/random.cjs` to import the shared primitives while retaining `secureBytes`, `customAlphabet` and `nanoid`; the generated Node ESM companion follows the same split.
- Updated the browser-specific `src/util/random-browser.mjs` to reuse shared shaping while keeping secure entropy acquisition in the Web Crypto provider path. No Node crypto fallback was introduced in the browser module.
- Extended `test/util/random.test.mjs` with deterministic shared/Node/browser parity assertions. Existing package export routes and aggregate util API remain unchanged.
- Reconciled the per-file ownership records for the new shared modules and updated util facade/provider records in `conformance/module-ownership-inventory.json`. The inventory's original source-head baseline is retained; the incremental reconciliation is explicitly recorded pending a full inventory refresh.
- Updated `docs/ARCHITECTURE-MODULE-MAP.md` and this migration plan. No external dependencies or package exports changed.

**Validation note:** the first exact-head documentation test exposed a browser ESM top-level binding collision because the browser facade imported named shared exports and re-exported identically named bindings. The facade now imports the shared default object and destructures it inside its wrapper; the failure was limited to module parsing and did not indicate a random-algorithm mismatch. A fresh exact-head run is pending.

**Verified evidence:** architecture layer audit passed on source-equivalent head `a0790b0c589d3fe6c631c0f2e86733599d25f285` (run `53326176999`): 1,064 runtime source files, 0 unclassified, 0 upward dependencies, 0 shared-layer violations, 0 ambiguous ownership edges and 0 stale edge overrides. Documentation architecture integrity passed (run `53326176833`). API accuracy passed (run `53326176886`), including generated API documentation, API tests, and Chromium, Firefox and WebKit browser-conditioned export probes. The subsequent head `a9916f5e3db0cc35a998be44baae157bff4a106d` changed only the CI failure queue, not the random implementation or its tests.

**Remaining qualification:** full CI run `53326176872` was cancelled when the workflow bot committed failure-queue records; the bot-authored head's replacement checks were marked `action_required` without jobs. Trigger a fresh full CI on a repository-authored commit or approved rerun, then close the milestone only if it passes. The ESM generator check and focused random tests are included in that full CI gate. Do not mark this milestone done until the generated ESM blob matches the generator output, the shared module has no layer/provider imports, the browser path remains free of Node crypto, and all affected exact-head checks pass.



## ARCH-MIG-022 — portable I/O responsibility boundary audit — 2027-01-02

**Disposition:** Read-only source/consumer/test audit. The 685-line \`src/util/io/portable.cjs\` combines several responsibilities already recorded as a shared/interoperability split in the module ownership inventory. No runtime or generated source is changed by this audit.

### Current implementation surface

The module imports only byte conversion/concatenation and \`ParseError\`, but it combines:

- UTF-8 encode/decode and JSON serialization/deserialization;
- CSV delimiter detection, parsing, typing and serialization;
- byte-source iteration/collection, URL/Response/Blob/ReadableStream/async-iterable support, fetch and abort forwarding;
- JSON/CSV load/save convenience functions;
- gzip/zlib/deflate/Brotli/Zstd provider selection, CompressionStream/DecompressionStream integration, and native Snappy/LZ4 decoding;
- an injected filesystem adapter exposing byte/text/JSON/CSV read/write methods.

The current module is public through the util I/O aggregation and is consumed by \`src/util/io/index.cjs/.mjs\`. \`src/util/io/zip.cjs\` imports compression helpers from the portable module. The generator has explicit mappings for \`util/io/portable\` and \`util/io/index\`; package/API aggregation and declarations must remain stable.

### Current tests and evidence

- \`test/util/io.test.mjs\`: UTF-8, JSON, copied byte writes, and CJS/ESM/package subpath parity.
- \`test/util/io-csv.test.mjs\`: delimiter detection, quoted/newline parsing, dynamic typing, and CSV serialization.
- \`test/util/io-streams.test.mjs\`: byte source forms, collection limits, abort behavior, injected fetch, loaders, native compression streams, Snappy/LZ4, codec aliases and injected CompressionStream.
- \`test/util/io-adapter.test.mjs\`: injected filesystem contract and frozen adapter behavior.
- \`src/util/io/zip.cjs\`: ZIP format implementation reuses portable compression/decompression.
- Module ownership record: \`src/util/io/portable.cjs\` has \`targetLayers: ["shared","interoperability"]\`, no single target layer, and a medium-confidence split decision.

### Boundary findings and proposed staged decomposition

1. **Interoperability-owned codecs:** JSON/CSV serialization semantics, CSV typing/quoting, compression format identification, Snappy/LZ4 decoding, and ZIP/BZip2/glTF adapters are format/representation contracts. They should not become generic shared-root semantics.
2. **Environment-owned byte transport:** Fetch/Response/Blob/ReadableStream integration, CompressionStream/DecompressionStream selection, Node zlib fallback, and injected filesystem binding are host/provider capabilities. Provider absence and injected-realm behavior must remain explicit; an injected global must not silently fall back to host Node codecs.
3. **Shared byte primitives:** keep byte-span normalization and concatenation in the existing shared byte module. Do not duplicate those helpers in the I/O adapters.
4. **Public util I/O facade:** retain \`src/util/io/index.cjs/.mjs\` and existing public I/O names. A compatibility/composition facade may aggregate format codecs and environment transport, but should not own codec or host-provider semantics.
5. **Zip dependency:** after the split, ZIP must depend on the canonical compression interop/provider boundary, not on the broad public portable util facade. Preserve exact compressed-format, output-limit and error behavior.
6. **Testing:** retain the existing four test families and add boundary tests for injected global/provider isolation, absent host codecs, format detection, byte limits, abort propagation, and CJS/ESM/public aggregation identity. Full CI and API/declaration evidence are required.

The recommended implementation is staged rather than a flag-day rewrite: extract compression/provider selection and byte transport boundaries first; separate JSON/CSV codecs only where a clear consumer contract exists; keep the public facade stable throughout. The module's current size alone is not a reason to split every function into a separate file.

### Implementation gate

ARCH-MIG-023 is the follow-on implementation item. It depends on ARCH-MIG-008 (ownership inventory and generator scope), ARCH-MIG-010 (interoperability adapter boundary) and completion of this audit. No source relocation or provider contract change is authorized by ARCH-MIG-022. Preserve public I/O exports, CJS/ESM parity, injected-provider behavior and existing ZIP/CSV/JSON/compression semantics; record exact-head dependency graph, API and full CI evidence before closeout.
