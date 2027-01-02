# CrossJS dependency internalization and production-boundary plan

**Status:** Initial evidence-backed draft for ARCH-MIG-003.  
**Authority:** [Core architecture](CORE-ARCHITECTURE.md), especially its no-external-JavaScript production rule.  
**Migration context:** [Layered architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md).

## 1. Policy

- JavaScript used by production code must be internalized into CrossJS-owned source, with upstream license/provenance notices preserved.
- The top-level `vendor/` directory is development-only staging. It must not be required by production code or included in production package artifacts.
- External JavaScript packages are not acceptable production dependencies, including optional peer dependencies.
- Non-JavaScript providers are permitted only as optional impossible-in-JavaScript capabilities or significant accelerators with a complete pure-JavaScript fallback. Prefer supplied binaries; otherwise provide source when licensing permits.
- Development/build tooling may use external JavaScript packages, but must be demonstrably isolated from published runtime artifacts.

## 2. Initial repository findings

### 2.1 Package publication boundary

At the start of the ARCH-MIG-003 audit, the root `package.json` `files` allowlist included all three of `src/`, `vendor/` and `binaries/`. The top-level `vendor/` tree contained **336 tracked files**, including the `vendor/node_modules/` staging tree, a staged `js-pytorch` source snapshot, lockfiles, manifests and other research packages.

The top-level `vendor/` tree is development/research staging, not a production runtime dependency. **Resolved on 2027-01-02:** `vendor/` and its now-redundant staging-package negations have been removed from the root package `files` allowlist, and the provider-packaging verifier now rejects any top-level `vendor/` path in the npm pack file list. The source checkout retains the tree for development and provenance research. This resolves the allowlist configuration finding; actual tarball inclusion and consumer-install behavior remain unverified until the exact-head CI packaging check passes.

### 2.2 Resolved production loader boundaries

Undici is no longer a production runtime dependency. The lazy external `import("undici")` path and optional peer declaration were removed from the root package and lock metadata. `resolveHttpFetch()` and `resolveWebSocket()` now use host-native APIs only and return explicit unavailable errors when the host lacks the relevant API. The deprecated `./web/undici-vendor` export remains as a compatibility alias surface, but its loader reports that external Undici loading is disabled and its getters reject; it performs no package resolution. This deliberately removes the Node 18/20 optional WebSocket fallback rather than violating the no-external-JavaScript production policy. Consumers needing WebSocket must supply a host-native implementation on the target runtime.

RealDOM 2.1.40 is loaded from `src/web/vendor/@webqit/realdom/src/index.js`. Its required observer/util runtime closure is also under CrossJS-owned `src/web/vendor/@webqit` paths. Upstream MIT licenses, exact npm tarball integrity and CrossJS patch notes are retained beside the source. The prior staging copies under `vendor/node_modules/@webqit/{realdom,observer,util}` are development provenance only and are excluded from the published package allowlist.

### 2.4 Production JavaScript loader and staging reconciliation

The current source-level literal scan now reports zero production references into the top-level `vendor/node_modules` tree. The two previously identified loader boundaries have distinct resolutions:

| Loader | Target / closure | Evidence | Disposition |
|---|---|---|---|
| `src/web/http-adapters.js`, `src/web/fetch-http.js`, `src/web/websocket.js` | No external Undici import remains. | The root peer declaration and lock metadata are removed; the source adapter retains deprecated aliases that return an explicit unavailable result without resolving a package. | External JavaScript fallback removed. Fetch and WebSocket require host-native providers; missing APIs fail clearly.
| `src/web/dom-realtime.js` | `./vendor/@webqit/realdom/src/index.js` | RealDOM 2.1.40 source, its runtime observer/util closure and all three MIT licenses are copied into `src/web/vendor/@webqit`; exact npm tarball integrity and upstream metadata are recorded in adjacent `UPSTREAM.json` files. | Source-internalized. Production loader resolves only CrossJS-owned `src/` files; the old staging copy is no longer imported. |

The RealDOM source closure has now been copied into CrossJS-owned `src/web/vendor/@webqit/{realdom,observer,util}` paths, including upstream MIT license files, the existing `CROSSJS-PATCHES.md`, and exact-version/tarball-integrity `UPSTREAM.json` records. `src/web/dom-realtime.js` loads that source tree directly; the previous `vendor/node_modules` path is no longer a production loader. The old staging packages remain only for development provenance and are explicitly excluded from the published package; runtime imports resolve solely to the internalized `src/` closure.

The vendor staging package still declares 48 direct development/research dependencies and a local `crossjs` self-reference. The root package `files` allowlist no longer includes `vendor/`; the staging package and lockfile remain in the source checkout for development and provenance research only. This resolves the package allowlist configuration, but the dependency graph must still be checked for any computed or indirect source reference to the top-level staging tree, and the normal lifecycle-aware npm pack plus consumer-install checks remain required.

The root package lock is maintained separately from the vendor staging lock. Undici is not declared in either production dependency metadata or the vendor package. Its historical version/license record is retained only for provenance research and is not a runtime dependency.

### 2.5 Non-JavaScript provider audit

Non-JavaScript providers are classified as `env` implementations behind CrossJS-owned compatibility or capability facades. They are not JavaScript package dependencies, but their optionality, ABI, platform coverage, integrity, licensing and no-provider behavior are part of the production contract.

| Provider | Source / artifact evidence | Current boundary | Remaining acceptance evidence |
|---|---|---|---|
| Node Canvas | C++ Node-API source under `src/node/canvas/src/`; `binding.gyp` compiles the addon against Cairo/Pango, FreeType and PNG, with optional JPEG/GIF/RSVG support. | Native Node host provider; the public Canvas facade and software renderer are separate compatibility/semantic surfaces. | Prove optional build behavior and fallback behavior on supported platforms; audit native ABI, system-library licensing, package contents and clean-install absence behavior. |
| WebRTC | Pinned MPL-2.0 TypeScript/C++ source under `src/web/webrtc/upstream`; source compiles to `src/web/webrtc/vendor/dist`. Native Node-API v8 artifacts are declared in `binaries/webrtc/manifest.json`, which now records the immutable upstream commit, MPL-2.0 license and Node-API v8 ABI explicitly. | Optional Node 20+ provider; browser-native WebRTC wins. Current upstream subset is peer connections and data channels, not media tracks/transceivers/codecs. | Validate all eight target artifacts against their declared size/SHA-256 in CI, no-artifact behavior and native shared-library closure. The upstream commit, license and ABI are now structured manifest fields. |
| WebGPU / Dawn | Internalized JavaScript wrapper under `src/web/webgpu`; five native Dawn artifacts in `binaries/webgpu/manifest.json`, with explicit target, byte size and SHA-256; the wrapper release commit and separate MIT package / BSD-3-Clause Dawn license notices are recorded. | Optional Node provider; browser `navigator.gpu` wins. No pure-JavaScript WebGPU polyfill is claimed. | Validate all five artifacts, target detection and absent/unsupported-platform behavior; qualify the still-unknown Node ABI and GPU-driver/runtime requirements. |
| Native Canvas dependencies | Cairo, Pango, FreeType, libpng and optional codec/vector libraries are discovered by the native build configuration. | System/native build dependencies, not runtime JavaScript packages. | Record minimum supported versions, OS packaging expectations and whether each optional feature is disabled or fails clearly when unavailable. |

The WebRTC and Dawn fetch scripts perform SHA-256 and size checks before atomically placing extracted/downloaded artifacts. That is meaningful integrity evidence, but it does not by itself prove that all eight WebRTC or all five Dawn binaries are present in every published tarball, that each target loads successfully, or that missing artifacts fail without corrupting native-first browser behavior. Those checks must be run by CI on the exact shared-branch head and captured as provider evidence. The Canvas provider is a separate system-library-linked addon; it must not be treated as equivalent to self-contained prebuilt WebRTC/Dawn artifacts.

### 2.3 Other recorded vendor states

| Upstream component | Current recorded state | Migration disposition |
|---|---|---|
| Undici | No runtime dependency or loader; deprecated adapter aliases remain | External JavaScript fallback removed to satisfy the no-external-JavaScript production rule. Host-native Fetch/WebSocket are required; missing capability behavior is covered by focused tests. |
| WebGPU / Dawn wrapper | JS wrapper internalized under `src/web/webgpu`; native binaries under `binaries/` | Retain as an optional environment provider; validate binary manifest, hashes, supported OS/architecture and absence path. |
| GPU.js 2.24.2 | Internalized under `src/util/gpu`; loaded lazily; CPU mock implementation also internalized | Provenance is now pinned to upstream tag 2.24.2 / commit `f432419abe138b0900aad3631e1a59a89092adce`, byte-identical source blob and retained full MIT notice. Remaining work is API/behavioral qualification and provider benchmark evidence, not source-license discovery. |
| IndexedDB 0.0.1 | Implementation internalized under `src/web/indexeddb`; helper closure under `src/util/bigeasy` | Local source closure and MIT notice are verified; native-first browser path and opt-in Node backend are explicit. Upstream immutable commit is not yet pinned; exact-head persistence and consumer-install tests remain pending. |
| WebGL headless provider (`gl`) | Optional dynamic import in `src/web/webgl.js`; not bundled | Consumer-provided optional native provider, not required by the default package path and intentionally not declared as a root dependency. Version 8.1.6 and BSD-2-Clause are recorded; immutable upstream commit, full license text and platform qualification remain open. |
| Wasmtime bindings (`wasmtime`, `@bytecodealliance/wasmtime`) | Explicit-call optional dynamic import candidates in `src/web/wasmtime-bridge.js`; not bundled | Classified as consumer-provided optional providers; the default WASI path uses host WebAssembly. No root dependency is declared. Package identity/version/license/ABI/platform qualification remain unverified. |
| Dawn / node-webgpu 0.6.2 | Native binaries packaged under `binaries/webgpu`; five target assets hash-pinned | Release tag/commit and binary hashes are recorded. node-webgpu package metadata declares MIT but the tagged source tree has no standalone MIT LICENSE; Dawn component has a separate retained BSD-3-Clause notice. Dawn source revision remains unpinned. |
| WebRTC 1.1.0 | Source internalized under `src/web/webrtc/upstream`; native binaries packaged | Treat native binaries as an optional non-JS provider; verify capability/absence behavior, Node-API version, integrity and platform coverage. |
| node-canvas | Native C/C++ implementation under `src/node/canvas`; `node-addon-api` recorded build-time-only | Audit as an optional native provider; keep JS build tooling out of runtime dependency metadata. |
| js-pytorch 0.7.2 | Source-only staging snapshot under `vendor/js-pytorch`; not integrated | Keep staging-only; do not install upstream GPU dependency. If selected later, adapt to CrossJS's internal GPU implementation and separate Node filesystem persistence. |
| @webqit packages | RealDOM 2.1.40 plus its observer/util runtime closure is copied under `src/web/vendor/@webqit` with licenses and upstream integrity records; other staged WebQit packages remain vendor-only | Keep the selected RealDOM closure source-internalized. Audit unrelated staged packages separately; no production import may resolve through top-level `vendor/node_modules`. |
| d3, ml-matrix, rbush, flatbush, etc. | Research-only packages staged under `vendor/node_modules` | Research references only; implement selected behavior internally or independently after API/license/performance evaluation. Never add them to production runtime dependencies. |
| core-js bundle | Vendored bundle under `src/es/core-js.bundle.js` | Already inside the source tree, but still requires provenance/license, generated-source, feature ownership and bundle reachability audit. "In src" alone does not prove complete internalization. |
| ProtobufJS | Upstream source under `src/util/protobufjs/upstream`; local browser bundles generated by a build script | Treat as internalized source/build pipeline; verify license notices, generated reproducibility and no consumer package resolution. |
| Cesium glTF source | Upstream source imports `@cesium/core`; `scripts/build-gltf.mjs` aliases that specifier to local `src/util/io/gltf/core.mjs` and bundles CJS/ESM outputs | Record as a build-time alias, not an external production package dependency; test that emitted bundles contain no unresolved `@cesium/core` import. |

The root manifest no longer lists `gpu.js` or `indexeddb` as peer dependencies. Source review confirms that `src/util/gpu.cjs` loads the internalized `src/util/gpu/vendor.js` bundle and `src/web/indexeddb.js` loads its local `./indexeddb/indexeddb.js` backend. The declarations and optional metadata were removed from both package manifests. This removes stale external peer metadata; exact-head runtime and consumer compatibility tests remain required.

## 3. Required audit and migration sequence

1. **Reachability inventory:** map every runtime import, dynamic import, loader, build alias, package export, prepack/build step and generated output to its source.
2. **Provenance inventory:** record upstream URL, exact version/commit, license, notices, local patches, generation method, transitive closure and whether the code is first-party, internalized, staging-only or native.
6. **Peer cleanup:** the obsolete `gpu.js` and `indexeddb` peer declarations have been removed after confirming that production code resolves the internalized CrossJS implementations. The GPU.js exact source pin and full MIT notice are now retained. Run exact-head runtime and consumer compatibility suites before closing this item.
4. **Undici decision:** the external fallback was removed to satisfy the no-external-JavaScript production rule. Keep the native-only capability contract and test explicit unavailable behavior on Node versions without native WebSocket; do not reintroduce a package loader without a new architecture decision.
5. **Vendor isolation:** `vendor/` has been removed from the root package `files` allowlist, and the provider-packaging verifier rejects any top-level `vendor/` path in the tarball. Keep `vendor/package.json` and lockfiles in the source checkout for development-only staging. Exact-head dependency-graph and npm-pack/consumer-install evidence remains an acceptance gate.
7. **Optional native-provider imports:** `gl`, `wasmtime` and `@bytecodealliance/wasmtime` are dynamically imported candidates but have no root optional peer declarations. Confirm package identities, licenses, supported versions and the no-external-JavaScript/native-provider exception before keeping these loaders in production; otherwise remove or replace them with injected-only providers.
7. **Production verification:** scan packed artifacts and runtime import graphs for top-level vendor paths and external JS packages. Test package installation without `vendor/`, all supported conditional exports, and optional native-provider absence.
8. **Enforcement:** make the package-boundary check blocking only after it accurately distinguishes production code, generated/internalized source, development tooling and staging.

## 4. Acceptance criteria

- No production entry point imports or dynamically loads code from top-level `vendor/`.
- Published npm tarballs do not include top-level staging `vendor/` or its `node_modules` tree.
- No undeclared external JavaScript runtime dependency remains. Any intentionally optional peer provider must be explicitly declared, lazy-loaded, capability-gated, version-compatible with the engine range, and covered by peer-present/peer-absent tests.
- Build/test tooling may use staging dependencies only in development and cannot leak them into published output.
- Every internalized source retains required license/provenance notices and reproducible generation instructions.
- Native providers remain optional, integrity-checked and covered by supported-platform and absence tests.
- Host-native and internalized alternatives pass the same contract tests before selection.
- Consumer install, CJS/ESM, Node/browser/worker, API accuracy and package tarball tests pass on the exact candidate commit.


## 5. Current report-only audit evidence

The deterministic provenance snapshot at `conformance/dependency-provenance.json` is generated from the current root package, vendor manifest/lock and tracked JavaScript/TypeScript source.

Current source-backed findings:

- The literal source scan reports **zero** production references into `vendor/node_modules`; there are no broken vendor loader targets.
- The root package has zero external JavaScript peer declarations. This does not mean there are no optional external provider imports: `gl`, `wasmtime` and `@bytecodealliance/wasmtime` remain candidate native-provider loaders with no optional peer declarations and require a policy/metadata decision.
- Undici is no longer a production runtime dependency. The root package and lock no longer declare it, the Fetch/WebSocket resolver modules contain no external import, and the deprecated adapter aliases do not resolve a package. The report records Undici as a historical provenance/research item with no runtime call sites.
- The root package `files` allowlist now excludes the entire top-level `vendor/` staging tree. The verifier rejects any such path in the package file list; exact-head lifecycle-aware npm-pack and consumer-install evidence remains pending.
- The root package has zero external JavaScript peer declarations. This is not equivalent to zero optional external imports: `gl` and Wasmtime candidates remain in source and need an explicit provider-policy/metadata disposition.

The source scan is intentionally report-only: it detects literal paths and known loader call sites, not every computed import or runtime-reachable edge. Reconcile it with the dependency graph and source-level provider review. A clean literal scan is not proof of no external JavaScript runtime dependency.

## 6. ARCH-MIG-003 executable audit and loader decisions

The executable audit and focused tests are maintained in:

- `scripts/dependencies/audit-provenance.cjs`
- `test/vendor/dependency-provenance.test.cjs`
- `conformance/dependency-provenance.json`

The tests verify the RealDOM internalized source closure and licenses, absence of vendor runtime loaders, no external Undici peer or fallback call sites, zero obsolete gpu.js/indexeddb peer declarations, top-level vendor allowlist exclusion, provenance record structure and deterministic snapshot freshness.

### Undici decision

The external Undici fallback was removed rather than internalized. This satisfies the no-external-JavaScript production rule, but intentionally removes the Node 18/20 WebSocket fallback previously available when a consumer supplied Undici. The native-only resolver now returns an explicit unavailable error if the target has no native WebSocket. The deprecated `./web/undici-vendor` export remains for API compatibility, but its load function returns an unavailable result and its getter functions reject without package resolution.

Node global Fetch/Request/Response/Headers/FormData are available from Node 18. Node's global WebSocket is only available in newer Node releases; therefore the capability reduction is real and must remain visible in API documentation and matrix tests. Do not infer WebSocket availability from Node version strings—probe the target object.

### RealDOM decision

RealDOM's production source path is fully inside `src/`. The staging package copies under `vendor/node_modules/@webqit/{realdom,observer,util}` are development provenance only and are excluded from the published package. The package verification script rejects every path under the top-level vendor/ staging tree and requires the source entrypoint, upstream metadata and all MIT notices.

## 7. Non-JavaScript provider packaging and CI evidence

The provider packaging verifier is `scripts/verify-provider-packaging.cjs`. The CI Node matrix invokes it after `npm pack --dry-run --json --ignore-scripts` and before runtime tests. It checks:

- Internalized RealDOM source entrypoint and all three MIT license/provenance files are present.
- The entire top-level vendor/ development staging tree is absent from the package file list, including the RealDOM staging copies.
- WebRTC and Dawn provider manifests are present.
- The host Dawn binary exists, has the manifest-declared byte size and SHA-256, and is included in the package file list.
- On Node 20+, the host WebRTC Node-API artifact exists, matches the manifest-declared size and SHA-256, and is included in the package file list.

The verifier and CI wiring check that the Canvas binding configuration, native addon entrypoint and license are present; the WebRTC notice/upstream license/package metadata and Dawn Node adapter are present; and the downloaded host WebRTC/Dawn artifacts match manifest-declared byte size and SHA-256 and are in the package file list. Acceptance still requires a successful exact-head CI run. The first CI attempt exposed a parser defect rather than a provider-content defect: npm emitted lifecycle-hook text before the `--json` payload, and the verifier treated the first/last square brackets as the JSON array. The verifier now delegates to `scripts/lib/parse-npm-pack-output.cjs`, which extracts a syntactically valid JSON array while respecting quoted strings; focused parser tests cover lifecycle noise and embedded brackets. This repair itself still requires an exact-head CI run. The manifests describe eight WebRTC targets and five Dawn targets; the current CI check verifies the host artifacts it downloads on the Linux Node matrix, not every platform artifact. Full matrix artifact presence/loadability and unsupported-platform absence behavior remain open.

Node Canvas is different: its C++ Node-API addon links to system Cairo/Pango/FreeType/PNG and optional image/vector libraries. The packaging check must not imply that these system libraries are bundled or that every host can build the addon. Native ABI, build prerequisites, package inclusion and no-addon fallback behavior remain explicit acceptance evidence.

## 8. Remaining acceptance and migration gate

ARCH-MIG-003 remains open until all of the following are evidenced on the exact candidate head:

1. Focused provenance tests and generated snapshot check pass.
5. The root package has zero external JavaScript peer declarations. The internalized GPU.js and IndexedDB entrypoints resolve local source; exact-head npm-pack/consumer-install tests and optional native-provider metadata decisions remain required before closing ARCH-MIG-003.
3. Dawn and WebRTC host artifacts pass manifest size/SHA checks and package inclusion checks on the supported Node matrix; platform limitations and missing-artifact behavior are explicit.
4. Canvas build/provider prerequisites, optionality and absence behavior are tested on supported hosts.
5. The root package has zero external JavaScript peer declarations. Before completion, exact-head API/runtime and consumer-install tests must demonstrate that internalized GPU.js and IndexedDB resolve locally and that optional native-provider imports are correctly declared, injected or absent.
6. No external JavaScript runtime loader remains unreviewed; computed imports and dynamic providers are reconciled with the dependency graph.
7. Exact-head CI is green. No local test or package-build result is substituted for CI evidence.

ARCH-MIG-004 must remain unclaimed until ARCH-MIG-002 and ARCH-MIG-003 meet their acceptance criteria. Once unblocked, it reconciles each source module's final target owner, split-layer dependencies, public export/declaration preservation and migration order; it must not convert provisional inventory assignments into source moves without dependency and test evidence.


## 9. Follow-up publication and peer-dependency decisions

**Source-level decision recorded on 2027-01-02; exact-head packaging verification remains pending.**

The root package no longer advertises `gpu.js` or `indexeddb` as optional peer dependencies. Both implementations are already internalized and the production source resolves CrossJS-owned modules:

- `src/util/gpu.cjs` lazily loads the bundled `src/util/gpu/vendor.js` implementation. It does not resolve a consumer-installed `gpu.js` package.
- `src/web/indexeddb.js` loads its local `./indexeddb/indexeddb.js` backend and its local lifecycle support. It does not resolve a consumer-installed `indexeddb` package.

The two peer declarations and their optional metadata have therefore been removed from `package.json` and the root package-lock entry. This is a package-metadata cleanup; it does not remove either internalized implementation or alter the CrossJS runtime loader paths.

The top-level `vendor/` directory is development/research staging, not a production runtime dependency. It has been removed from the root package `files` allowlist, including the now-redundant per-package negation entries. The provider-packaging verifier now fails if any path under the top-level `vendor/` tree appears in the npm pack file list. The source checkout retains `vendor/` for audit, research and development workflows.

The generated dependency-provenance snapshot now records zero external peer dependencies and that the top-level vendor tree is excluded by the package allowlist. This is **not** tarball evidence: `tarballInclusionVerified` remains false until the normal lifecycle-aware `npm pack --dry-run --json` verifier passes on the exact candidate head and a consumer-install smoke test is recorded. ARCH-MIG-003 remains open until that CI evidence and the remaining native provider/platform/absence-path requirements pass.


### 2.6 ARCH-MIG-003 revalidation findings — 2027-01-02

The source-backed provider review confirms three materially different native-provider models; they must not be collapsed into one generic "optional binary" category.

| Provider | Source/runtime boundary | Current metadata evidence | Open migration evidence |
|---|---|---|---|
| WebRTC | Internalized MPL-2.0 TypeScript/C++ source; browser-native constructors take precedence; Node backend is attempted only on Node 20+. The backend supports peer connections/data channels, not media tracks/transceivers/codecs. | `binaries/webrtc/manifest.json` pins upstream v1.1.0 and commit `ddb7a263b5e480dcc7f86f2aacb2689f0c37c535`, records eight OS/architecture/libc targets and archive byte-size/SHA-256. The fetcher verifies the archive before extraction. | Current exact-head CI must prove each packaged target, extracted addon/package entry, N-API v8 compatibility and explicit unsupported/missing behavior. The manifest still lacks structured license, ABI and runtime dependency closure fields; these remain linked through source/docs and need machine-checkable cross-links. |
| WebGPU / Dawn | Internalized JS wrapper; browser `navigator.gpu` takes precedence; Node Dawn is loaded only through the local packaged addon. No pure-JS WebGPU polyfill is claimed. | `binaries/webgpu/manifest.json` records five target binaries with sizes and SHA-256; fetcher verifies downloads. Vendor provenance records wrapper v0.6.2 and BSD-3-Clause. | `binaries/webgpu/manifest.json` now pins the node-webgpu v0.6.2 tag to commit `9e52a4b5eefbc08188fe4b7f9d96d2dd7040e513`. The wrapper package metadata declares MIT, while the bundled Dawn native component carries a separate BSD-3-Clause notice retained at `src/web/webgpu/LICENSE.dawn`; both are recorded separately rather than conflated. The Dawn source revision is not independently pinned. The exact Node-API/N-API ABI level and platform runtime/driver requirements remain unrecorded. The target list omits Linux arm64-musl. Do not infer support outside the five listed assets. |
| Node Canvas | Internalized node-canvas 3.2.5 C++ Node-API source, with MIT license and upstream commit retained. Explicit `npm run build:canvas` compiles against system Cairo/Pango/FreeType/libpng and optional JPEG/GIF/RSVG libraries. The JS adapter retains a software Canvas fallback when the native addon is absent. | Source and `binding.gyp` enumerate native sources and platform-specific system-library requirements; `src/node/canvas/README.md` records build prerequisites and fallback. | No dedicated machine-readable provider manifest records source revision/license/system-library versions/platform matrix. The optional build/fallback path and runtime linkage need CI evidence across supported hosts. Canvas is a system-linked source build, not a prebuilt Dawn/WebRTC artifact. |

**Packaging lifecycle finding:** root `package.json` runs `build-webrtc`, fetches all eight WebRTC archives, and fetches all five Dawn binaries during `prepack`. This is a package-production-time network dependency, not an install-time/runtime download. It currently means even a package intended for a single target prepares every listed target; this may be intentional for a multi-platform universal tarball, but must be documented and tested. A future target-specific pack mode must not silently publish a tarball missing supported target assets.

**Publication evidence gap:** `conformance/dependency-provenance.json` correctly reports `vendorIncludedByPackageAllowlist=false`, but `tarballInclusionVerified=false` and `evidence.tarballEvidence=null`. The `files` allowlist alone does not prove that lifecycle-generated provider binaries, generated JS or required licenses are in the final tarball, or that top-level vendor staging is absent. PR #207 now runs the normal `npm pack --json` lifecycle on Node 22, verifies all eight WebRTC and five Dawn target assets and their packaged presence, then installs the produced tarball into a clean consumer directory and loads the CommonJS entry. Other Node matrix jobs retain dry-run checks with scripts disabled to avoid repeating the all-target downloads. Exact-head CI must pass before this evidence is accepted; the check's logs and package artifact remain the evidence source.

**Audit interpretation:** the current provenance snapshot's zero static vendor runtime references and zero external peers are useful but bounded findings. They do not prove absence of computed loaders, all package imports being production-reachable, native provider success on every declared target, or complete package publication. The report's limitations must remain explicit while ARCH-MIG-003 is open.


### 2.7 Current integration snapshot and Canvas provider record gap — 2027-01-02

**Integration snapshot:** PR #207 is the sole open development PR for `dev/architecture-audit-quality`, at head `90c62740bb65a6712f5eb48ea5d3bdfa43b78ff9`. Exact-head workflow lookup returned Development lane policy success (run 53230118735); API accuracy in progress (53230118770); CI pending startup (53230118774); Documentation architecture integrity pending (53230118732); and Architecture layer audit pending (53230118786). At inspection, API accuracy had test-api, Chromium and WebKit jobs in progress and Firefox passed; architecture audit was in progress. The CI run had not yet exposed jobs. These are current workflow states only, not a pass. The failure queue contained no open entries at this snapshot.

**Canvas provenance gap confirmed from source:** the native node-canvas source is pinned by `src/node/canvas/LICENSE` to upstream commit `6a78c3b3b21393cb3c03e9e2350138908a12424b`, version 3.2.5 and MIT. `binding.gyp` explicitly links Pixman, Cairo, libpng, Pango/PangoCairo and FreeType on non-Windows builds, with optional JPEG, GIF and librsvg branches; Windows uses a GTK bundle and optional JPEG/GIF/RSVG branches. The adapter in `src/web/canvas.js` tries the Node addon only on Node, catches missing-addon/system-library failures, and retains `SoftwareCanvas` as a fallback. The provider inventory currently derives these facts from source text but has no corresponding machine-readable provider record; it reports an empty target list and leaves system-library/platform metadata unstructured. This is a provenance completeness gap, not evidence that the provider is unavailable or that all listed OS/architectures are qualified.

The next scoped improvement is to record the source-backed node-canvas provider facts in the existing provenance manifest and have the generated dependency-provenance report consume and validate that record. Do not infer a supported platform matrix or exact Node-API version from the current source; retain those as unknown/unqualified until explicit build evidence is available. The work remains within ARCH-MIG-003's existing file scope and does not change runtime selection or fallback behavior.


### 2.8 Canvas provider provenance made machine-readable — 2027-01-02

Added a structured `node-canvas` source/provider record to `vendor/manifest.json`, pinned to the MIT-licensed upstream commit `6a78c3b3b21393cb3c03e9e2350138908a12424b` and version 3.2.5. The record distinguishes this source-built, system-linked optional provider from the downloaded WebRTC/Dawn binary providers. It records the explicit build command, runtime adapter/loader, software fallback, declared non-Windows and optional libraries, empty qualified-platform and binary-asset lists, and the unqualified status. It deliberately does not invent an OS/architecture support matrix or exact N-API target.

Updated `scripts/dependencies/audit-provenance.cjs` to consume that structured record, surface the build/fallback and qualification state, and validate required provider metadata. Updated `test/vendor/dependency-provenance.test.cjs` with assertions for the upstream commit, build command, optionality, library evidence, empty qualification claims and unresolved metadata gaps. Refreshed `conformance/dependency-provenance.json`; the generated summary now records 25 vendor provenance entries, 3 native providers, 2 providers with structured binary integrity, and 8 explicit native-provider metadata gaps. The remaining gaps are intentional and visible.

A static consistency check of the committed JSON and source declarations confirms that the snapshot's Canvas manifest reference, commit, build command, library list, unqualified platform state and metadata-gap count agree with the source record and generator. This is not execution of the Node test suite. No repository-local test runner was available in this tool session, and no workflow run is visible for the latest PR #207 head `eec04a94dbdad0ebb369ee76274946dc3d580333`. Exact-head tests and CI remain pending; ARCH-MIG-003 is not complete.


### 2.9 Native Canvas test exists but is not part of CI — 2027-01-02

The repository already has two complementary Canvas test layers:

- `test/web/canvas.test.mjs` is part of the ordinary web test suite. It checks host-first selection, optional native-loader failure, JavaScript fallback, and feature detection using injected importers.
- `test/native/canvas-cairo.mjs` (via `npm run test:canvas-native`) builds no addon itself and exercises real Cairo rendering against the software renderer. It requires the native addon to have been built first.

The root package defines `build:canvas` and `test:canvas-native`, but neither `.github/workflows/ci.yml` nor the aggregate `npm test` sequence invokes the native build/conformance test. The dedicated `vendor-provenance` CI job already runs the focused provenance test independently on Ubuntu 24.04, making it a bounded place to qualify the source-built provider without claiming cross-platform support.

**Migration-specific action:** extend that job to install the documented Ubuntu build prerequisites, run `npm run build:canvas`, then run `npm run test:canvas-native`. This yields an observed Linux x64 host build/conformance result only; it must not be generalized into a Windows/macOS/other-architecture support claim. Keep the software fallback test in the normal web suite. Increase the job timeout only as needed for the native toolchain. This is a concrete ARCH-MIG-003 evidence requirement; reusable workflow extraction, general caching and unrelated CI refactoring remain parked.


### 2.10 Native Canvas CI qualification wired — 2027-01-02

Updated the independent `vendor-provenance` job in `.github/workflows/ci.yml` to install the documented Ubuntu 24.04 native build prerequisites, run `npm run build:canvas`, then run `npm run test:canvas-native` before the dependency-provenance test. Increased that job's timeout from 15 to 30 minutes to cover package installation and native compilation. This is a single Linux x64 CI qualification path, not a declaration of support for other OS/architecture combinations. The existing browser/software fallback tests remain in the regular web test suite.

The workflow change is committed on the shared branch, but the latest-head workflow result has not yet been observed. Treat the native provider as unqualified until the dedicated job completes successfully; a build or conformance failure must be diagnosed rather than waived.


## Package publication boundary qualification — 2027-01-02

The source/provenance audit currently finds zero literal runtime references into top-level vendor/node_modules. The RealDOM runtime loader resolves to source-internalized code under src/web/vendor/@webqit/realdom; this source closure is intentionally shipped as part of src/, while the top-level vendor/ tree remains development staging and must not enter the published package.

The package files allowlist alone is not tarball evidence. ARCH-MIG-015 now adds a dedicated package-boundary verifier and a Node 22 vendor-provenance test that runs only in the existing vendor-provenance job (GITHUB_JOB=vendor-provenance), avoiding repeated npm pack/prepack work in the four-version Node matrix. It executes npm pack --json with the normal prepack lifecycle, asserts that no top-level vendor files are packed and that the source-internalized RealDOM entry is present, installs the resulting tarball into a clean consumer with install lifecycle scripts disabled, and smoke-tests both CommonJS and ESM root/util-string subpath imports. The verifier emits the tarball filename, size, SHA-256, file count and consumer results as machine-readable JSON.

Until that dedicated job passes and its output is committed as conformance/package-boundary-evidence.json, conformance/dependency-provenance.json correctly remains at tarballInclusionVerified=false. No top-level vendor files or production dependencies are modified by this qualification task.


### Verified npm package boundary (2027-01-02)

**Verified** The normal npm prepack lifecycle and clean consumer-install smoke test passed in vendor-provenance run [53272548259](https://github.com/jslegers/crossjs/actions/runs/53272548259), job `164976738286`, and were re-run successfully by the integrated provenance gate in full CI run [53273251595](https://github.com/jslegers/crossjs/actions/runs/53273251595), job `164979138368`.

- Package: `crossjs@0.1.0-0.dev.0`
- Tarball: `crossjs-0.1.0-0.dev.0.tgz`, 60,381,730 bytes, 1,501 files
- SHA-256: `707ea5496498fc54f2c2d1d7816d46b5850ea26ad17ecef59d486e5dce254d79`
- Top-level `vendor/` files in tarball: **0**
- Source-internalized `src/web/vendor/@webqit/realdom/src/index.js`: included
- Clean consumer install: passed
- CommonJS and ESM root imports: passed
- CommonJS and ESM `crossjs/util/string` subpath imports: passed

The evidence is persisted in `conformance/package-boundary-evidence.json`; `conformance/dependency-provenance.json` now reports `publication.tarballInclusionVerified: true`. The generated provenance snapshot and CLI `--check` pass in the dedicated Node 22 vendor-provenance job. Consumer lifecycle scripts are disabled during installation to model a published tarball install; the normal package `prepack` lifecycle is executed during `npm pack`.

### Structured native-provider runtime requirements and closure status — 2027-01-02

The binary manifests now distinguish artifact integrity from executable runtime qualification. A verified asset size and SHA-256 do not establish that the addon loads on the target OS, architecture, libc, Node release, driver stack or shared-library environment.

**WebRTC Node provider** (binaries/webrtc/manifest.json):
- Node backend selection requires Node.js 20 or newer (src/web/webrtc.js).
- Node-API v8 is the configured upstream build target (src/web/webrtc/upstream/CMakeLists.txt), and the release asset names encode napi-v8.
- Eight platform target records now include OS, architecture, libc where applicable, minimum OS version (explicitly unknown), and qualification status. Asset integrity is verified; runtime execution is not thereby qualified.
- The upstream libdatachannel source is pinned to commit 724d78c5a4675294880025a10e18363c0fb23957. CMake configures static shared-library builds for libdatachannel dependencies, but also links OpenSSL::Crypto with static OpenSSL disabled by default. The final per-platform runtime closure therefore remains unaudited; the manifest does not infer that every dependency is statically linked.

**Dawn WebGPU Node provider** (binaries/webgpu/manifest.json):
- Five platform targets now have structured OS/architecture and qualification records. Their asset size and SHA-256 are verified, but minimum OS versions and runtime execution qualification remain unknown.
- The adapter explicitly treats GPU drivers as a host requirement and does not bundle them (src/web/webgpu.js). Minimum driver versions and per-platform driver/runtime requirements are not yet established.
- The upstream release manifest does not declare a Node-API/N-API level. The ABI is recorded as unknown rather than inferred from the .node suffix.
- The final per-platform shared-library closure remains unaudited.

**Node Canvas** remains separately described by vendor/manifest.json#node-canvas.nativeProvider. It records the declared build conditions, observed Linux system-library versions and a Linux x64 glibc qualification result. Minimum runtime library versions, complete linkage closure and the exact Node-API target remain unresolved. Its manifest ownership is retained by the vendor-staging reconciliation work item; this change does not edit that file.

The generated conformance/dependency-provenance.json now carries these structured runtime requirements and keeps the remaining seven metadata gaps visible. No platform is promoted from artifact-integrity-only to runtime-qualified without direct execution evidence.

### Optional external native-provider imports — 2027-01-02

The dependency audit now classifies the two remaining external native-provider loader families rather than treating them as implicit base-package dependencies:

- **WebGL / headless-gl**: `src/web/webgl.js#loadHeadlessGL` dynamically imports `gl` only when a host-native canvas context is unavailable and the caller has not selected the native-only backend. A missing package returns `null`; `resolveWebGL` then reports an explicit unavailable error if no host context exists. The loader is optional, not bundled and not declared in root dependencies. Version 8.1.6 and BSD-2-Clause are recorded, but the upstream immutable revision, full license text and platform qualification remain unverified.
- **Wasmtime bindings**: `src/web/wasmtime-bridge.js#tryLoadWasmtime` explicitly probes `wasmtime` and `@bytecodealliance/wasmtime`. The normal `runWasiModule` path uses host WebAssembly plus CrossJS's bounded WASI imports and does not call this loader. Missing bindings produce an explicit `module: null` result; all import errors are swallowed, so missing-package and ABI/load failures are not distinguished. Neither package is bundled or declared in root dependencies; version, license, ABI and platform qualification remain unestablished.

Both are consumer-provided optional native providers, not dependencies required by the default CrossJS package path. Their classifications are machine-readable in `conformance/dependency-provenance.json` under `optionalExternalProviderCandidates`. They must not be silently promoted to required dependencies or described as bundled/qualified without separate evidence.
