# ARCH-MIG-003–005 execution log

Last inspected: 2027-01-02 02:04 UTC
Repository: jslegers/crossjs
Branch: dev/architecture-audit-quality
PR: #207
Inspected head: b8f3f21a057fadfef705b08dfc521a3805790019

This is an evidence log, not a declaration that these milestones are complete. Preserve prior entries when appending later execution results.

## Executive disposition

| Milestone | Status | Evidence |
|---|---|---|
| ARCH-MIG-003 | Open; exact-head qualification pending | Production vendor boundary audit is structurally clean; native provider records and packaging checks exist; exact-head full CI, native Canvas conformance, lifecycle-aware npm pack and clean consumer install have not yet passed. Eight provider metadata gaps remain. |
| ARCH-MIG-004 | Open; source move gate not met | Ownership map is provisional. Dependency audit reports 3 shared violations, 16 potential upward edges across split owners, 81 ambiguous ownership edges, 4 layerless-root targets, 98 unresolved loaders (23 in src), and 29 unclassified external imports from src. Contract, consumer, export and rollback evidence is incomplete. |
| ARCH-MIG-005 | Not started; correctly gated | The module map prohibits physical moves before ARCH-MIG-004. Do not create target-layer roots or relocate implementation files until ownership, edge, contract and rollback gates close. |

## ARCH-MIG-003 — provider and packaging evidence

### Production JavaScript boundary

The current generated provenance report conformance/dependency-provenance.json reports:
- 25 vendor manifest records; 3 structured native providers; 8 explicit native-provider metadata gaps.
- 0 direct vendor runtime references; 0 unregistered vendor runtime references; 0 unregistered vendor dependency-closure packages; 0 broken vendor loader targets; 0 vendor runtime policy findings.
- 0 external peer dependencies; 0 top-level vendor/ package allowlist inclusion.

RealDOM, observer and util source closure is internalized under src/web/vendor/@webqit/, with upstream metadata, licenses and patch records. Top-level vendor staging is excluded from the package allowlist and the tarball verifier rejects staging-tree leakage.

The previous Undici fallback was removed rather than retaining a missing vendored target or introducing an external JavaScript runtime dependency. HTTP and WebSocket provider resolution is host-native-only; deprecated aliases return explicit unavailable results. This is a deliberate compatibility/capability trade-off and must remain visible in docs and tests, particularly for Node 18/20 consumers.

GPU.js and IndexedDB peer declarations were removed after source review established that production paths use the internalized GPU bundle and local IndexedDB backend. Focused tests assert local loader paths and reject external package loader calls.

### Native provider records

**WebRTC**
- Optional native provider, category impossible-in-JS host capability.
- Version 1.1.0; immutable upstream commit ddb7a263b5e480dcc7f86f2aacb2689f0c37c535; MPL-2.0; Node-API v8.
- Eight platform archive targets with recorded sizes and SHA-256 values.
- Browser-native-first behavior; Node provider is not claimed on unsupported/absent targets.
- Open metadata gap: runtime platform requirements and transitive shared-library closure are not structured in the binary manifest.
- Packaging and integrity checks exist; platform execution coverage must not be inferred from archive presence.

**Dawn/WebGPU**
- Optional native provider, category impossible-in-JS host capability.
- node-webgpu 0.6.2; upstream tag v0.6.2 resolved to commit 9e52a4b5eefbc08188fe4b7f9d96d2dd7040e513.
- Five target binary assets have recorded sizes and SHA-256 values.
- Browser-native-first; no pure-JavaScript GPU implementation is claimed.
- Package metadata says MIT while the retained release LICENSE.md gives BSD-3-Clause; discrepancy is explicitly recorded. The bundled Dawn component retains its BSD-3-Clause notice.
- Open gaps: native ABI is not declared; platform runtime/driver requirements are documented outside the binary manifest; Dawn's own source revision is not separately pinned.

**node-canvas**
- Optional source-built performance accelerator, MIT, upstream commit 6a78c3b3b21393cb3c03e9e2350138908a12424b.
- Build command npm run build:canvas; adapter src/web/canvas.js; native loader ./canvas/node/index.js.
- Software fallback src/web/canvas-2d.js:SoftwareCanvas; native load failure is caught and software Canvas remains available.
- Declared non-Windows build libraries: pixman-1, cairo, libpng, pangocairo, freetype2. JPEG, GIF and librsvg are optional. Windows uses a GTK all-in-one bundle with optional JPEG/GIF/RSVG branches.
- No prebuilt Canvas binary assets; source build is against host libraries.
- Current record explicitly has no qualified platforms and no exact Node-API target. Do not infer the ABI from the use of node-addon-api.
- Open gaps: supported platform matrix; minimum system-library versions and runtime linkage closure; exact Node-API/N-API target; qualification evidence.

### Packaging and consumer checks already wired

The Node 18/20/22/24 CI matrix:
- runs package build and generated prerequisites;
- fetches the host Dawn binary and supported WebRTC binary;
- uses npm pack --dry-run --json --ignore-scripts on noncanonical matrix hosts;
- on Node 22, runs the actual prepack lifecycle with npm pack --json, verifies tarball contents and provider hashes, then installs that tarball into a clean consumer directory and requires crossjs;
- performs API and full test suites after packaging.

The independent Ubuntu 24.04 vendor-provenance job installs native Canvas prerequisites, runs npm run build:canvas, runs npm run test:canvas-native (Cairo compared with software Canvas), builds generated glTF prerequisites and runs focused provenance tests. Its 30-minute timeout is deliberate.

### Exact-head evidence at inspection

On head b8f3f21a057fadfef705b08dfc521a3805790019:
- Architecture layer audit run 53233170066: success.
- Documentation architecture integrity run 53233170123: success.
- Development lane policy run 53233170208: success.
- Project history documentation run 53233170121: success.
- Full CI run 53233170037: pending, with no jobs exposed yet.
- API accuracy run 53233170054: in progress (test-api and browser parity jobs running).
- Therefore there is no exact-head success claim yet for the full CI matrix, native Canvas build/conformance, lifecycle-aware pack verification or clean consumer install. These remain evidence gates, not assumed passes.

### ARCH-MIG-003 closeout checklist

1. Obtain successful exact-head full CI including all Node packaging matrix entries.
2. Obtain successful independent native Canvas build and Cairo/software conformance on Ubuntu 24.04; qualify only that observed host.
3. Inspect successful Node 22 npm pack and clean consumer-install job logs, not merely workflow definitions.
4. Reconcile all eight metadata gaps: add evidence-backed runtime closure/platform data where available; otherwise preserve explicit bounded unknowns with owners and non-claims.
5. Confirm absent-path behavior for WebRTC, Dawn and Canvas and ensure base JS works without optional native providers.
6. Re-run dependency graph on the exact final source head and preserve its artifact/hash. Earlier graph audit source head is 39f97f83f12ad544348745b2ddd5a12c761ae972; compare source paths before reusing its numbers.
7. Update provenance snapshot and docs only through generators; focused tests must prove snapshot freshness.

## ARCH-MIG-004 — dependency, contract and rollback reconciliation

### Existing ownership baseline

The module map docs/ARCHITECTURE-MODULE-MAP.md is an explicit reconciliation draft, not normative completion. Its inventory snapshot records 991 runtime modules: 944 JS/TS and 47 native source/header files, plus 238 supporting artifacts. It records 937 single-layer modules, 40 multi-layer modules and 14 layerless composition roots. Eight top-down/bottom-up conflicts are reconciled. Current overlapping memberships are shared 244, env 229, compat 239, foundation 20, domain 37, interoperability 251 and ecosystems 0; these are memberships, not additive totals.

Semantic ownership proposed by the map:
- foundation: dtype taxonomy/promotion/casting, numeric storage ownership/lifetime/transfer, domain-neutral types and capabilities;
- domain: shape/strides/views/broadcasting, NDArray, nullable Column/Table/Series semantics, Tensor and numerical/spatial meaning;
- interoperability: Arrow, glTF, protobuf, codecs, external protocols and translation/lossiness;
- env: runtime/OS/CPU/GPU/native providers, host bindings and lifecycle;
- compat: ECMAScript/Node/Web observable behavior and facades;
- shared: host- and layer-independent generic primitives only;
- ecosystems: no current runtime owner; reserved for real approved versioned profiles.

### Dependency graph blockers

The historical exact-source audit is preserved at conformance/architecture-dependency-audit-2027-01-02.json. Its source head is 39f97f83f12ad544348745b2ddd5a12c761ae972; it was run against source inventory head d106b42edf569dcc7730456e7225cc456a924eb9, with no intervening source-path change reported at the time.

Findings:
- 0 upward dependencies between unambiguous single-owner modules; this is not sufficient to clear split-owner edges.
- 3 actual shared-to-env violations: src/util/bigeasy/packages/memento/memento.js imports amalgamate/amalgamate.js, amalgamate/rotator.js and journalist/journalist.js, all filesystem/journal implementation.
- 16 potential upward edges across split-owner modules.
- 81 ambiguous ownership edges.
- 4 dependencies into layerless composition roots.
- 98 unresolved loader sites: src 23, test 32, scripts 22, vendor 12, browser-tests 4, conformance 3, binaries 1, sandbox 1.
- 9 vendor-internal cycles (three in source-internalized closures; six in staging). These are not cross-layer cycles, but require provenance/exception boundaries.
- 29 undeclared/unclassified external package imports in src/util/bigeasy/packages. Thirteen are runtime candidates in b-tree efcb and 16 are test/build/CLI/README files. Since src/ is package-allowlisted, prove which are excluded from the tarball or internalize/reclassify reachable runtime dependencies.
- 120 external package import edges total: 29 published-source candidates and 91 development imports. The graph's production vendor-boundary count is zero; that does not erase the 29 source package import review.

The 23 source unresolved loader sites include six unresolved relative imports in src/util/audio.js, src/util/random.js importing missing ../env.js, computed zlib/feature-loader/WebGPU/Canvas/RealDOM/IndexedDB/Fetch/WebRTC/WebGL/Wasmtime loader sites and a computed Node fs require. Each must become a resolved static edge, bounded dynamic-loader manifest record or evidence-backed dead-code exclusion.

### Contracts requiring explicit reconciliation

The move gate must validate the following semantics with existing data/DF/ML audits and actual consumers:
- dtype aliases, promotion, cast overflow/rounding and typed-array recognition;
- NumericStorage host/shared memory domain, copy versus borrow, transfer ownership, detach/lifetime and view-relative versus storage-relative offsets;
- null versus missing versus NaN and table/series alignment/index behavior;
- Tensor shape/dtype/operation meaning versus execution provider labels (CPU/WebGPU); provider labels must not become domain semantics;
- geometry/CRS and spatial units/coordinate-order semantics;
- lossy CSV/JSON/Arrow/protobuf/glTF conversion, schema/version and error behavior;
- host lifecycle, capability absence, optional provider load failure and deterministic software fallback;
- timing, scheduling, errors, side effects and conditional export identity across CJS/ESM/Node/browser/worker entrypoints.

The decision log contains accepted DEC-ARCH-001 for the six-layer architecture and accepted DEC-INTEROP-001 for interoperability classification vocabulary. Several data decisions remain trial/proposed (including storage view offsets and memory-domain versus execution-placement labels). Do not promote those to accepted merely to unblock moves.

### Required per-move contract record

Before any move, record:
1. canonical semantic owner and why;
2. exact importers/consumers and runtime conditions;
3. dependency edges to be retained, inverted or split;
4. generated source and generated companion relationships;
5. public export and declaration paths;
6. observable behavior and conformance assertions;
7. old-path facade shape and identity/side-effect guarantees;
8. one-commit rollback procedure and revert target;
9. focused test command, API/type checks and exact-head CI evidence;
10. reviewer/maintainer disposition for any normative contract or exception.

The proposed first move in the map is src/util/dtype.cjs to src/foundation/dtype.cjs with the old util path retained as facade. It is not authorized until exact dependency and public-contract validation is complete. A candidate is not permission to move.

### ARCH-MIG-004 closeout checklist

1. Regenerate dependency graph against exact final source head and reconcile every finding above.
2. Split the three shared memento/persistence violations or obtain an evidence-backed owner change that leaves shared host-neutral.
3. Resolve all 81 ambiguous edges, including each of the 16 potential upward cases; no blanket exception.
4. Replace four layerless-root dependencies with direct lower-layer imports or document narrowly scoped composition exceptions with tests/removal triggers.
5. Triage all 98 loader sites by reachability and runtime condition; close all 23 source sites.
6. Reconcile the 29 source external imports with tarball membership and runtime reachability.
7. Record provenance/closure/exception policy for nine vendor cycles.
8. Validate semantic contracts and current consumers; distinguish accepted architecture from trial/proposed data contracts.
9. Publish a per-module move ledger with facades and rollback commits.
10. Obtain maintainer review/disposition. Only then mark ARCH-MIG-004 complete.

## ARCH-MIG-005 — env establishment plan (blocked until ARCH-MIG-004)

### Target responsibilities

env owns host/runtime detection, OS and architecture details, native binary selection, host bindings, CPU/GPU/CUDA/WebGPU providers, lifecycle and resource ownership, provider capability probing, optionality, load errors and failure/absence behavior. It must not own domain meanings or compatibility API contracts.

### First safe extraction candidate

Start with a narrow, already env-owned Node built-in pass-through/provider module, not a large mixed Web facade. Candidate selection must be confirmed from current inventory and consumer graph. src/node/async_hooks.cjs and src/node/async_hooks.mjs are env-owned native passthroughs; a paired move can preserve src/node/async_hooks.* as facades to a new src/env/node/async-hooks.* provider. Before doing so, verify package exports, ESM/CJS identity, supported Node range, generated/type surfaces and every importer. If no direct source consumer is found, the package export itself remains a consumer and must be tested.

Do not use multi-owner src/web/platform.js, src/web/fetch-http.js, src/web/webgpu.js or src/web/wasm.js as the first move. Their compat/provider/interop splits need separate extractions after simple env seams are proven.

### Provider contract template

For every provider, record:
- provider ID, host/runtime/OS/architecture/ABI and capability requirements;
- optional versus required status and policy category (impossible-in-JS or performance accelerator);
- discovery and selection order, browser-native-first behavior where relevant;
- lifecycle (initialization, use, close/dispose, worker/process teardown);
- failure modes and stable error/unavailable representation;
- fallback path and behavioral limits of fallback;
- binary/source acquisition, integrity, upstream revision and licenses;
- runtime shared-library/driver requirements;
- absent-path and unsupported-platform tests;
- qualified platform matrix, explicitly limited to observed CI hosts.

### env exit criteria

- Base JS loads and operates without optional providers.
- No provider owns Canvas/WebRTC/WebGPU/domain semantics; providers expose capabilities/mechanics only.
- Provider discovery, lifecycle, errors, fallback and teardown are explicit.
- Platform/ABI/binary manifests are testable and provenance-complete.
- Old Node/Web/ECMAScript entrypoints remain compatibility facades with unchanged public export conditions and declarations.
- Each move has focused tests, API/type checks, dependency-graph validation and a one-commit rollback.
- No unsupported platform qualification is inferred from manifest entries or source compilation alone.

## Work discipline and next action

No source file was moved in this session. That is intentional: the module map itself says no physical move before ARCH-MIG-004. Continue with outstanding ARCH-MIG-003 exact-head evidence, then close ARCH-MIG-004 graph/contract/rollback gates. Only after those are demonstrably complete should the first small env extraction begin. Do not mark a milestone complete from a document or workflow definition; require passing evidence on the exact head.


## Verification addendum — 2027-01-02 02:06 UTC

### Documentation inventory correction

The documentation architecture integrity check at head 472740f300e123e8e0db2860cde42846665a8b5b failed because the new execution log's generated inventory owner was DOC-ARCH-001 while the registry source path was assigned to DOC-ARCHMIG-001. Corrected the inventory record and regenerated docs/DOCUMENTATION-INVENTORY.md using the same generator ordering/count rules. This was a registry ownership mismatch, not a missing artifact or source/runtime defect.

At head 3029f63df3c77de0ba96a92a0dcc01311ccd9d47:
- Documentation architecture integrity run 53233546365: success.
- Architecture layer audit run 53233546374: success.
- The architecture audit artifact 18438568009 is 1,394,313 bytes and SHA-256 f96521a7cfbaa98ecec1d348a10fbb2b31c4952b2c9d7c0b893b47e5769661b5, byte-identical to the earlier raw artifact. All graph counts therefore remain unchanged: 3 shared violations, 16 potential upward edges across split ownership, 81 ambiguous ownership edges, 4 layerless targets, 98 unresolved loaders, 29 published-source package imports, and 9 vendor-only cycles. This is a fresh successful audit of the docs-only head; it does not resolve the graph blockers.

The full CI run 53233546342 was pending at the time of this addendum. API accuracy run 53233546409 was still running browser API parity and test-api jobs. Neither is represented as passing. ARCH-MIG-003 remains open until the package lifecycle, native Canvas conformance, and clean consumer-install evidence is obtained from completed jobs.


## ARCH-MIG-005 candidate move ledger — Node async_hooks (prepared, not executed)

Inventory and package-export inspection on the current source head confirms that the two native Node passthrough modules are already provisionally assigned to env, while their browser-specific unavailable counterparts are assigned to compat.

### Canonical source and compatibility mapping

| Current path | Proposed canonical path | Post-move current-path behavior |
|---|---|---|
| src/node/async_hooks.cjs | src/env/node/async_hooks.cjs | CommonJS facade requiring the new env provider |
| src/node/async_hooks.mjs | src/env/node/async_hooks.mjs | ESM facade re-exporting named exports and the default native API |
| src/node/async_hooks-browser.cjs | unchanged | compat-owned browser unavailable implementation |
| src/node/async_hooks-browser.mjs | unchanged | compat-owned browser unavailable implementation |

The current CJS provider is a one-line pass-through to node:async_hooks. The current ESM provider exports all native named exports and the native module as default. The new provider files must preserve those exact shapes. A facade must not wrap, proxy or clone the native object.

### Consumers and routing

- package.json has a single explicit public subpath ./node/async_hooks.
- Node/default require resolves to src/node/async_hooks.cjs; Node/default import resolves to src/node/async_hooks.mjs.
- The package browser condition separately resolves to async_hooks-browser.cjs / async_hooks-browser.mjs. Those paths must not be redirected into env or changed to simulate async context.
- test/node/exports.test.mjs imports/requires every concrete public export and is the existing focused export smoke test.
- The module inventory notes the public subpath as a consumer and the root feature facade's runtime registry composition as a consumer context; it does not assert additional direct production importers.
- types/node-async_hooks.d.ts and types/node-async_hooks-browser.d.ts remain at their existing paths unless a separate declaration move is approved. package.json export type conditions must remain byte-for-byte unchanged for this extraction.

### Required assertions before and after the move

1. CJS package subpath is strictly identical to require('node:async_hooks') (same exported object).
2. ESM default export is strictly identical to the native Node module default; named exports match the native module's enumerable named export surface.
3. Browser CJS/ESM export paths and ERR_FEATURE_UNAVAILABLE_ON_PLATFORM behavior are unchanged.
4. package.json export conditions, declaration targets, and all public export names are unchanged.
5. The existing all-exports test passes, plus explicit identity assertions for CJS and ESM.
6. The supported Node range is unchanged; do not broaden availability claims from the mere passthrough.
7. Dependency graph shows src/node facade → src/env provider and no env → compat edge.

### Rollback

Perform the paired CJS/ESM extraction as one atomic commit. Keep a single commit containing new env providers and old-path facades. Roll back by reverting that commit; no export-map edits or declaration moves should be mixed into it. If package-export changes become unavoidable, split them into a separately reviewable preparatory commit with before/after export snapshots and a distinct rollback. Do not start until ARCH-MIG-004 accepts the owner/edge/contract ledger and ARCH-MIG-003 has exact-head qualification.

This candidate is the smallest viable env seam identified so far. It remains a plan only; no source files or exports were changed.


## ARCH-MIG-003 qualification addendum — exact-head CI evidence

Full CI run **53233713380** completed successfully on head `052063fe17ba70b19a975e1c279ee8a8b785278a`. All 4 Node jobs (18, 20, 22, 24), all 4 browser jobs (Chromium, Firefox, WebKit, Edge), Cloudflare Worker, runtime matrix, Transformers.js, Apache Arrow and PyArrow jobs passed. The report job and test-run ledger publication passed. The focused utility job was skipped by the impact-aware plan; the Node matrix ran the full test suite and complete unit suite. API accuracy run **53233713408** also passed all four jobs.

The Node 22 packaging step **Verify native provider and internalized source package contents** passed. That step ran the normal `prepack` lifecycle via `npm pack --json`, verified provider/package tarball contents and hashes, installed the resulting tarball into a clean consumer directory, and loaded `require('crossjs')`. This is actual packaging/consumer evidence, not a dry-run claim.

The independent native-provider job **164852678585** passed:
- node-canvas native build against Ubuntu 24.04 host libraries;
- Cairo-versus-SoftwareCanvas conformance: 12 tests passed, 0 failed;
- generated prerequisite build;
- all 9 dependency provenance tests, including snapshot freshness.

The CI log records observed build environment package versions: pixman-1 0.42.2-1build1; cairo 1.18.0-3build1; libpng 1.6.43-5ubuntu0.7; pangocairo 1.52.1+ds-1ubuntu0.24.04.1; freetype2 2.13.2+dfsg-1ubuntu0.2; libjpeg-turbo 2.1.5-2ubuntu2; gif 5.2.2-1ubuntu1.2; librsvg2 2.58.0+dfsg-1ubuntu0.1. These are observed versions on that CI host, not minimum supported versions.

The node-canvas manifest now records only `linux-x64-glibc` as qualified, tied to run 53233713380, job 164852678585, Node 22.23.5 and the exact head above. The phrase "no prebuilt binary assets" was removed from metadata gaps because this provider is intentionally source-built; it is a distribution model, not missing evidence. The generated snapshot now reports **7** remaining metadata gaps (WebRTC 1, Dawn 3, Canvas 3). Remaining gaps are bounded and non-claims:
- WebRTC: per-platform runtime shared-library closure remains unknown; archive integrity does not claim platform execution.
- Dawn: native ABI and driver/runtime requirements remain unknown; the upstream MIT package metadata versus retained BSD-3-Clause release/Dawn notice remains explicitly unresolved pending release/upstream licensing confirmation.
- Canvas: qualification is limited to the single observed Linux x64 glibc Ubuntu 24.04 host; system-library minimum versions/runtime linkage and exact Node-API target remain unknown.

These are not silently treated as supported-platform guarantees. The providers remain optional, with browser-native or explicit-unavailable behavior and software Canvas fallback. No qualification is inferred beyond the observed host.


## ARCH-MIG-004 exact-head edge reconciliation — 2027-01-02

### Baseline provenance and audit

The source inventory remains exact for the current main baseline: inventory source commit `d106b42edf569dcc7730456e7225cc456a924eb9` has `src/` tree SHA `02b7dddcfc0378e6e7f744ba22119b9e5fc14f2b`, identical to the `src/` tree on main commit `ea16f9c6043ff48ef4dac3dd659a987bce256f6e`. Thus the 991-module ownership inventory is not stale relative to main source.

The report-only architecture audit at PR #209 head `d0c04e124ef7f2dfc5e55b743f343e92aa72715a` passed (run **53234941208**, artifact **18440115955**). The documentation-integrity/dependency-graph workflow passed (run **53234941206**, artifact **18439583748**). The generated audit reproduces 1,036 runtime/native source files, 991 inventoried runtime modules, 40 multi-owner files before reconciliation, 14 layerless roots, 0 ordinary unambiguous upward edges, 3 shared-to-env edges, 81 ambiguous split-owner edges, 16 potential upward combinations, 3 potential shared combinations, 98 unresolved/computed loaders, 9 vendor-only cycles, 120 external package import edges and **0 runtime external-package edges**.

### Corrected semantic owners

1. `src/util/bigeasy/packages/memento/memento.js` was marked `shared`, but source imports `node:fs/promises`, `node:path`, and `node:assert`, and composes filesystem-backed `Strata`, `Amalgamate`, and `Journalist`. Its three edges to env-owned `amalgamate.js`, `rotator.js`, and `journalist.js` are therefore **env → env**, not shared → env. The module's canonical owner is corrected to env. This resolves all three direct shared-root violations without an exception.

2. `src/web/install.js` combines compatibility installers, interoperability capability reporting (WASI/Wasmtime) and environment observations. It is explicitly recorded as a two-owner transitional split: compat and interoperability; runtime observations delegate to env-owned providers.

3. `src/web/platform.js` combines compatibility bootstrap, interoperability WASI/Wasmtime orchestration and env provider resolution. It is explicitly recorded as a three-owner transitional split: compat, interoperability, env. Neither orchestrator is moved or behaviorally changed.

### Per-edge ownership adjudication

All 99 split-owner edges are recorded as exact `from`/`to`/`kind` owner pairs in `conformance/module-architecture.json` under `dependencyEdgeOverrides`. The auditor now:
- requires each selected source/target owner to be declared by the corresponding module inventory record;
- applies the same shared-root and layer-order checks as for single-owner edges;
- reports valid selections as `adjudicatedDependencyEdges`, not as unexamined ambiguities;
- reports invalid owner selections as unclassified dependency edges, and illegal owner pairs as ordinary upward/shared violations.

The 16 potential-upward combinations resolve to the source responsibility actually issuing each import: foundation feature-registry linkage; compat Fetch/EventSource/XHR paths; interoperability WASI/Wasmtime paths; and the compat/interoperability/env portions of the two Web bootstrap orchestrators. The three potential shared violations resolve to env-owned secure entropy calls in `random.cjs`/`.mjs` and the env-owned Node persistence adapter call in `storage-persist.js`; the shared write queue remains shared. Generated Web CJS bridges are interoperability-owned and target the relevant lower compat/provider segment. Shared byte/error helpers are selected as shared; format codecs remain interoperability-owned.

### Remaining loader and cycle dispositions

The 98 loader findings are not 98 broken production imports. They include 16 unresolved relative sites, 78 computed loaders, test/benchmark/sandbox/browser harnesses, generated binary/provider resolution, and known runtime capability resolvers. The 23 `src/` sites are itemized in the historical dependency audit and must remain visible:
- Six unresolved relative imports in `src/util/audio.js` are orphaned/unresolved module references; do not infer a supported audio API.
- `src/util/random.js` references missing `../env.js`; this is an unresolved alternate source entry, distinct from the tracked CJS/ESM package path and must be fixed or explicitly classified before that file is moved.
- Computed loaders for zlib, runtime feature files, WebGPU, Canvas, RealDOM, IndexedDB, Fetch/TLS, Wasmtime, WebGL and WebRTC require conditional/runtime-specific treatment and cannot be statically expanded into guessed edges.
- The Canvas binding's computed `fs` require is Node native build/runtime glue.
- Vendor-only cycles remain inside retained upstream closures; the audit reports zero non-vendor, mixed-vendor or CrossJS-owned cycles.

### BigEasy external-package review

The graph has 120 external-package import edges, but 0 runtime external-package edges. The 13 apparent published-source candidates in the BigEasy B-tree `efcb` and CLI subtree are not reachable from the exported B-tree entry: `src/util/bigeasy/index.cjs` requires the package main, and `src/util/bigeasy/packages/b-tree/package.json` sets `main` to `strata.js`; the `efcb` subtree has zero inbound static import edges from outside itself. The remaining 16 BigEasy candidates are test/build/CLI/README files. These are retained source/provenance content, not consumer runtime dependency declarations. No external package dependency is introduced.

### Per-move contract and rollback gate

The first environment move remains the paired Node `async_hooks` CJS/ESM passthrough. Before move, its exact export conditions and type targets are unchanged; browser branches remain separate compat implementations. Move providers to `src/env/node/async_hooks.{cjs,mjs}`, retain old files as identity-preserving facades, add explicit strict-identity and named-export parity assertions, and do not alter `package.json` export maps or declarations in the same commit. Rollback is a one-commit revert of the paired move; no partial CJS-only/ESM-only state is permitted.

ARCH-MIG-004 is not complete until the updated auditor/tests pass on this exact branch head and the generated report shows zero unadjudicated ambiguous edges, zero upward/shared violations and zero invalid overrides. Unresolved loaders and vendor-only cycles remain separately tracked exceptions with owners and non-claims; they are not silently waived.


### Follow-up audit correction

The first expanded ownership proposal temporarily added an env owner to `src/web/install.js`, which introduced 19 additional cross-product ambiguities. Source review showed that `runtimeReport` and WebSocket capability reads are calls into env-owned providers, not env-owned implementation in `install.js`. The record is therefore narrowed to the two actual source responsibilities: compat installers and interoperability capability reporting. Nineteen additional exact edges are adjudicated (CJS installer bridge, core re-export, 15 compat installer imports, and two interop-to-env capability observations). The final override set is 99 edges; all selections are declared in the inventory and pass the dependency order. This refinement avoids treating an imported env capability as an implementation owned by the caller.


### Layerless composition-root reconciliation

The exact-head audit identified four layered-to-layerless target edges. Source inspection established that the *source* files were aliases/dispatchers, not single-layer implementations. Their ownership is corrected to layerless composition roots:
- `src/util/runtime/compression.cjs` and `.mjs` are public aliases that delegate all codec behavior to the canonical `util.io` aggregate; they own no compression semantics and must not be assigned to shared.
- `src/util/runtime/feature-loader.mjs` composes the foundation feature registry with the layerless loader table to dispatch across ES, Node, Web and runtime features; feature contract semantics remain foundation-owned.
- `src/web/cjs/browser-apis.cjs` is the CommonJS Promise bridge to the layerless public Web ESM aggregate, not a standalone interoperability implementation.

The layerless root count is now **18**; single-owner modules are **932** and multi-owner modules **41** (991 total). The refreshed exact-head architecture audit run **53235868413**, artifact **18440915225**, reports **0** layerless-target edges, **0** unadjudicated ambiguous edges, **0** upward edges, **0** shared violations, **0** invalid owner overrides and **100** valid adjudicated split-owner edges. There are 191 composition-root outgoing edges. This is a static ownership/dependency reconciliation, not runtime conformance or authorization for source moves.


### Runtime namespace root reconciliation

The refreshed audit found five remaining layered-to-layerless edges, all from the public runtime namespace aggregators into the compression and feature-loader facades. Source inspection confirms `src/util/runtime/index.cjs` and its generated ESM companion `src/util/runtime/index.mjs` are cross-layer public aggregators, not foundation implementations. Both are now explicitly layerless composition roots. This resolves the five incoming edges without granting a dependency exception. The layerless root count becomes **20**, single-owner modules **930**, multi-owner modules **41**; total runtime inventory remains 991. The next exact-head architecture audit must confirm zero layerless-target edges.


## ARCH-MIG-004 contract reconciliation matrix — 2027-01-02

The contract review is a preservation gate, not a proposal to redesign public semantics during file moves. The canonical contract owners and current source-backed invariants are:

| Contract | Canonical responsibility and current evidence | Invariants that must not change during migration | Move/rollback gate |
|---|---|---|---|
| DTYPE-01 logical dtype and casting | Foundation: src/util/dtype.cjs; consumed by storage, NDArray and Column. Covered through test/util/storage-column.test.mjs, test/util/nd-array.test.mjs and test/util/ml-tensor.test.mjs. | Dtype identity, kind/precision/range, promotion table, cast rounding/overflow and typed-array recognition remain exact. Logical descriptors for bigint/string/boolean/date/mixed do not imply NumericStorage support. | If moved, old util path is a facade; compare complete exported keys and run dtype promotion/cast/storage suites. Revert one commit on any mismatch. |
| STORAGE-01 allocation and ownership | Foundation: src/util/storage.cjs; consumed by Column, NDArray and Tensor. | host/shared allocation domain remains distinct from owned/borrowed/shared relationship; read-only is an API guard, not immutable memory; aliases and shared memory are not synchronization; transfer descriptors and detach/lifetime behavior remain versioned. | Preserve constructor defaults, copy/borrow, view aliasing, read-only, transfer and detach behavior. Roll back the whole paired CJS/ESM move, never only one module condition. |
| LAYOUT-01 array and column views | Domain: src/util/nd-array.cjs and Column view metadata. | Shape, element strides, offset, negative strides, zero-stride broadcast, reachable storage bounds, logical iteration order, view-vs-copy and materialization behavior remain exact. Offsets are relative to the documented storage/view basis, not inferred from a raw buffer. | Existing tests test/util/nd-array.test.mjs and test/util/storage-column.test.mjs must pass. Any offset/stride change requires a separate data-contract decision and regression fixture. |
| VALIDITY-01 value/null/missing | Foundation validity semantics consumed by domain Column/Table/Series: src/util/column.cjs, table.cjs and series.cjs. | Concrete values (including NaN), explicit null and missing undefined remain distinct. Numeric Column masks remain separate; ValueColumn retains copied JS values/Date snapshots. No global null/missing collapse. | Run storage-column and series suites; conversions to single-bitmap formats must be explicitly lossy and opt-in. |
| TABULAR-01 index and alignment | Domain: src/util/table.cjs and src/util/series.cjs. | Ordered labels and duplicates are preserved; equal complete indexes pair positionally; differing indexes use the existing outer alignment and duplicate-label Cartesian matching. Table schema/row-count/index remain independent of storage offsets. | Run test/util/storage-column.test.mjs and test/util/series.test.mjs; no pandas/Polars parity claim beyond existing bounded fixtures. |
| TENSOR-01 and COMPUTE-01 | Domain Tensor facade: src/util/ml/tensor.cjs; standalone registry: src/util/ml/compute.cjs. | Tensor remains CPU-backed and composes NDArray; ComputeRegistry remains deterministic by preference/priority/registration order; execute awaits the selected handler; no automatic retry/fallback after handler failure. memoryDomains labels are not NumericStorage allocation domains. | Run Tensor, worker and ComputeRegistry suites. No device residency, DLPack, OperationSpec, automatic planner or persistent device-resource lifecycle is introduced by migration. |
| GEO-01 geometry/CRS | Domain: src/util/geodesy.cjs and spatial/geometric API; normative contracts in docs/EARTH-GEOMETRY-CONTRACTS.md, docs/EARTH-SPATIAL-CONTRACTS.md and docs/EARTH-CORE-GEODESY-CONTRACTS.md. | Coordinate order, CRS identity, axis/units, angular vs linear distance, datum/ellipsoid, wrap/normalization and precision/error behavior remain explicit. No implicit CRS or unit conversion. | Any move must run test/util/geodesy.test.mjs, test/util/geospatial-compatibility-targets.test.mjs and the GIS contract audit; adapters must declare transformation/loss. |
| FORMAT-01 serialization and interchange | Interoperability: src/util/io/*, Arrow runtime adapters, glTF and related codecs. | CSV/JSON/Arrow/protobuf/glTF mappings preserve schema/version, dtype/validity and error behavior; lossy normalization is named and explicit. BigInt range checks, Date timestamp precision/timezone and null/missing bitmap mapping are not silently widened or collapsed. | Run IO, Arrow and glTF suites. Every conversion is labelled representation-preserving, materializing, lossy-with-opt-in or unsupported; rollback on schema/round-trip/error drift. |
| HOST-01 capability and lifecycle | Env owns host facilities and provider selection; compat owns browser/API fallbacks; interoperability owns external protocols/bridges. | Absence, unsupported host, load failure, initialization failure, completion, disposal and fallback remain distinguishable. Canvas software fallback remains deterministic; HTTP/WebSocket native resolution does not silently reintroduce Undici. Dawn/WebRTC remain optional, not assumed present. | Provider-specific tests and exact packaging evidence are required. No runtime fallback or side-effect timing changes are allowed in a structural move. |
| ENTRY-01 public entrypoints and declarations | Package boundary: package.json and types/*. | Public export keys, conditional targets, declaration targets, ESM default/named identity, CJS object identity and browser unavailable facades remain unchanged. | No package export/type edit in the same commit as a physical move. Compare export-map snapshot, declaration parity and clean consumer install; revert the complete move commit if any condition diverges. |

### Contract decisions and non-decisions

- Accepted: structural contracts do not require new concrete runtime classes; logical values, physical representation and execution placement remain separate axes.
- Accepted: null, missing and NaN are distinct; storage allocation domain and compute execution target are distinct.
- Trial/proposed only: universal provider resource lifecycle, automatic fallback, device storage, generalized OperationSpec and any redefinition of ComputeRegistry memory-domain semantics.
- Deferred: storage offset coordinate convention where an API boundary has not already made it explicit; do not silently reinterpret view-relative offsets as backing-storage-relative.
- Deferred: extensible logical dtype registry, global validity unification, and device-resource ownership taxonomy.
- No current move is authorized to change any of these contracts. The async_hooks extraction is a host-provider relocation only; it has no data dtype, storage, array layout, tabular, tensor, geometry or interchange semantic change.

### Rollback and migration atomicity

Each physical move is one isolated commit with this mandatory order: (1) add destination implementation with byte-for-byte/source-equivalent behavior; (2) replace old implementation with a facade to the new destination; (3) retain package exports and declarations; (4) add identity/export parity tests; (5) run focused tests and relevant full/API/package checks; (6) update inventory/edge dispositions only after exact-head evidence. Rollback is a single revert of that complete commit. Never leave only CJS or only ESM moved, never change the export map and declarations in the same move, and never delete the old facade until a later separately reviewed public deprecation.

For the first async_hooks move, acceptance assertions are:
- CJS public subpath is strictly identical to require('node:async_hooks').
- ESM default export is strictly identical to the native builtin default; every named export is identity-equal to the native ESM builtin.
- Browser require/import conditions still resolve to their existing explicit unavailable facades and preserve their documented error codes.
- The package export map and both declaration targets are unchanged.
- The old src/node/async_hooks.{cjs,mjs} paths remain facades to the new src/env/node/ implementation.
- A single revert restores the original two native passthrough modules and leaves the public package surface unchanged.

ARCH-MIG-004 contract reconciliation is source-backed and recorded. Its final audit gate remains the exact-head report after the last composition-root ownership updates; until that workflow is approved and passes, ARCH-MIG-004 remains claimed and ARCH-MIG-005 source moves remain gated.


### Stale-override integrity

The exact-head report on 81d6bc1 reported 99 adjudicated edges from a 100-entry configuration. The unused entry was the old runtime/index.cjs → feature-loader.cjs edge: its source is now correctly a layerless runtime namespace root, so it is classified as a composition-root edge and no longer requires a split-owner override. The stale rule is removed. The auditor now tracks matched overrides and reports any configured rule with no matching runtime graph edge as stale; a focused test proves stale rules are surfaced. Final override count is 99, with zero stale rules required for ARCH-MIG-004 closeout.


### Exact unresolved-loader register (source scope)

The 98 loader findings break down by repository scope as follows: src 23; test 32; scripts 22; vendor 12; browser-tests 4; conformance 3; binaries 1; sandbox 1. Across all scopes, 16 are unresolved relative sites and 78 are computed/conditional loaders. The exact 23 src findings from the graph are:

| Source | Line | Kind | Requested path/expression | Disposition |
|---|---:|---|---|---|
| src/util/audio.js | — | static import | ./audio_context.js; ./core.js; ./hub.js; ./io.js; ./logger.js; ./tensor.js | Orphaned legacy audio module; none of these six relative targets resolve and the module has no inbound source edge or public package export. Retain unchanged; do not move or claim audio capability. |
| src/util/bigeasy/packages/ascension/readme.t.js | — | require-call | .. | Already inventoried as supporting test/documentation artifact, not a runtime module. |
| src/util/bigeasy/packages/b-tree/bin/stratify.bin.js | — | require-call | ../t/proof | Already inventoried as supporting CLI tooling, not a runtime module. |
| src/util/random.js | — | static import | ../env.js | Orphaned legacy alternate PRNG source; package export uses random.cjs/random.mjs. No inbound source edge; retain until a separate removal/compat decision. |
| src/util/io/portable.cjs | 482 | computed dynamic import | zlibSpecifier | Conditional host zlib provider; do not statically assume Node or browser availability. |
| src/util/io/portable.mjs | 486 | computed dynamic import | zlibSpecifier | Conditional host zlib provider; same behavior contract as CJS. |
| src/util/runtime/feature-loader.cjs | 64 | computed require | filename | Dynamic feature module loader; candidate feature target is selected from the layerless loader table. |
| src/util/webgpu.cjs | 78 | computed dynamic import | specifier | Optional WebGPU provider loader; provider absence remains explicit. |
| src/util/webgpu.mjs | 80 | computed dynamic import | specifier | Optional WebGPU provider loader; provider absence remains explicit. |
| src/web/canvas.js | 15 | computed dynamic import | nodeCanvasPath | Optional source-built native Canvas accelerator; software fallback remains authoritative. |
| src/web/canvas/node/lib/bindings.js | 9 | computed require | fs | Node native binding/build glue; host builtin, not an external package dependency. |
| src/web/dom-realtime.js | 48 | computed dynamic import | specifier | Optional internalized RealDOM provider selection; source closure is provenance-controlled. |
| src/web/indexeddb.js | 58 | computed dynamic import | specifier | IndexedDB backend selection; browser/native/local backend availability remains conditional. |
| src/web/polyfills/fetch.mjs | 17 | computed dynamic import | u | Conditional Fetch/TLS provider resolution; no implicit Undici peer dependency. |
| src/web/polyfills/fetch.mjs | 22 | computed dynamic import | tls | Conditional Node TLS provider resolution; host-specific. |
| src/web/wasmtime-bridge.js | 82 | computed dynamic import | name | Optional Wasmtime bridge; explicit unavailable result when provider absent. |
| src/web/webgl.js | 31 | computed dynamic import | specifier | Optional WebGL provider loader; browser capability required. |
| src/web/webrtc.js | 48 | computed dynamic import | specifier | Optional native WebRTC provider loader; unsupported platform is not advertised. |

The two BigEasy paths above are already supporting artifacts. The audio.js and random.js modules remain in the runtime-source inventory but have no inbound source dependency and are not selected by the package export map; they are bounded orphan/legacy exceptions, not evidence that the current supported package has unresolved runtime imports. The 14 computed sites are intentional or provider-specific resolution points; each has the capability/host disposition shown above. The other 75 loader findings outside src are listed in the full conformance audit artifact and are scoped to tests, tooling, vendor staging, browser harnesses, conformance, binaries and sandbox code.


## ARCH-MIG-004 closeout and ARCH-MIG-005 start — 2027-01-02

ARCH-MIG-004 is marked done after exact-head architecture, documentation-integrity and API-accuracy checks passed on 8f3e6ab99489ba5b2a78ee92f850767c9e181485. Audit run 53237175027/artifact 18441016324 reports 99 adjudicated split-owner edges; zero ambiguous, upward, shared, unclassified, invalid, stale or layerless-target edges; 215 composition-root edges; 20 layerless roots; nine vendor-only cycles; 98 loader findings with full source-scope register above; and zero runtime external-package imports. Documentation integrity run 53237175109 passed and API accuracy run 53237175053 passed. Full CI run 53237175055 remains pending without jobs started; no runtime source or package behavior changed in ARCH-MIG-004 and the architecture-specific tests passed.

ARCH-MIG-005 is now claimed. The first move is deliberately limited to the Node native async_hooks implementation pair. The source pair is a direct passthrough to node:async_hooks; no inbound internal runtime edges were found, and the package export conditions point to the old src/node paths. Move the implementations into src/env/node/async_hooks.cjs and .mjs, turn the existing paths into facades, keep browser unavailable implementations and declaration files byte-for-byte unchanged, and leave package.json exports unchanged. Tests must prove CJS object identity, ESM default and named export identity, and browser-condition error behavior. The move is one atomic commit with a complete one-commit rollback; no other env module moves in this tranche.


### ARCH-MIG-005 first physical move — Node async_hooks

Commit 9d16520e93397e1e3a20f8a325772ab54106275c performs the first small env extraction. The native Node passthrough pair now lives at src/env/node/async_hooks.cjs and .mjs. The public src/node/async_hooks.cjs and .mjs paths remain in place as compat facades forwarding to the new provider. The package.json export map and declaration files are unchanged; browser-specific src/node/async_hooks-browser.cjs and .mjs are unchanged. No other source modules moved.

The test/node/exports.test.mjs suite now asserts strict CommonJS object identity with require('node:async_hooks'), ESM default identity, every native ESM named export identity, and browser-condition package routing to the explicit unavailable facades (stable ERR_FEATURE_UNAVAILABLE_ON_PLATFORM behavior). These tests are added but not yet claimed passed; the exact-head CI and API checks must finish before this move is accepted. The inventory refresh follows the source commit because its sourceHead/root-tree digest must name the committed source snapshot. Rollback is the paired revert of the source move and its inventory refresh commit; the package export map and declarations do not change.


### Exact-head verification after async_hooks extraction

The inventory-refresh commit 97bcac524ec8973ab43e4261adc5cf45271cbb72 is the first exact head containing both the source move and its owner inventory refresh. Architecture audit run **53237716932**, artifact **18441346766**, passed on that exact head. It reports 1,038 runtime source files; 993 inventoried runtime modules; 238 supporting artifacts; 45 support files; zero unclassified files; 41 multi-owner files; 20 layerless roots; 99 adjudicated split-owner edges; zero ambiguous/upward/shared/unclassified/invalid/stale/layerless-target findings; 215 composition-root edges; 98 loader findings; nine vendor-only cycles; 120 external package import edges and zero runtime external-package imports.

Documentation integrity run **53237716946** passed on the same head. API accuracy run **53237717013** passed all four jobs (public API traceability and Chromium/Firefox/WebKit parity). The full CI run **53237717012** remains pending with no jobs started. The new async_hooks native identity and browser-condition tests are therefore recorded as added, not yet as passed; the move is not accepted until the full Node matrix executes those tests.


### ARCH-MIG-005 second extraction — Node OS provider

The second extraction keeps the same narrow provider/facade boundary and does not alter the package export map or declaration files. The native Node OS passthrough is now in `src/env/node/os.cjs` and `src/env/node/os.mjs`; the public `src/node/os.cjs` and `.mjs` paths remain facades. Browser/worker metadata remains in the existing `src/node/os-browser.*` files and retains its neutral sentinel behavior. No OS values are synthesized in the Node provider.

The extraction required a generator adjustment because `scripts/generate-esm.cjs` previously hard-coded `src/node/os.mjs` to re-export `node:os` directly. Its Node OS special case now generates the compatibility facade to `../env/node/os.mjs`; `src/node/os.mjs` is synchronized with that generated output. The Node path provider special case is unchanged. This keeps `npm run test:generated` as a meaningful guard rather than hand-maintaining a generated ESM file.

The public export `./node/os` is unchanged: Node require/import still resolve through the existing `src/node/os.*` paths, and the browser conditional targets remain `src/node/os-browser.*`. New focused tests in `test/node/exports.test.mjs` assert strict CommonJS object identity with `require('node:os')`, ESM default and named export identity, and browser facade sentinels. The same test file now also asserts the previously added `async_hooks` CJS/ESM native identity contract. These tests are committed but remain pending execution on the current PR head; no test result is claimed here.

The source move, generator update, and compatibility facades are reversible as a single tranche. Rollback consists of reverting the provider/facade/generator/test commits and restoring the original `src/node/os.*` native passthrough files; the package export map and public declarations need no rollback because they were not changed. The refreshed ownership inventory pins source head `a16b1fa8edece6954e2494e0657b1bfc670c815b` and root tree `7fbcaa6decca2f3214b0b1fab910d88123e1158c`, with 1,233 tracked `src/` files, 995 runtime modules (948 JS/TS and 47 native), and 238 supporting artifacts. The old public OS facade records are now owned by `compat`; the two new provider records are owned by `env`.

**Gate:** do not accept this tranche or begin another extraction until exact-head architecture audit, generated-source check, Node API tests, browser parity, package/tarball validation and full required CI complete. The previous full CI run for the async_hooks-only head remained pending; this new source head has not yet been validated by CI.


### Exact-head verification and outstanding blocker — second env tranche

The second extraction's ownership snapshot is pinned to source head `a096473a0bdf657eb19e7459c8b341a8f05d3739` and root tree `38d80cd9e972fbcd8c95b0516e9f7ff25afad4bf`. The current integration head additionally contains the refreshed inventory, documentation, release metadata and test coverage; no source files changed after the pinned source head.

- Architecture layer audit run **53241364569** passed on integration head `b393aa422756775c8277b334ccd2d7a6fffdac8f`.
- Documentation architecture integrity run **53241364596** passed on the same head. An earlier docs-integrity failure on head `03fabbdb45abe4eb83ee1e5803bd827fb36f8359` was caused by stale derived release metadata in `package.json` after concurrent TS-022/EARTH-001 roadmap claims; `package.json` was regenerated from the release policy and current registry. A subsequent API-doc generation failure was avoided by retaining the original public OS JSDoc summary while changing only the implementation delegation; generated API documentation therefore remains stable.
- API accuracy run **53241364679**: the `test-api` job fails in the strict TypeScript contract pass at `conformance/earth/contracts.mts:46`. The error is in the concurrent EARTH-001/TS-022 contract work (commit `c793d91543fa23a390c18e0c1694d39e1461bb6d`): a literal-CRS `EarthCoordinateValue` is rejected as an `EarthCoordinateValue` in the broad `EarthPolygon` ring contract. The failure is outside the env provider diff; no Earth contract was modified in this migration. Browser Chromium parity passed in that run; the overall API workflow had not completed at the time of this log entry.
- Full CI run **53241364597** was pending without jobs started at the time of this log entry. The previous CI run on the prior head was cancelled when newer PR commits superseded it.

**Disposition:** ARCH-MIG-005 remains in progress. The two env extractions are committed, but neither is accepted as fully validated until the exact current head passes generated-source, package/tarball, Node tests, browser parity and full CI. The unrelated Earth type error is preserved and escalated in PR #212 rather than silently altered in the env migration. No third env source move is authorized while the P1 API-accuracy gate is red or full CI is pending. The next low-risk candidate identified for later review is the Node `path` native passthrough, but it remains unclaimed/unmoved until this gate closes.


### Latest shared-branch verification — concurrent documentation/type blockers

The shared branch advanced after the previous verification note with a concurrent commit registering `DOC-TS-CONTRACT-001`. On head `987cd1637b5afba9a4edeeb082b1a0b3bcc8c3ac`:

- Architecture layer audit run **53241664413** passed.
- Documentation architecture integrity run **53241664486** failed before publication validation because the new `DOC-TS-CONTRACT-001` record in `conformance/documentation-registry.json` uses unsupported status `machine_source_manual_evidence`, pairs it with `machine_registry` authority (a disallowed combination), and supplies an empty `output_paths` array. The failure was reported in PR #212; the env migration did not modify this record.
- API accuracy run **53241664437**: `test-api` failed in the strict type-contract stage at `conformance/earth/contracts.mts:46` with the literal CRS id assignability error already recorded above. Chromium and Firefox browser parity passed; WebKit parity was still running at the time of this update.
- Full CI run **53241664436** remained pending with no jobs started.

These are active shared-branch blockers, not evidence of a defect in the Node OS provider. The branch also contains concurrent TS-022/EARTH-001 and documentation-audit work under other claims. Preserve those changes and their ownership; do not rewrite or revert them as part of ARCH-MIG-005. Until the documentation record is corrected, the Earth type-contract error is resolved by its owner, and full CI passes, ARCH-MIG-005 remains in progress and no further env module is moved.


### Follow-up after concurrent documentation fixes

The shared-branch documentation owner subsequently corrected the new TS contract documentation entry and regenerated its inventory publication. On head `639f539b29f16814282ecf6408b347b137849d14`:

- Architecture layer audit run **53242009880** passed.
- Documentation architecture integrity run **53242009842** passed, including repository-wide documentation inventory validation. The earlier DOC-TS-CONTRACT-001 status/output-path and missing DOC-STANDARDS-001 ownership failures are therefore resolved on this head.
- API accuracy run **53242009862** completed all three browser parity jobs successfully (Chromium, Firefox and WebKit), but its `test-api` job still fails in strict TypeScript contracts at `conformance/earth/contracts.mts:46` with the same literal-CRS assignability error. The API workflow is red for that independent Earth contract issue.
- Full CI run **53242009858** remains pending without jobs started.

The env source/generator/test changes have reached the API workflow's generated-documentation verification stage without a generated-doc mismatch; the remaining `test-api` failure is the Earth type-contract issue above. ARCH-MIG-005 remains open pending resolution of that shared-branch P1 failure and successful full CI. No further source move is made in this tranche.


### Follow-up after shared-branch blocker resolution — API gate green

The shared-branch owners corrected the documentation inventory ownership and the Earth generic-CRS fixture. On head `ba52c79ec99718219809de3808a2d804c2bc4790`:

- Architecture layer audit run **53242184934** passed.
- Documentation architecture integrity run **53242184848** passed.
- API accuracy run **53242184863** passed, including `test-api` and Chromium, Firefox and WebKit parity. This confirms the prior Earth type-contract failure is resolved on this head.
- Full CI run **53242184825** was still pending with no jobs started at the time of this update.

The two provider extractions remain the only ARCH-MIG-005 physical moves: Node `async_hooks` and Node `os`. Their native CJS/ESM identity and browser-condition tests are present in `test/node/exports.test.mjs`; the full CI run is still required to execute the Node test suite, generated-source checks, package lifecycle/tarball validation and the complete matrix on the migration head. No further env module is moved before that full CI result.


### ARCH-MIG-005 third extraction — Node path provider

After the async_hooks and OS tranches passed the full Node/browser/provider CI matrix, the third small env extraction was committed. The native Node path passthrough now lives in `src/env/node/path.cjs` and `src/env/node/path.mjs`; the public `src/node/path.cjs` and generated `.mjs` paths remain compatibility facades. The Node provider preserves the native platform-selected default plus `posix` and `win32` namespaces. The browser/worker `src/node/path-browser.*` implementation remains the separate portable POSIX subset; it does not gain or claim win32 semantics.

The ESM generator now emits the legacy Node path ESM facade to `../env/node/path.mjs`. Its existing browser path generation remains unchanged. Package export map and declaration files are unchanged: `./node/path` continues to route Node require/import through the same public paths, while browser conditions continue to select `src/node/path-browser.*`.

Focused tests in `test/node/exports.test.mjs` assert strict CJS identity, ESM default and named export identity, preservation of native `posix`/`win32` references, unchanged browser conditional targets, and portable browser POSIX behavior. The tests are committed; exact-head CI is pending for this third tranche.

Ownership inventory source head: `e11c2982a87a0d795d357105f14cb7bd10926652`; root tree: `54355a6fd6ae5bf6a6f48d053eb38a93210d8468`. The two old public path records are now owned by `compat`; the two new provider records are owned by `env`. Counts are 1,235 tracked `src/` files, 997 runtime modules (950 JS/TS and 47 native), and 238 supporting artifacts. Layer memberships now report env 234 and compat 245; single-layer modules 936, multi-layer 41, and layerless composition roots 20.

Rollback is one reversible tranche: revert the new env provider pair, restore the original `src/node/path.cjs` native passthrough and generator's direct `node:path` ESM special case, restore the original generated `src/node/path.mjs`, and remove the path identity test. Package exports and declarations need no rollback because they were not changed.

**Gate:** do not move another provider until the exact current head passes architecture audit, generated-source/API checks, Node 18/20/22/24 full tests, browser parity, lifecycle-aware packaging and clean-consumer install, and native/provider provenance checks.


### Exact-head validation — third env tranche accepted

The Node path tranche passed the full required CI matrix on head `80f8ea3ab169526e81c3bfa5b35450e7be38f007`:

- Architecture layer audit **53244345590**: passed.
- Documentation architecture integrity **53244345544**: passed.
- API accuracy **53244345339**: passed, including Chromium, Firefox and WebKit.
- Full CI **53244345394**: passed. Impact plan selected T3 full-matrix validation. Node 18, 20, 22 and 24 all passed; Chromium, Firefox, WebKit and Edge passed; provider provenance, runtime interoperability, generated prerequisites, report and test-run ledger passed.
- The Node 18/20/22/24 job logs each show successful `async_hooks`, `os` and `path` facade CJS/ESM identity subtests. Node 22 additionally verified native provider/package contents, completed `npm run test:bundle`, packed the package with lifecycle hooks, and loaded `crossjs` from a clean consumer install.

This validates the first three small ARCH-MIG-005 extractions as one incremental series. The package export map and public declarations remain unchanged; old entrypoints and browser condition targets remain intact. ARCH-MIG-005 remains in progress pending the remaining env ownership candidates; no fourth move has been made yet.


### ARCH-MIG-005 fourth extraction — Node util/types provider

The fourth env extraction moves the native Node `node:util/types` passthrough into `src/env/node/util-types.cjs` and `.mjs`. Existing `src/node/util-types.cjs` and `.mjs` remain public compatibility facades. Unlike path and OS, the existing ESM provider was hand-maintained rather than generated by `scripts/generate-esm.cjs`, so no generator special case was needed. Browser/worker `util-types-browser.*` explicit-unavailable facades remain unchanged; package export conditions and public declaration files are unchanged.

Focused tests in `test/node/exports.test.mjs` assert native CJS object identity, ESM default and named export identity, unchanged browser conditional targets, and the explicit `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM` behavior of the browser facade. These tests are committed; exact-head validation for this fourth tranche is pending.

Ownership inventory source head: `f3f115b615708cc912cbb719e249c02aa9662341`; root tree: `786af7cec49261d64eecb0eb058aa9440b5d5b31`. The two old public util/types records are now owned by `compat`; the two new provider records are owned by `env`. Counts are 1,237 tracked `src/` files, 999 runtime modules (952 JS/TS and 47 native), and 238 supporting artifacts. Layer memberships now report env 236 and compat 247; single-layer modules 938, multi-layer 41, and layerless composition roots 20.

Rollback is one reversible tranche: revert the new env provider pair, restore the original `src/node/util-types.cjs` native passthrough and original ESM native re-export, and remove the util/types identity/unavailable test. Package exports and declarations need no rollback because they were not changed.

**Gate:** do not move another provider until the exact current head passes architecture audit, documentation integrity, API accuracy, generated-source checks, Node 18/20/22/24 full tests, browser parity, lifecycle-aware packaging and clean-consumer install, and native/provider provenance checks.


### Exact-head validation — fourth env tranche accepted

The Node util/types tranche passed the full required CI matrix on head `e1aaf06700a306fc19a97e884732913d0f9fcdb5`:

- Architecture layer audit **53245199773**: passed.
- Documentation architecture integrity **53245199844**: passed.
- API accuracy **53245199769**: passed, including Chromium, Firefox and WebKit.
- Full CI **53245199788**: passed. Impact plan selected T3 full-matrix validation. Node 18, 20, 22 and 24 all passed; Chromium, Firefox, WebKit and Edge passed; provider provenance, runtime interoperability, generated prerequisites, report and test-run ledger passed.
- The Node 18/20/22/24 job logs each show successful `async_hooks`, `os`, `path` and `util/types` facade CJS/ESM identity subtests. Node 22 additionally verified native provider/package contents, completed `npm run test:bundle`, packed the package with lifecycle hooks, and loaded `crossjs` from a clean consumer install.

This validates four small ARCH-MIG-005 provider extractions as an incremental series. Package exports and public declarations remain unchanged; old entrypoints and browser conditional targets remain intact. ARCH-MIG-005 remains in progress pending the remaining env ownership candidates; no fifth move has been made yet.


### ARCH-MIG-005 fifth extraction — Node test runner provider

The fifth env extraction moves the native Node `node:test` passthrough into `src/env/node/test.cjs` and `.mjs`. Existing `src/node/test.cjs` and `.mjs` remain public compatibility facades. The browser/worker `src/node/test-browser.*` explicit-unavailable facade remains unchanged. Package export conditions and public declaration files are unchanged. The ESM entrypoint is hand-maintained rather than generator-backed, so no generator special case was needed.

Focused tests in `test/node/exports.test.mjs` assert native CJS object identity, ESM default and named export identity, unchanged browser conditional targets, and explicit `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM` behavior when the browser test facade is invoked. These tests are committed; exact-head validation for this fifth tranche is pending.

Ownership inventory source head: `424b9838b9426a23d0559864247a2b781e0adcbe`; root tree: `d0f1b6ab6f40ab452954fbbd6cc277911eac3cfa`. The two old public test-runner records are now owned by `compat`; the two new provider records are owned by `env`. Counts are 1,239 tracked `src/` files, 1,001 runtime modules (954 JS/TS and 47 native), and 238 supporting artifacts. Layer memberships now report env 238 and compat 249; single-layer modules 940, multi-layer 41, and layerless composition roots 20.

Rollback is one reversible tranche: revert the new env provider pair, restore the original `src/node/test.cjs` native passthrough and original ESM native re-export, and remove the test-runner identity/unavailable test. Package exports and declarations need no rollback because they were not changed.

**Gate:** do not move another provider until the exact current head passes architecture audit, documentation integrity, API accuracy, generated-source checks, Node 18/20/22/24 full tests, browser parity, lifecycle-aware packaging and clean-consumer install, and native/provider provenance checks.
