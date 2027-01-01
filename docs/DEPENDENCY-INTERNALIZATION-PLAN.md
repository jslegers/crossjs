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

The current root `package.json` `files` allowlist includes all three of:
- `src/`
- `vendor/`
- `binaries/`

The top-level `vendor/` tree currently contains **336 tracked files**, including a `vendor/node_modules/` tree with approximately 293 files under `@webqit`, a staged `js-pytorch` source snapshot, lockfiles, manifests and other research packages.

The `vendor/README.md` describes this material as temporary compatibility/research dependencies and states that the long-term target is to remove generic `vendor/node_modules`. Nevertheless, the root package allowlist currently includes `vendor/`, so the staging tree is included in the npm package candidate. This is a distribution-boundary violation to resolve; do not remove it until runtime references have been migrated and pack/consumer tests prove safety.

### 2.2 Unresolved production loader target

- `src/web/http-adapters.js` constructs a dynamic import of `../../vendor/node_modules/undici/index.js`.
- `vendor/manifest.json` records Undici 6.21.3 as `vendored-and-loaded`, used by `src/web/http-adapters.js`, but this claim is inconsistent with the tracked dependency state.
- The same adapter prefers host-native Node Fetch behavior where available but exposes optional Undici-backed Fetch/Request/Response/Headers/FormData/WebSocket/EventSource helpers.

The target is absent from the tracked Git tree, `vendor/package.json` does not declare Undici, and `vendor/package-lock.json` has no `node_modules/undici` entry. Therefore this is a literal production loader to a missing/unresolved target—not evidence that Undici currently loads successfully in a clean checkout. Reproduce the failure on a clean checkout and keep it classified as a broken loader until runtime evidence proves otherwise. Two replacement strategies should be compared behind the existing adapter contract:
1. Prefer Node-native Web APIs wherever the supported Node version provides equivalent behavior; report unsupported optional surfaces explicitly.
2. Internalize the required Undici implementation and its required dependency closure under a CrossJS-owned Node environment/provider path, preserving notices and source provenance.

Do not simply delete the import or remove `vendor/` from the package allowlist: first establish all call sites, observable behavior, supported Node versions, WebSocket/EventSource expectations and regression coverage.

### 2.4 Production JavaScript loader and staging reconciliation

The current source-level loader audit reports exactly two production references into the top-level `vendor/node_modules` tree:

| Loader | Target / closure | Evidence | Disposition |
|---|---|---|---|
| `src/web/http-adapters.js` | `vendor/node_modules/undici/index.js` | Target is absent from the tracked tree, `vendor/package.json` and `vendor/package-lock.json`; `fetch-http.js` and `websocket.js` reach it only when host-native APIs are missing. | Broken unresolved loader. Keep the missing-target status; compare Node-native capability handling with an owned, pinned implementation before changing behavior. |
| `src/web/dom-realtime.js` | `vendor/node_modules/@webqit/realdom/src/index.js` | `@webqit/realdom@2.1.40` is present in the vendor lockfile with integrity; its runtime closure includes `@webqit/observer@3.8.22` and `@webqit/util@0.8.19`. | Provenance-complete but not internalized. This remains a production dependency on the development-only vendor tree and therefore violates the publication policy. |

The RealDOM wrapper's comments currently call the module “internalized”; that wording is inaccurate because its import target remains under `vendor/node_modules`. The implementation must not be described as internalized until the source and required closure are moved under CrossJS-owned source, upstream notices are preserved, and tests prove that no production loader reaches `vendor/`. The dependency-provenance report deliberately separates `provenanceComplete` from `policyStatus`: a pinned tarball and license do not make a vendor-staged runtime dependency policy-compliant.

The vendor package currently declares 42 direct research/build packages plus the WebQit runtime staging packages (exact count is generated from `vendor/package.json`); the root package allowlist still includes all of `vendor/`. These are two different concerns: package-lock provenance can be complete while the npm publication boundary remains non-compliant. Do not remove `vendor/` from the root allowlist until the RealDOM loader and any other runtime paths are removed or internalized and clean-pack consumer tests pass.

The root `package.json` currently reports `0.1.0-dev.0`, while the `vendor/package-lock.json` file's `..` package snapshot still reports `1.0.0-rc.21`. This is stale lockfile metadata and should be reconciled in a dedicated dependency-lock update; it is not evidence that the Undici target exists.

### 2.5 Non-JavaScript provider audit

Non-JavaScript providers are classified as `env` implementations behind CrossJS-owned compatibility or capability facades. They are not JavaScript package dependencies, but their optionality, ABI, platform coverage, integrity, licensing and no-provider behavior are part of the production contract.

| Provider | Source / artifact evidence | Current boundary | Remaining acceptance evidence |
|---|---|---|---|
| Node Canvas | C++ Node-API source under `src/node/canvas/src/`; `binding.gyp` compiles the addon against Cairo/Pango, FreeType and PNG, with optional JPEG/GIF/RSVG support. | Native Node host provider; the public Canvas facade and software renderer are separate compatibility/semantic surfaces. | Prove optional build behavior and fallback behavior on supported platforms; audit native ABI, system-library licensing, package contents and clean-install absence behavior. |
| WebRTC | Pinned MPL-2.0 TypeScript/C++ source under `src/web/webrtc/upstream`; source compiles to `src/web/webrtc/vendor/dist`. Native Node-API v8 artifacts are declared in `binaries/webrtc/manifest.json`. | Optional Node 20+ provider; browser-native WebRTC wins. Current upstream subset is peer connections and data channels, not media tracks/transceivers/codecs. | Validate all eight target artifacts against their declared size/SHA-256 in CI, Node-API compatibility, no-artifact behavior, native dependency closure and MPL-2.0 notices. |
| WebGPU / Dawn | Internalized JavaScript wrapper under `src/web/webgpu`; five native Dawn artifacts in `binaries/webgpu/manifest.json`, with explicit target, byte size and SHA-256. | Optional Node provider; browser `navigator.gpu` wins. No pure-JavaScript WebGPU polyfill is claimed. | Validate all five artifacts, target detection and absent/unsupported-platform behavior; document GPU-driver requirements and upstream license notices. |
| Native Canvas dependencies | Cairo, Pango, FreeType, libpng and optional codec/vector libraries are discovered by the native build configuration. | System/native build dependencies, not runtime JavaScript packages. | Record minimum supported versions, OS packaging expectations and whether each optional feature is disabled or fails clearly when unavailable. |

The WebRTC and Dawn fetch scripts perform SHA-256 and size checks before atomically placing extracted/downloaded artifacts. That is meaningful integrity evidence, but it does not by itself prove that all eight WebRTC or all five Dawn binaries are present in every published tarball, that each target loads successfully, or that missing artifacts fail without corrupting native-first browser behavior. Those checks must be run by CI on the exact shared-branch head and captured as provider evidence. The Canvas provider is a separate system-library-linked addon; it must not be treated as equivalent to self-contained prebuilt WebRTC/Dawn artifacts.

### 2.3 Other recorded vendor states

| Upstream component | Current recorded state | Migration disposition |
|---|---|---|
| Undici 6.21.3 | Vendored and loaded by `src/web/http-adapters.js` | **P0 blocker:** replace with host-native capability or internalize required source under CrossJS ownership; remove runtime path to top-level vendor. |
| WebGPU / Dawn wrapper | JS wrapper internalized under `src/web/webgpu`; native binaries under `binaries/` | Retain as an optional environment provider; validate binary manifest, hashes, supported OS/architecture and absence path. |
| GPU.js 2.24.2 | Internalized under `src/util/gpu`; loaded lazily; CPU mock implementation also internalized | Preserve the internalized implementation; verify API provenance/license and benchmark/provider fallback semantics. |
| IndexedDB 0.0.1 | Implementation internalized under `src/web/indexeddb`; helper closure under `src/util/bigeasy` | Retain internalized implementation; verify no runtime package lookup remains. Its optional root peer declaration appears potentially obsolete. |
| WebRTC 1.1.0 | Source internalized under `src/web/webrtc/upstream`; native binaries packaged | Treat native binaries as an optional non-JS provider; verify capability/absence behavior, Node-API version, integrity and platform coverage. |
| node-canvas | Native C/C++ implementation under `src/node/canvas`; `node-addon-api` recorded build-time-only | Audit as an optional native provider; keep JS build tooling out of runtime dependency metadata. |
| js-pytorch 0.7.2 | Source-only staging snapshot under `vendor/js-pytorch`; not integrated | Keep staging-only; do not install upstream GPU dependency. If selected later, adapt to CrossJS's internal GPU implementation and separate Node filesystem persistence. |
| @webqit packages | Staged npm packages under `vendor/node_modules`; documented as pending internalization | Do not expose or require them in production. Internalize only selected, licensed behavior; otherwise keep staging-only and exclude from published tarballs. |
| d3, ml-matrix, rbush, flatbush, etc. | Research-only packages staged under `vendor/node_modules` | Research references only; implement selected behavior internally or independently after API/license/performance evaluation. Never add them to production runtime dependencies. |
| core-js bundle | Vendored bundle under `src/es/core-js.bundle.js` | Already inside the source tree, but still requires provenance/license, generated-source, feature ownership and bundle reachability audit. "In src" alone does not prove complete internalization. |
| ProtobufJS | Upstream source under `src/util/protobufjs/upstream`; local browser bundles generated by a build script | Treat as internalized source/build pipeline; verify license notices, generated reproducibility and no consumer package resolution. |
| Cesium glTF source | Upstream source imports `@cesium/core`; `scripts/build-gltf.mjs` aliases that specifier to local `src/util/io/gltf/core.mjs` and bundles CJS/ESM outputs | Record as a build-time alias, not an external production package dependency; test that emitted bundles contain no unresolved `@cesium/core` import. |

The root manifest currently lists optional peer dependencies `gpu.js` and `indexeddb`, while the vendor manifest records both implementations as internalized. Verify all compatibility entry points and consumer contracts, then remove obsolete external peer declarations if they are no longer required. Optional peer status does not make an external JavaScript dependency compliant with the production policy.

## 3. Required audit and migration sequence

1. **Reachability inventory:** map every runtime import, dynamic import, loader, build alias, package export, prepack/build step and generated output to its source.
2. **Provenance inventory:** record upstream URL, exact version/commit, license, notices, local patches, generation method, transitive closure and whether the code is first-party, internalized, staging-only or native.
3. **Production packaging inventory:** run `npm pack --dry-run` and inspect the actual tarball file list; do not rely only on the manifest allowlist. Include CJS/ESM/browser entry resolution and runtime imports in the assessment.
4. **Undici prototype:** compare host-native Node Web APIs against a locally internalized Undici adapter behind the existing interface. Test supported Node versions and missing-capability behavior. Keep the alternative until evidence establishes the preferred path.
5. **Vendor isolation:** once no production source or published entry imports top-level `vendor/`, remove `vendor/` from the root package `files` allowlist. Keep `vendor/package.json` and lockfiles for development-only staging if useful; they must not be part of the published package.
6. **Peer cleanup:** remove external JS peer declarations for already-internalized components when consumer compatibility tests prove they are unnecessary.
7. **Production verification:** scan packed artifacts and runtime import graphs for top-level vendor paths and external JS packages. Test package installation without `vendor/`, all supported conditional exports, and optional native-provider absence.
8. **Enforcement:** make the package-boundary check blocking only after it accurately distinguishes production code, generated/internalized source, development tooling and staging.

## 4. Acceptance criteria

- No production entry point imports or dynamically loads code from top-level `vendor/`.
- Published npm tarballs do not include top-level staging `vendor/` or its `node_modules` tree.
- No external JavaScript runtime dependency remains in dependencies, optionalDependencies, peerDependencies or runtime import resolution.
- Build/test tooling may use staging dependencies only in development and cannot leak them into published output.
- Every internalized source retains required license/provenance notices and reproducible generation instructions.
- Native providers remain optional, integrity-checked and covered by supported-platform and absence tests.
- Host-native and internalized alternatives pass the same contract tests before selection.
- Consumer install, CJS/ESM, Node/browser/worker, API accuracy and package tarball tests pass on the exact candidate commit.


## 5. Report-only audit evidence

The dedicated report-only audit passed on PR head `e6301ff6f3842288efc5aa5b12720ad9b8236b09` (workflow run [53171089614](https://github.com/jslegers/crossjs/actions/runs/53171089614); artifact [18414546669](https://github.com/jslegers/crossjs/actions/runs/53170961276/artifacts/18414546669) is the prior successful report snapshot with the same audited source classification and package-boundary logic).

The report confirms:
- Root package publication includes both `src/` and `vendor/`; the tracked staging tree has **336 files**.
- One manually reviewed literal loader in `src/web/http-adapters.js` targets `vendor/node_modules/undici/index.js`; the target is absent from the tracked tree and vendor lockfile.
- **181** package-import edges split into **53** from source under `src/`, **78** from top-level vendor staging, and **50** from development/tooling paths. These are import-edge counts, not unique dependency counts or proof of runtime reachability.
- Of the source-side package imports, **17** `@cesium/core` references in the glTF upstream source are build-time aliased to local `src/util/io/gltf/core.mjs` by `scripts/build-gltf.mjs`; they are not evidence of an external production package requirement.
- Other bare imports in `src/util/bigeasy` include `cadence`, `mkdirp`, `staccato`, `rimraf`, `restrictor` and `signal`. Several occur in the legacy `b-tree/efcb` subtree, CLI, tests or build files. Their reachability and public exposure must be determined before removal or internalization.
- The package allowlist currently publishes 78 package-import edges originating inside the vendor staging tree. This reinforces the need to remove top-level `vendor/` from published artifacts after the Undici runtime dependency is resolved.

The report's **one** vendor loader reference is manually mapped because the dependency graph correctly marks the variable-based dynamic import as unresolved. The target's absence from the tracked tree and vendor lockfile makes this a broken/unresolved loader finding, not a confirmed working vendor dependency. It remains a blocker until the code is repaired or removed and clean-checkout runtime tests establish the intended behavior.


## 6. ARCH-MIG-003 executable audit first draft

A dependency-provenance audit now derives a report from the existing `package.json`, `vendor/manifest.json` and JavaScript files under `src/`:

- `scripts/dependencies/audit-provenance.cjs` reports vendor provenance records, literal source references to `vendor/node_modules`, peer declarations whose matching provenance records say the implementation is already internalized, and the distinction between package allowlist inclusion and verified tarball contents.
- `test/vendor/dependency-provenance.test.cjs` checks that the current Undici boundary remains visible, `gpu.js` and `indexeddb` are flagged as peer-declaration review candidates rather than silently removed, provenance records have required fields, and the audit does not misrepresent the package allowlist as tarball evidence.
- The focused test is included in `npm run test:vendor`.

This is intentionally report-only. The source scan detects literal path references, not arbitrary computed loaders or complete runtime reachability. It must be reconciled with the static dependency graph and manually reviewed loader mappings. A clean text scan is not proof of no vendor dependency.

### First-draft findings retained as explicit blockers/candidates

1. The source contains a literal runtime path from `src/web/http-adapters.js` to `vendor/node_modules/undici`. This remains a production-boundary blocker until replaced or internalized and tested.
2. The root package `files` allowlist includes `vendor/`. This is a package-content candidate, not tarball evidence; use `npm pack --dry-run --ignore-scripts --json` and consumer-install tests before changing the allowlist.
3. Root peer declarations `gpu.js` and `indexeddb` match provenance records marked `internalized`. They are review candidates only. Remove neither declaration until all public entry points, peer-resolution expectations and consumer tests have been checked.
4. The current provenance manifest mixes runtime-loaded, internalized, public-API, build-time-only, native-binary and research-staging records. The next refinement should make those dimensions explicit rather than infer runtime status from a single free-form `status` string.
5. Native provider review remains separate from JavaScript dependency internalization. WebGPU/Dawn and WebRTC native artifacts require platform/architecture coverage, integrity verification and absence-path tests; node-canvas requires a build-time/runtime boundary audit.

### Validation status

The new focused suite is wired into `test:vendor`; its result must be taken from CI on the exact current PR head. No production source, peer dependency, package allowlist, native binary or public API has been changed by this first draft.

The report-only validator intentionally permits staging-only `vendored-npm` records to omit `usedBy`; it normalizes those records to an empty consumer list. This distinction is important: absence of a runtime consumer is meaningful only when the record is explicitly classified as staging and still carries its package name, version, upstream and license provenance.


### Node-native capability evidence and Undici scope

The Node runtime's own API history narrows the replacement problem:

- Node global `fetch`, `Request`, `Response`, `Headers` and `FormData` are available from Node 18.0.0 (initially behind the experimental-fetch flag; no longer behind it from 18.0.0). Node's Fetch implementation is based on a bundled Undici version, exposed as `process.versions.undici`.
- Node global `WebSocket` was added in Node 20.10.0 / 21.0.0, was no longer behind the experimental flag in Node 22.0.0, and became stable in Node 22.4.0.
- CrossJS already owns an EventSource implementation in `src/web/eventsource.js`; the current adapter's EventSource behavior does not require Undici's EventSource implementation.

Sources: [Node.js v22.4.0 global API history](https://nodejs.org/download/release/v22.4.0/docs/api/globals.html), [Node.js v24.4.0 global APIs](https://nodejs.org/download/release/v24.4.0/docs/api/globals.html).

**Implication:** do not internalize all of Undici just to keep Fetch working on supported Node versions. The first replacement prototype should use feature-detected host Fetch APIs for the HTTP path and isolate the remaining WebSocket fallback as its own capability. Node 18 and Node 20.0–20.9 still need an explicit WebSocket strategy if the current behavior is to be preserved; Node 20.10–22.3 require tests with experimental WebSocket enabled/disabled; Node 22.4+ provides a stable native implementation. Do not infer support from version strings—probe the actual target capability.

The implementation decision remains open until the native path and a narrowly internalized WebSocket alternative pass the same contract suite on the supported Node matrix. No feature removal or minimum-Node-version increase is authorized by this audit.


## 7. Machine-readable provenance report

The deterministic report at \`conformance/dependency-provenance.json\` is generated from the root package manifest, the vendor manifest and lockfile, and literal loader references in JavaScript/TypeScript source.

Regenerate and validate it with:

\`\`\`sh
node scripts/dependencies/audit-provenance.cjs --write
node scripts/dependencies/audit-provenance.cjs --check
node --test test/vendor/dependency-provenance.test.cjs
\`\`\`

The generated report preserves upstream commit pins and notes, separates package-allowlist inclusion from verified tarball contents, and records the known limitations of literal source scanning. It is an evidence snapshot, not an authority that overrides the source manifests. A passing \`--check\` proves only deterministic agreement with those inputs; it does not prove production reachability, a clean npm tarball, license compliance, or absence of all external JavaScript dependencies.

The source scan includes JavaScript and TypeScript extensions. Computed loader expressions and runtime reachability still require reconciliation with the dependency graph and manual inspection. The Undici mismatch and the \`gpu.js\`/\`indexeddb\` peer declarations remain findings for follow-up, not automatic deletion instructions.


## 7. Additional runtime loader discovered: @webqit/realdom

The expanded source scan found a second direct production loader in \`src/web/dom-realtime.js\`:

- It resolves \`../../vendor/node_modules/@webqit/realdom/src/index.js\`.
- The target exists in the tracked vendor tree.
- The package is pinned as \`@webqit/realdom@2.1.40\` in \`vendor/package-lock.json\`; its package metadata identifies MIT and the upstream repository \`https://github.com/webqit/realdom\`.
- The dependency is **not** represented by a record in \`vendor/manifest.json\`, even though the loader is part of CrossJS source and therefore a production runtime boundary.
- Its package dependency closure includes \`@webqit/observer\` and \`@webqit/util\`; the parent \`@webqit/oohtml\` also depends on RealDOM. The full closure and which portions are actually reachable from CrossJS entry points still need to be established.

This is distinct from the broken Undici loader: RealDOM's target currently exists, but it is an unregistered vendor runtime dependency. The generated report now records package name, installed package version/license/repository, lockfile version, manifest-record presence and the lockfile dependency closure for every literal loader. It confirms the RealDOM and util provenance records while keeping their vendored runtime status distinct from source internalization.

Do not remove the loader or vendor package as part of this audit-only change. The next provenance step is to reconcile the RealDOM package and its transitive closure with the authoritative vendor manifest, verify package reachability and tarball contents, and then choose between internalization and a separately justified host-provider boundary.


## 8. Undici fallback is unresolved, not vendored

The earlier \`vendored-and-loaded\` status was inaccurate. The literal target \`vendor/node_modules/undici/index.js\` does not exist in the tracked tree, \`vendor/package.json\` or \`vendor/package-lock.json\`. The source nevertheless uses this loader:

- \`src/web/fetch-http.js\` calls the Undici Fetch fallback when the host has no Fetch.
- \`src/web/websocket.js\` calls the Undici WebSocket fallback when the host has no native WebSocket.
- The root package manifest does not declare \`undici\` as an optional peer, despite the runtime error suggesting that consumers install it.
- Node 18 has host Fetch but does not provide the native WebSocket global; the current WebSocket fallback therefore has no working vendored target on that runtime. The same issue applies to any supported runtime without native WebSocket.

The manifest status is now \`unresolved-loader-target\`, and the generated report separates the missing target from the undeclared optional peer. Do not silently add an external dependency or remove the fallback. The next design decision must preserve the supported Node/browser behavior while respecting CrossJS's no-external-JavaScript-runtime-dependency policy; likely options include an independently implemented host adapter or internalizing the required WebSocket implementation and its audited dependency closure.
