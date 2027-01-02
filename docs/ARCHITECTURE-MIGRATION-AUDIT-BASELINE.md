# CrossJS architecture migration audit — immutable baseline

**Audit date:** 2027-01-02  
**Repository:** [`jslegers/crossjs`](https://github.com/jslegers/crossjs)  
**Branch:** [`dev/architecture-audit-quality`](https://github.com/jslegers/crossjs/tree/dev/architecture-audit-quality)  
**Branch head:** `3c3f2c3fdcc5cc51b3bfac037ddb1421c77d26b7`  
**Source inventory commit:** `d106b42edf569dcc7730456e7225cc456a924eb9`  
**Source tree SHA:** `0f994ab2ba74c556d13cfef860a52b7711f0a886`  
**Inventory blob SHA:** `11fec114b0b025747f4d51c579d9ac80ae56bd1e`  
**Status:** Historical, report-only baseline. Retain after migration; never treat it as current state once superseded.

This record preserves the source-tree audit, ownership/placement findings, provider/package evidence, open blockers and migration order. The complete per-module evidence is preserved in [the immutable inventory snapshot](../conformance/history/architecture-migration-inventory-2027-01-02.json); the machine-readable dashboard is [architecture-migration-dashboard.json](../conformance/architecture-migration-dashboard.json). Future work must add dated successor snapshots rather than overwrite this baseline.

## 1. Scope, baseline and denominator reconciliation

The normative ordered architecture is `env → compat → foundation → domain → interoperability → ecosystems`. `shared` is a separate layerless root: it must import no layer and assume no host runtime.

The inventory source is pinned to `d106b42edf569dcc7730456e7225cc456a924eb9`, tree `0f994ab2ba74c556d13cfef860a52b7711f0a886`. The shared branch head is `3c3f2c3fdcc5cc51b3bfac037ddb1421c77d26b7`. The 61-commit compare between those refs contains no `src/` path changes; the recursive Git tree at the branch head still has 1229 tracked `src/` blobs. The inventory remains representative of the current source layout at this branch head, although docs, CI and provenance metadata have advanced.

| Measure | Count | Interpretation |
|---|---:|---|
| Tracked files under `src/` | 1229 | Includes runtime code and supporting artifacts |
| Recursive raw runtime/native scan | 992 | Counts one type-only TS file as runtime |
| Canonical inventory runtime modules | 991 | Dashboard denominator |
| JS/TS runtime modules | 944 | Runtime JS/TS |
| Native modules | 47 | Native implementation/header files |
| Supporting artifacts | 238 | Declarations, tests/build metadata, licenses, schemas, docs |

The raw scan counted `src/web/polyfills/urlpattern/url-pattern.interfaces.ts` as runtime. It has no runtime value exports and is erased by the build, so the inventory reclassifies it as type-only supporting source. That explains 992 raw runtime/native files versus 991 canonical module rows, and 237 versus 238 supporting artifacts. Do not silently conflate these denominators.

## 2. Executive dashboard

| Measure | Baseline |
|---|---:|
| Runtime modules with explicit provisional owner or explicit composition-root disposition | 991 / 991 |
| Single-layer modules | 937 |
| Multi-owner modules | 40 |
| Layerless composition roots | 14 |
| Canonical target layer roots physically present | 0 / 6 |
| Runtime modules verified physically relocated | 0 |
| Ecosystem-owned runtime modules | 0 |

Ownership classification is not physical migration. The inventory status distribution is {"reviewed-provisional-sample":988,"reviewed-provisional-split-or-composition-root":3}; semantic ownership remains provisional until ARCH-MIG-004.

### Target ownership memberships

Counts are memberships, not unique modules. Multi-owner modules count in every assigned layer.

| Target | Memberships |
|---|---:|
| env | 229 |
| compat | 239 |
| foundation | 20 |
| domain | 37 |
| interoperability | 251 |
| ecosystems | 0 |
| shared | 244 |
| **Total memberships including shared** | **1020** |

### Legacy source-root distribution

| Current root | Runtime modules | Target-layer memberships in that root |
|---|---:|---|
| `src/earth/` | 7 | env 2; domain 2; interoperability 5 |
| `src/es/` | 37 | compat 37 |
| `src/index.cjs/` | 1 | composition root |
| `src/node/` | 243 | env 120; compat 131 |
| `src/util/` | 374 | env 23; foundation 19; domain 26; interoperability 176; shared 127 |
| `src/web/` | 329 | env 84; compat 71; foundation 1; domain 9; interoperability 70; shared 117 |

No canonical `src/env/`, `src/compat/`, `src/foundation/`, `src/domain/`, `src/interoperability/` or `src/ecosystems/` root exists. Existing `src/es/`, `src/node/`, `src/web/`, `src/util/` and `src/earth/` are legacy physical placement, not normative ownership boundaries.

## 3. Layer-by-layer placement and blockers

### L0 — env (229 memberships)
Owns host/runtime detection, OS/architecture and hardware access, native addons/binaries, host APIs, clocks, entropy, filesystem/network/worker/graphics providers, lifecycle and unavailable behavior. Current memberships are spread across `src/node/` 120, `src/web/` 84, `src/util/` 23 and `src/earth/` 2. Examples: native Node built-ins, Node Canvas C++, WebRTC, Dawn/WebGPU, WebGL/headless-gl, crypto and filesystem provider resolution. Ownership is identified, but exact absent-path behavior, provider matrix, ABI/driver/shared-library closure and platform builds remain gates. Providers must not own domain semantics.

### L1 — compat (239 memberships)
Owns language/platform API surfaces, explicit compatibility subsets, observable behavior, versioned fallbacks and unavailable methods. Current memberships: `src/es/` 37, `src/node/` 131, `src/web/` 71. The ECMAScript compatibility family is the cleanest conceptual grouping; Node/Web mix compatibility with host providers. Preserve export maps, declarations, CJS/ESM identity and runtime conditions. No blanket Node/Web parity is implied.

### Layerless — shared (244 memberships)
Owns host-neutral generic primitives. Current memberships: `src/util/` 127 and `src/web/` 117. Examples: array, async, bytes, strings, collections and functional helpers. Blockers: prove zero layer imports; split mixed helpers such as deterministic PRNG vs secure entropy and portable byte/text primitives vs format codecs. Shared is not a generic dumping ground.

### L2 — foundation (20 memberships)
Owns domain-neutral types, errors, dtype metadata, memory/storage contracts, lifecycle, collections and capabilities. Current memberships: `src/util/` 19, `src/web/` 1. Candidate families include dtype, storage, primitives and runtime feature/capability registry contracts. Blockers: final ownership and edge validation; logical dtype must remain distinct from physical storage; storage location distinct from execution target; split foundation contract from env loader in feature-loader/compute-registry families; preserve ESM generation.

### L3 — domain (37 memberships)
Owns canonical CrossJS numerical, array, table, tensor, geometry, geospatial and spatial semantics. Current memberships: `src/util/` 26, `src/web/` 9, `src/earth/` 2. Examples: NDArray, columns, Series, Table, Tensor, geodesy and spatial indexes. Blockers: one semantic owner per contract; lower-layer-only dependencies; reconcile dtype, shape/indexing, memory ownership, null/missing and data-frame semantics; no provider policy or duplicate format semantics.

### L4 — interoperability (251 memberships)
Owns format, protocol, model, service and external-runtime translation to/from canonical CrossJS contracts. Current memberships: `src/util/` 176, `src/web/` 70, `src/earth/` 5. Examples: glTF, Protocol Buffers, compression, Arrow-facing translation and OGC 3D Tiles. Blockers: large mixed vendor/generated surface; complete provenance and generated-source relationships; use canonical domain contracts; record lossy conversion, precision, copy and resource ownership.

### L5 — ecosystems (0 memberships)
No runtime modules are assigned. This is intentional. Do not create placeholder modules. Introduce only concrete, approved, versioned compatibility profiles mapped to CrossJS domain contracts. Interoperability formats are not ecosystem APIs.

## 4. All multi-owner modules requiring decomposition or facade rationale

The 40 following records require single-responsibility implementations or an explicit accepted facade/exception. Ownership labels remain provisional until dependency-edge validation.

1. `src/earth/index.cjs` — **domain + env**. Split: domain-facing EARTH facade; environment-owned capability detection and provider selection.
2. `src/earth/index.mjs` — **domain + env**. Split: domain-facing EARTH facade; Node module-system compatibility bridge.
3. `src/node/cluster.cjs` — **compat + env**. compat over env process/cluster provider.
4. `src/node/console.cjs` — **compat + env**. compat facade over env host console.
5. `src/node/constants.cjs` — **compat + env**. compat facade over env Node constants.
6. `src/node/dgram.cjs` — **compat + env**. compat public Node API surfaces over env native providers.
7. `src/node/http.cjs` — **compat + env**. compat surface delegated to env native Node provider.
8. `src/node/net.cjs` — **compat + env**. compat surface delegated to env native Node provider.
9. `src/node/stream.cjs` — **compat + env**. compat surface delegated to env native Node provider.
10. `src/node/wasi.cjs` — **compat + env**. compat Node API passthrough to env Node WASI provider.
11. `src/util/io/portable.cjs` — **shared + interoperability**. Split: interoperability format codecs, shared byte/text primitives.
12. `src/util/ml/compute.cjs` — **foundation + domain + env**. Split: foundation contracts, env providers, domain operation meaning.
13. `src/util/random.cjs` — **shared + env**. Split: shared deterministic helpers, env secure entropy.
14. `src/util/random.mjs` — **shared + env**. Split: shared deterministic helpers, env secure entropy.
15. `src/util/runtime/feature-loader.cjs` — **foundation + env**. Split: foundation capability/feature contract, env loading mechanism.
16. `src/web/abort.js` — **compat + env**. compat, with timer/realm facilities in env.
17. `src/web/array.js` — **shared + compat**. compat facade over generic shared algorithms.
18. `src/web/base64.js` — **shared + compat**. compat over shared byte primitives.
19. `src/web/broadcast-channel.js` — **compat + env**. compat subset; any cross-process transport belongs in env.
20. `src/web/cache.js` — **compat + env**. compat adapter over an env CacheStorage provider.
21. `src/web/eventsource.js` — **compat + env**. compat EventSource behavior over env Fetch, abort and timer providers.
22. `src/web/fetch-http.js` — **compat + env**. Split: compat Fetch-facing facade, env runtime/provider resolution.
23. `src/web/fetch.js` — **compat + env**. compat facade over env Fetch provider.
24. `src/web/indexeddb.js` — **compat + env**. compat API behavior over env persistence providers.
25. `src/web/locks.js` — **compat + env**. compat subset; cross-context coordination requires env provider.
26. `src/web/message-channel.js` — **compat + env**. compat subset over same-realm scheduling; native cross-context transport in env.
27. `src/web/performance-api.js` — **compat + env**. compat subset over env clock.
28. `src/web/permissions-stub.js` — **compat + env**. compat explicit stubs; actual permissions/UI in env.
29. `src/web/platform.js` — **compat + env**. env bootstrap/orchestration candidate with compat facade dependencies.
30. `src/web/queue-microtask.js` — **compat + env**. compat facade over env scheduler primitives.
31. `src/web/storage-persist.js` — **shared + compat + env**. Split: compat Storage surface, env Node filesystem provider, shared write-queue primitive.
32. `src/web/storage.js` — **compat + env**. Split: compat Storage adapter, env storage provider.
33. `src/web/structured-clone.js` — **compat + env**. compat facade over env native structured-clone provider.
34. `src/web/wasm.js` — **compat + interoperability + env**. Split: compat WebAssembly API facade, interop WASI subset, env host engine and host capabilities.
35. `src/web/wasmtime-bridge.js` — **interoperability + env**. interop adapter over env host WebAssembly and optional native Wasmtime runtime.
36. `src/web/webcrypto.js` — **compat + env**. Split: compat API facade, env crypto providers.
37. `src/web/webgl.js` — **compat + env**. Split: compat WebGL context-resolution facade, env browser and optional Node headless-GL providers.
38. `src/web/webgpu.js` — **compat + env**. Split: compat WebGPU facade, env browser-native and packaged Node Dawn providers.
39. `src/web/worker-node.js` — **compat + env**. Split: compat Worker-style adapter, env Node worker_threads provider.
40. `src/web/xhr.js` — **compat + env**. compat XMLHttpRequest subset over env Fetch provider.

## 5. Layerless composition roots — preserve, do not force into a layer

These 14 modules are public aggregates, generated export maps or composition-only loaders. They are not semantic owners.

- `src/index.cjs` — Root CommonJS CrossJS package composition root. Exposes feature detection, explicit installation, capability reporting and feature-group orchestration by composing the feature registry/runtime and domain-specific compatibility modules; it is not the semantic owner of those feature contracts.
- `src/util/index-browser.mjs` — Generated browser-conditioned ESM public utility namespace; composes browser-safe implementations across layers and has no single semantic owner.
- `src/util/index.cjs` — Public CommonJS utility namespace and export-map dispatcher. It composes utilities from multiple semantic layers and is a layerless composition root, not the owner of the exported contracts.
- `src/util/index.mjs` — Generated ESM public utility namespace; inherits the layerless composition-root role of src/util/index.cjs and is not an independent implementation.
- `src/util/io/index.cjs` — Public util.io aggregation entry that composes serialization, ZIP, Bzip2 and glTF interoperability helpers; it owns no format semantics.
- `src/util/io/index.mjs` — Generated ESM companion of src/util/io/index.cjs; inherits its layerless composition-root role.
- `src/util/lazy.mjs` — Lazy utility module dispatcher that composes modules across semantic layers; loading mechanics do not confer ownership of the loaded contracts.
- `src/util/ml/index.cjs` — Public util.ml aggregation entry composing domain numerical helpers, interoperability tensor compatibility, metrics, CrossJS Tensor and compute registry; no single semantic owner.
- `src/util/ml/index.mjs` — ESM public util.ml aggregation entry; composes domain and interoperability contracts and has no single semantic owner.
- `src/util/runtime/feature-loaders.mjs` — Composition-only lazy loader table for feature groups. Capability contracts remain in foundation, host providers in env, and each loaded feature retains its own semantic owner.
- `src/web/browser-apis.js` — Browser-facing aggregation facade that re-exports Web compatibility, foundation and interoperability modules; layerless composition root.
- `src/web/edge/worker.mjs` — Edge Worker smoke entry that composes Web compatibility installers and host capability reporting; not a provider implementation or semantic owner.
- `src/web/index.cjs` — CommonJS bridge to the ESM Web API aggregate; a public composition entrypoint, not an interoperability semantic owner.
- `src/web/index.mjs` — Canonical ESM Web API aggregate over browser-apis.js; a public composition entrypoint, not a single-layer implementation.

## 6. Reconciled top-down / bottom-up conflicts

- **node-prefix-vs-host-modules** — Module-level source evidence overrides the provisional prefix rule: Node built-in passthroughs and native providers are env; portable Node API facades are compat; selected utility modules are shared. Keep compat-node as a fallback only for unreviewed future files.
- **web-prefix-vs-provider-and-interop-modules** — Module-level evidence splits Web compatibility semantics, Node/edge providers, CJS/ESM interop bridges, RealDOM domain implementation and Web foundation aggregators. The prefix rule is not an authoritative owner for reviewed modules.
- **legacy-util-mixed-root** — Bottom-up module records now assign utility primitives, runtime foundation, ML/spatial semantics, I/O/protobuf interop and host providers individually. No single src/util owner is inferred.
- **realdom-source-vs-web-facade** — RealDOM DOM semantics are domain; observer and util dependencies are shared. src/web/dom-realtime.js remains a separate interop adapter.
- **webrtc-provider-vs-web-facade** — Pinned Node/libdatachannel implementation is an env provider; src/web/webrtc.js is the separate browser-native-first interop facade.
- **canvas-software-vs-native-provider** — First-party software Canvas subset and color/PNG helpers are compat; node-canvas bindings and native addon loader are env; src/web/canvas.js selects providers.
- **ml-domain-vs-tensor-upstream** — CrossJS Tensor/compute/metrics facades are domain; selected TensorFlow.js tensor operations and their generated bundles are interop.
- **protobufjs-and-gltf-interop** — Protocol Buffers and glTF format readers/types are interop contracts; their upstream source and licenses remain explicitly recorded.

Module-level source evidence overrides legacy directory-prefix rules. In particular, `src/util/` is mixed and must never be moved as a directory; `src/node/` and `src/web/` mix compat and env; RealDOM DOM semantics are domain while observer/util closure is shared; WebRTC upstream native source is env while its browser-native-first facade is a distinct adapter.

## 7. ARCH-MIG-003 — provider and packaging evidence

### Improvements already present
- Undici 6.21.3 external runtime fallback removed; literal scan has zero vendor runtime references and zero broken vendor targets.
- Top-level `vendor/` excluded from root package `files` allowlist; verifier rejects any `vendor/` path in package tarball.
- GPU.js 2.24.2 internalized with exact upstream tag/commit/blob and full MIT license.
- IndexedDB implementation internalized with local BigEasy support; no external indexeddb peer.
- RealDOM runtime closure copied under `src/web/vendor/@webqit` with licenses and upstream integrity metadata; staging copy excluded.
- WebRTC pinned to `ddb7a263b5e480dcc7f86f2aacb2689f0c37c535`, MPL-2.0, Node-API v8 and eight target archive hashes/sizes.
- Dawn/node-webgpu pinned to `9e52a4b5eefbc08188fe4b7f9d96d2dd7040e513`, five target binary hashes/sizes, MIT package metadata and separate BSD-3-Clause Dawn notice.
- node-canvas 3.2.5 pinned to `6a78c3b3b21393cb3c03e9e2350138908a12424b`, MIT, optional source build, system-library list and SoftwareCanvas fallback.

### Remaining provider/provenance gaps
- WebRTC: platform runtime requirements and transitive shared-library closure are not structured; eight targets need exact-head all-target integrity/availability checks.
- Dawn/WebGPU: ABI is null; platform/driver/runtime requirements are not structured; node-webgpu package metadata says MIT but tagged source has no standalone MIT LICENSE; Dawn BSD notice is retained separately; runtime/driver qualification remains.
- Canvas: status remains `unqualified`; no qualified platforms or binary assets; source build uses Cairo/Pango/FreeType/libpng and optional codec/vector libraries; minimum versions, runtime linkage, exact N-API target and platform matrix are unestablished.
- WebGL `gl`: optional dynamic import candidate with no root optional peer declaration; package identity/license/engine range and no-provider behavior require a policy decision.
- Wasmtime `wasmtime` and `@bytecodealliance/wasmtime`: dynamic import candidates lack verified identity/version/license and root optional peer declarations; decide supported native provider vs injected-only capability, otherwise remove loaders.
- Other immutable provenance gaps: selected TensorFlow.js and Transformers.js revisions; BigEasy IndexedDB 0.0.1 commit; event-target-shim 6.0.2 commit; modified path-to-regexp-derived URLPattern lexer revision.
- Packaging: the allowlist and verifier are necessary but not sufficient. Exact-head lifecycle-aware `npm pack --json` plus clean consumer install must prove all eight WebRTC and five Dawn assets/notices present, top-level vendor absent and installed CommonJS consumer loads. Snapshot still says `tarballInclusionVerified=false`.

### Exact-head CI evidence
- Architecture layer audit [53230878608](https://github.com/jslegers/crossjs/actions/runs/53230878608): passed (report-only).
- API accuracy [53230878610](https://github.com/jslegers/crossjs/actions/runs/53230878610): passed.
- Documentation architecture integrity [53230878646](https://github.com/jslegers/crossjs/actions/runs/53230878646): passed.
- Full CI [53230878647](https://github.com/jslegers/crossjs/actions/runs/53230878647): failed.

Observed failure causes:
1. Documentation job: `release:status:check` reported `package.json` stale after roadmap registry updates. Release version remains `0.1.0-0.dev.0`; embedded release counts and blocking-work-item list needed regeneration.
2. Vendor provenance tests: test expected Dawn `binaryLicense === "BSD-3-Clause"`, while structured manifest says `"BSD-3-Clause (Dawn)"`; update test expectation. Generated `conformance/dependency-provenance.json` was stale and lacked `packageLicense`, `binaryLicense` and `licenseNote`.
3. Node 18/20/22/24 quality jobs failed on the same two provenance assertions. No full CI pass is claimed.

This audit update refreshes those two test/snapshot mismatches and derived release metadata. A new exact-head CI run must verify the corrections.

## 8. ARCH-MIG-004 — dependency and contract acceptance

Blocking finding `ARCH-MIG-002-GRAPH-001` requires:
- Regenerate the exact-head graph with `node scripts/ci/generate-dependency-graph.cjs`.
- Reconcile static imports/re-exports, literal and computed loaders, package exports/conditions, build aliases, generated outputs and real consumers.
- Enumerate cycles, upward dependencies, shared-to-layer imports, layer-to-composition-root edges, multi-owner ambiguous edges and unresolved loaders.
- Every exception needs an owner, reason, bounded scope, tests, expiry/revisit condition and removal path. A report-only zero is not proof of legal runtime reachability.
- Map each public contract to one semantic owner, implementation(s), declarations, tests and generators. Separate semantic ownership from provider/facade responsibility.
- For every move group record source/target paths, direct/indirect consumers, public package subpaths, export conditions, CJS/ESM relationships, generated-source rule, old-path facade, behavior tests and one-commit rollback.
- Preserve exports/declarations continuously; no facade removal without separate reviewed authorization.

The architecture audit workflow passing is not equivalent to ARCH-MIG-004 acceptance: it is report-only and does not close the graph finding.

## 9. Ordered migration plan and exit gates

1. **ARCH-MIG-003:** close exact-head provider provenance, package tarball/consumer evidence, provider policy decisions, native artifact integrity and absence-path behavior. Keep platform claims bounded to tested targets.
2. **ARCH-MIG-004:** accept contract ownership, exact dependency graph, cycles/exceptions, computed loaders, package consumers, generated relationships and move/facade/rollback ledger.
3. **ARCH-MIG-005 — env first:** create `src/env/`; move provider mechanics in small reversible slices. Keep Node/Web API compatibility facades in legacy locations and delegate to env providers. No whole-directory moves.
4. **ARCH-MIG-006 — compat:** create `src/compat/`; move compatibility behavior and preserve every existing `src/node`, `src/web` and `src/es` entrypoint as a thin facade/re-export. Preserve exports, declarations, conditions, errors, fallback and observable semantics.
5. **ARCH-MIG-007 — shared:** extract host-neutral generic helpers; enforce zero imports from all six layers and no host assumptions. Split helpers mixing portable algorithms with provider access.
6. **ARCH-MIG-008 — foundation:** move domain-neutral dtype, primitives, storage, lifecycle and capability contracts after env/shared stabilize. Retain old paths as facades; update generators and regenerate ESM outputs.
7. **ARCH-MIG-009 — domain:** move NDArray, columns, tables, series, tensors, geometry and spatial semantics over foundation. Preserve dtype, shape, indexing, null/missing, ownership, CRS and numerical behavior.
8. **ARCH-MIG-010 — interoperability:** move codecs and external protocol/runtime bridges over canonical domain contracts. Preserve explicit loss, precision, copy and resource ownership semantics.
9. **ARCH-MIG-011 — ecosystems:** introduce only approved, versioned ecosystem profiles with concrete compatibility targets and conformance evidence. No placeholder ecosystem layer or speculative parity.
10. Throughout ARCH-MIG-012–014: preserve exports/declarations continuously; ratchet enforcement only after false positives are understood; complete production qualification and independent human review.

### First proposed move (not authorized yet)
`src/util/dtype.cjs` → `src/foundation/dtype.cjs`, retaining old path as a facade and updating `scripts/generate-esm.cjs`. This is a useful first foundation move because dtype metadata/promotion is assigned to foundation and the implementation has no sibling/external imports. It remains gated on ARCH-MIG-004 dependency and consumer review.

## 10. Dashboard lifecycle and durable evidence

The machine-readable dashboard is a historical baseline, not a mutable single source of truth. Future dashboards must be regenerated from the current exact-head source tree, ownership inventory, dependency graph/computed-loader/alias records, package exports/declarations/generated-source map, provenance/provider manifests and CI evidence.

Track each runtime module through distinct states: `inventoried → owner-reviewed → edge-validated → contract-mapped → move-ready → relocated → old-facade-verified → facade-retirement-approved`. Track supporting artifacts separately. Distinguish unique modules from layer memberships, single-owner from split-owner and layerless composition roots, source location from target ownership, and source-baseline commit from current branch head.

Historical snapshots are immutable. A successor audit belongs under `conformance/history/`, linked from the current migration plan. This baseline must remain available after completion for documentation, provenance and post-migration comparison.

## 11. Governing records
- [Core architecture](CORE-ARCHITECTURE.md)
- [Machine-readable migration plan](../conformance/architecture-migration-plan.json)
- [Current module map](ARCHITECTURE-MODULE-MAP.md)
- [Dependency internalization plan](DEPENDENCY-INTERNALIZATION-PLAN.md)
- [Current module ownership inventory](../conformance/module-ownership-inventory.json)
- [Immutable full inventory snapshot](../conformance/history/architecture-migration-inventory-2027-01-02.json)
- [Machine-readable dashboard](../conformance/architecture-migration-dashboard.json)
- [Dependency provenance snapshot](../conformance/dependency-provenance.json)
- [Middle-layer resource/execution proposal](MIDDLE-LAYER-RESOURCE-EXECUTION-RECONCILIATION.md)


## 12. Exact dependency-graph audit (supplemental evidence)

The report-only architecture audit artifact from workflow run [53231790108](https://github.com/jslegers/crossjs/actions/runs/53231790108), at head `39f97f83f12ad544348745b2ddd5a12c761ae972`, is preserved in summarized machine-readable form at [architecture-dependency-audit-2027-01-02.json](../conformance/architecture-dependency-audit-2027-01-02.json). The original artifact JSON was 1,394,313 bytes with SHA-256 `f96521a7cfbaa98ecec1d348a10fbb2b31c4952b2c9d7c0b893b47e5769661b5`. Source files did not change between the source inventory head and this audit head.

### Graph results

| Measure | Result |
|---|---:|
| Classified files | 977 / 991 runtime inventory rows |
| Multi-owner files | 40 |
| Layerless composition roots | 14 |
| Upward edges between unambiguous single-owner modules | 0 |
| Shared-to-layer dependency violations | 3 |
| Ambiguous ownership edges | 81 |
| Potential upward edges across split-owner modules | 16 |
| Dependencies into layerless composition roots | 4 |
| Composition-root edges | 187 |
| Vendor-internal cycles | 9 |
| Unresolved loader sites | 98 (23 in `src/`) |
| External package import edges | 120 (29 from `src/`, 91 development, 0 published vendor) |
| Shared external package imports | 13 |
| Production vendor-boundary edges | 0 |

The zero unambiguous upward-edge count is not an ARCH-MIG-004 pass: the 16 potential upward edges and 3 shared violations remain open. The 81 ambiguous edges must be resolved by splitting multi-owner modules or by recording narrowly scoped, reviewed facade exceptions.

### Three concrete shared-layer violations

- `src/util/bigeasy/packages/memento/memento.js` → `src/util/bigeasy/packages/amalgamate/amalgamate.js` (env-owned filesystem implementation).
- `src/util/bigeasy/packages/memento/memento.js` → `src/util/bigeasy/packages/amalgamate/rotator.js` (env-owned filesystem implementation).
- `src/util/bigeasy/packages/memento/memento.js` → `src/util/bigeasy/packages/journalist/journalist.js` (env-owned journal/filesystem implementation).

These are actual shared-to-env violations. Separate host-neutral memento/state-machine logic from filesystem persistence, or revise ownership only after source semantics and consumers are reviewed.

### Sixteen potential upward edges across split-owner modules

- `src/util/runtime/feature-loader.cjs` → `src/util/runtime/feature-registry.cjs` (`require-call`; foundation+env → foundation).
- `src/web/eventsource.js` → `src/web/fetch-http.js` (`dynamic-import`; compat+env → compat+env).
- `src/web/fetch-http.js` → `src/web/fetch.js` (`import-statement`; compat+env → compat+env).
- `src/web/fetch-http.js` → `src/web/headers.js` (`import-statement`; compat+env → compat).
- `src/web/fetch.js` → `src/web/headers.js` (`import-statement`; compat+env → compat).
- `src/web/install.js` → `src/web/wasm.js` (`import-statement`; compat → compat+interoperability+env).
- `src/web/install.js` → `src/web/wasmtime-bridge.js` (`import-statement`; compat → interoperability+env).
- `src/web/platform.js` → `src/web/dom-min.js` (`import-statement`; compat+env → compat).
- `src/web/platform.js` → `src/web/fetch-http.js` (`import-statement`; compat+env → compat+env).
- `src/web/platform.js` → `src/web/install.js` (`import-statement`; compat+env → compat).
- `src/web/platform.js` → `src/web/streams-min.js` (`import-statement`; compat+env → compat).
- `src/web/platform.js` → `src/web/streams.js` (`import-statement`; compat+env → compat).
- `src/web/platform.js` → `src/web/wasmtime-bridge.js` (`import-statement`; compat+env → interoperability+env).
- `src/web/platform.js` → `src/web/webgpu.js` (`import-statement`; compat+env → compat+env).
- `src/web/wasmtime-bridge.js` → `src/web/wasm.js` (`import-statement`; interoperability+env → compat+interoperability+env).
- `src/web/xhr.js` → `src/web/fetch-http.js` (`dynamic-import`; compat+env → compat+env).

These are ambiguous, not proven illegal imports: the importer and/or target has multiple provisional owners. ARCH-MIG-004 must decompose the host/facade/interop roles before treating the edge as legal.

### Four edges into layerless composition roots

- `src/util/runtime/compression.cjs` → `src/util/io/index.cjs` (`shared`; require-call).
- `src/util/runtime/compression.mjs` → `src/util/io/index.mjs` (`shared`; import-statement).
- `src/util/runtime/feature-loader.mjs` → `src/util/runtime/feature-loaders.mjs` (`foundation`; import-statement).
- `src/web/cjs/browser-apis.cjs` → `src/web/index.mjs` (`interoperability`; dynamic-import).

Do not make a semantic layer depend on a composition root that fans into multiple layers. Replace with direct lower-layer implementation dependencies or explicitly justify a facade exception.

### Nine vendor-internal cycles

Three are in source-internalized production closures: protobufjs upstream (16 files), RealDOM (7 files) and observer (2 files). Six are in top-level vendor staging: fetch-plus (2), observer (2), oohtml context-api (2), oohtml html-imports (4), port-plus (3) and RealDOM (7). These are not cross-layer cycles. Preserve them as upstream closure exceptions with provenance and tests; staging-only cycles must remain excluded from published package contents.

### Unresolved loader sites

There are 98 total: `src/` 23, `test/` 32, `scripts/` 22, `vendor/` 12, `browser-tests/` 4, `conformance/` 3, `binaries/` 1 and `sandbox/` 1. The 23 source sites are enumerated in the machine-readable supplement. High-priority examples include six unresolved relative imports in `src/util/audio.js`, `src/util/random.js` importing missing `../env.js`, computed zlib and feature-loader paths, computed WebGPU/Canvas/RealDOM/IndexedDB/Fetch/WebRTC/WebGL/Wasmtime providers and a computed Node `fs` require. Every source site needs a resolved edge, an explicit bounded dynamic-loader manifest or an evidence-backed exclusion.

### Published-source external package imports

The graph finds 29 undeclared/unclassified external package imports in `src/util/bigeasy/packages`. Thirteen are from b-tree `efcb` files (`cadence`, `staccato`, `mkdirp`, `rimraf`, `restrictor`, `signal`) and are also the 13 shared external package imports. The other 16 are in CLI, README test, build and test files (`proof`, `arguable`, `request`, `error-stack-parser`, `inherits`, `tape`, and Gulp plugins). Since `src/` is in the package allowlist, classify these precisely: exclude non-runtime artifacts from the tarball or move them to development-only locations; for any reachable b-tree runtime, internalize its dependency closure or move the filesystem-specific implementation to env. Do not add these as unreviewed external JavaScript runtime dependencies.

### ARCH-MIG-004 disposition

The graph report establishes a useful baseline but does not close ARCH-MIG-004. The move gate remains blocked until all 81 ambiguous edges have an owner/exception disposition, the three shared violations are removed or approved, the four composition-root edges are resolved, the 98 loaders are triaged by runtime reachability, the 29 source package imports are reconciled with package contents, and all nine vendor cycles have bounded provenance/exception records.
