# CrossJS layered architecture migration plan

**Status:** Active incremental plan. See the [core architecture](CORE-ARCHITECTURE.md), [human–AI delivery protocol](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md) and [machine-readable milestones](../conformance/architecture-migration-plan.json).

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
| ARCH-MIG-011 | Establish L5 `ecosystems` | 004, 006, 009, 010 | Selected NumPy, pandas, PyTorch, Transformers.js, CesiumJS, LuciadRIA APIs map to domain contracts with versioned evidence-bounded profiles. |
| ARCH-MIG-012 | Preserve package exports and declarations continuously | Incremental across 005–011 | Existing exports/conditions remain valid or have approved migration; CJS/ESM/browser/Node/worker/type tests pass. |
| ARCH-MIG-013 | Ratchet architecture/dependency enforcement | 001–004, 012 | Verified layer/shared/cycle/platform/vendor/JS-dependency/provider rules become blocking only after report-only findings and false positives are understood; exceptions narrow, owned and expiring. |
| ARCH-MIG-014 | Production qualification and closeout | 002–013 | Exact-head tests, compatibility, performance, security, licensing, platform, docs and independent review complete; no unresolved critical/high findings; human and AI agree production-ready. |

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
