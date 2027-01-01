# Changelog

## Unreleased — Vendor and native-binary consolidation
- Serialize file-backed Web Storage writes in mutation order and expose `flush()` to await queued snapshots and surface persistence failures; the memory fallback provides a no-op flush.
- Internalize `event-target-shim` 6.0.2 under `src/web/events/`; preserve the existing ESM/CommonJS entry points and add WHATWG Event, EventTarget and CustomEvent support with `once`, `passive`, `signal`, listener objects and event attributes.
- Prefer host-native Event/EventTarget/CustomEvent constructors where available; install only missing constructors, and route IndexedDB's event classes through the internalized shim.
- Adapt upstream dispatch wrapping so passive listeners cannot cancel the original native Event and malformed dispatch arguments are rejected even when no listeners are registered.
- Remove `vendor/node_modules/event-target-shim`; retain its MIT license and upstream attribution beside the internalized source.
- Move all 41 Bigeasy package directories from `src/util/bigeasy/node_modules` to `src/util/bigeasy/packages`, rewrite internal package imports to local relative imports, and update consumers, manifest paths and tests so the Bigeasy namespace contains no `node_modules` directory.
- Add Event/EventTarget regression coverage for cancellation, `once`, `passive`, `signal`, listener objects, event attributes, custom targets, native preservation and CommonJS/ESM parity.
- Expose all 35 direct Alan Gutierrez packages from the Node-only `crossjs/util/bigeasy` namespace, with pinned versions, provenance and MIT license metadata; expose Destructible's formerly private licensed helpers as public namespace components.
- Move every Alan Gutierrez package out of `vendor/node_modules` into `src/util/bigeasy`, including the nested historical `b-tree/efcb` source, and internalize the full runtime dependency closure required by those packages.
- Consolidate the Bigeasy components' MIT and BSD-3-Clause notices into `src/util/bigeasy/LICENSE`; remove per-package license files from the internalized dependency tree.
- Add runnable queue, typed-error and linked-list examples; generate links and embedded example source in the aggregate and utility API references from `src/util/examples/manifest.json`.
- Move the Destructible implementation under `src/util/bigeasy/destructible`, keep `crossjs/util/destructible` as a compatibility alias, and deduplicate its helper sources against the canonical vendored modules.
- Deduplicate Memento's nested Avenue copy by promoting the byte-identical root package to v0.6.18; add the missing MIT license file for `hash.fnv` and tests/examples for the new namespace.
- Load Undici and its embedded llhttp WASM from CrossJS-owned vendor sources instead of an external runtime peer.
- Fetch the pinned Dawn v0.6.2 native addons only during package creation, verify upstream SHA-256 digests and sizes, and include all five platform builds in the published package; installation and runtime remain offline.
- Remove the duplicate partial `vendor/undici/` tree; the complete vendored package under `vendor/node_modules/undici/` is the single source used by the Node adapter.
- Synchronize generated API references with the vendored Undici and Dawn loader behavior.
- Add a dedicated `binaries/webgpu` loader that resolves Dawn by Node platform and architecture, with explicit unsupported-platform and missing-artifact errors.
- Move the Dawn Node WebGPU wrapper and buffer-unmapping patch into `src/web/webgpu/node.mjs`; resolve only locally packaged native binaries, with no install-time or runtime downloads.
- Internalize GPU.js 2.24.2 and gpu-mock.js 1.4.1 under `src/util/gpu`, expose bundled GPU creation and deterministic CPU mock APIs, and remove their duplicate vendor trees.
- Move the Dawn Node WebGPU adapter into `src/web/webgpu/node.mjs`, consolidate the two legacy wrapper trees, and retain only the CrossJS-local native binary resolver.
- Internalize Destructible and its runtime helper closure under `src/util/destructible`, expose the Node-only `./util/destructible` API, and use it for the optional Node IndexedDB lifecycle instead of resolving an external destructible package.
- Guard WebGPU feature detection against throwing host navigator accessors, enforce Snappy/LZ4 output-size limits before decoding, and add the Node 18 zlib fallback for raw-deflate streams.
- Preserve upstream GPU.js, gpu-mock.js and Dawn licensing alongside the internalized source; remaining vendor packages stay grouped until their dependency graphs and runtime boundaries are audited.
- Move the IndexedDB implementation from `vendor/node_modules/indexeddb` into `src/web/indexeddb`, resolve its local source directly, and retain shared vendored support packages through explicit local paths.
- Add browser-native WebRTC resolution and a bundled Node.js 20+ `RTCPeerConnection` / `RTCDataChannel` backend from `webrtc-node/webrtc` v1.1.0; package eight SHA-256-verified native targets during prepack only, with no install-time or runtime downloads.


## Unreleased — Component documentation and vendoring groundwork
- Give `es`, `web`, `node` and `util` matching component-owned `docs/` and `examples/` directories, with an API reference and example index for each component.
- Generate the ECMAScript, Node.js and utility API references from the aggregate JSDoc output; retain the dedicated Web API export generator.
- Add component-specific example commands and include all four components in the example test suite.
- Establish `vendor/manifest.json` to track upstream source, licensing, runtime usage and native-host constraints before copying third-party implementations.
- Remove `node-addon-api` from production peer metadata; it remains a development-only build dependency for the optional Canvas addon. Other optional runtime integrations remain external until their source and transitive dependencies are vendored.


## Unreleased — Shared implementation consolidation
- Move ECMAScript Array algorithms into util/array; keep es modules as realm-aware installers and expose non-mutating helpers through web/array.
- Centralize native Web Crypto provider validation, random-byte generation and UUID fallback in util/crypto; runtime and Web adapters reuse the same implementation. No pure-JavaScript cryptographic algorithms are introduced.
- Keep compression codecs centralized in util/io; Node zlib and Web Compression Streams remain host-provided backends rather than duplicate codec implementations.

## Unreleased — Canvas architecture internalization
- Move the node-canvas JavaScript polyfill layer into `src/web/canvas/node` and retain only the native addon/build sources in `src/node/canvas`; the old vendor path is removed.
- Keep browser-facing Canvas selection, software rendering and geometry under `src/web`; keep the Node-facing JavaScript adapters alongside the Canvas polyfill under `src/web/canvas/node`, with Cairo bindings and C++ sources under `src/node/canvas`.
- Preserve the upstream node-canvas MIT license and attribution at `src/node/canvas/LICENSE`.
- Expand Canvas feature detection to report host Canvas interfaces, software fallback and optional Cairo availability without requiring native dependencies in browsers.
- Build and run native Cairo conformance tests across Node 18, 20, 22 and 24.

## Unreleased — Utility source consolidation
- Merge the legacy `Arrays` class into `util/array` and keep `util/arrays` as a package-export compatibility alias.
- Move the selected TensorFlow.js shape/layout implementations into `util/ml/transformers`, generate both module formats from those first-party sources, and keep the tensor package subpath mapped to the unified ML entry point.
- Remove the TensorFlow.js vendor subtree; retain its Apache-2.0 licence and attribution under `src/util/licenses`.
- Consolidate portable serialization, CSV, byte streaming and archive codecs in `util/io`.
- Move selected Transformers.js math, audio and deterministic random source modules to first-party utility paths, remove the Transformers vendor subtree, and preserve its Apache-2.0 licence and attribution.
- Update generated CommonJS/ESM outputs, package exports, tests and API documentation for the consolidated layout.


## Unreleased — Expanded cross-platform utilities
- Expand `crossjs/util/array` with descriptive statistics, normalization/rescaling, sequence generation, array-like adapters and aligned x/y series operations inspired by mljs/array and Dojo's array utilities.
- Expand `crossjs/util/ml` with vector distances, similarity/correlation measures, regression error metrics and pairwise distance matrices; keep the combined numerical and tensor API under that single entry point.
- Update both primary READMEs to describe the merged architecture and expanded utility scope.
- Keep implementations first-party, dependency-free, side-effect-free and available through CommonJS and generated ESM exports.


## Unreleased — Four-component source architecture
- Consolidate the source and package architecture into four components: `es`, `node`, `web`, and `util`.
- Move archive codecs into `crossjs/util/io` and combine them with the portable serialization, CSV and byte-oriented I/O helpers.
- Merge tensor shape/layout exports into `crossjs/util/ml`; retain the former tensor import as a compatibility alias.
- Move runtime helpers under `crossjs/util/runtime`, including VirtualFS, package installation, sandbox/worker adapters, crypto and compression.
- Keep `crossjs/io` and `crossjs/runtime` as compatibility aliases while directing new consumers to the canonical utility paths.
- Refresh the README, source-layout guide, examples, TypeScript declarations, generated ESM mappings and tests to reflect the new boundaries.

## Unreleased — Modular feature installers
- Expose the canonical feature installer registry and named feature groups (`es`, `node`, `web`, `all`) through both CommonJS and ESM root APIs.
- Add `installGroup()` and `groups` selection to synchronous/asynchronous installation while keeping the global-only core-js bundle outside the standard groups.
- Add package wildcard subpaths for individual ES, Node and Web polyfill installers; imports remain side-effect-free and installers preserve existing native implementations.
- Add CJS/ESM parity, isolated-realm group installation, native-preservation and import-side-effect tests.

## Unreleased — core-js ECMAScript integration
- Registered the vendored core-js 3.51.0 `/es` bundle as the explicit `es.core-js` feature and exposed it from the root API through `installAsync()` in both module systems.
- Kept the broad global bundle opt-in and outside default installation because it patches only the current `globalThis` realm; custom-realm requests now fail clearly instead of mutating the wrong realm.
- Kept `crossjs/web/core-js` as a compatibility alias while documenting that `/actual` is a coverage roadmap, not a bundled Web API implementation; Web APIs remain owned by `src/web`.
- Added CommonJS/ESM parity, async-install dispatch, detection, custom-realm rejection and feature-registration tests.

## Unreleased — Expanded standalone utility library
- Added `crossjs/util/ml`, built from vendored Transformers.js numeric utilities.
- Add a dedicated `crossjs/io` package surface with ZIP archive creation/reading (STORE and raw DEFLATE), CRC-32 validation, bounded extraction, and a pure-JavaScript Bzip2 decoder adapted under the upstream MIT notice. Keep the ZIP/DEFLATE interfaces compatible with common JSZip/pako archive conventions without adding runtime dependencies.
- Added `crossjs/util/tensor`, built from vendored TensorFlow.js shape and dtype utilities.
- Fixed the browser smoke test still serving the removed `modules/` folder.
- Canvas: vendored node-canvas native source (`npm run build:canvas`), added a JavaScript renderer, and removed the optional `canvas` peer dependency.
- Document the standalone utility API as a first-class project component in the main README, including the complete current utility areas and generated JSDoc reference workflow.
- Extend throttling with configurable leading/trailing execution, result preservation and an explicit flush operation.
- Make the generated API inventory explicitly cover public utility classes as well as functions and modules; keep JSDoc in maintained `src/util/` sources as the documentation source of truth.
- Add `when`-style native Promise interoperability, aggregation, mapping/reduction, settlement and deferred helpers; expose both named helpers and a dedicated `crossjs/util/when` entry.


- Added `crossjs/web/canvas` with `DOMMatrix`/`DOMPoint` from node-canvas and an optional native `canvas` fallback.
- Fixed the fallback `btoa`/`atob` and UTF-8 codecs; UTF-8 and optional-dependency loading now have one implementation each.
- Add modular array, function, object, number, string, async, date and secure random-ID helpers inspired by futil-js, Lodash, date-fns, Radash and nano-id.
- Add immutable native-Date arithmetic and intervals, promise orchestration with bounded concurrency/retries, functional composition, object path operations, string transformations, numeric statistics and collection transforms.
- Add cryptographically secure Nano ID-style URL-friendly identifiers with custom alphabets and injectable random-byte sources; no insecure random fallback.
- Expose the combined utility API and each module as CommonJS/ESM package subpaths with TypeScript declarations, tests, examples and upstream attribution.
- Add a platform-neutral `crossjs/util/io` module for UTF-8 and JSON codecs, CSV parsing/serialization, byte streams and bounded collection, URL/Blob/Response readers, native compression streams, and injected filesystem adapters.
- Expose the IO module through CommonJS, ESM, browser ESM, the aggregate utility entry and TypeScript declarations; add generated API documentation, tests and usage examples.
- Keep utility APIs separate from compatibility feature registration; imports do not patch globals.

- Expand selective ECMAScript coverage with ES5/ES2015 Array, Object, Number/Math, String and Function.bind fallbacks informed by Dojo Framework shim and cujojs/poly APIs.
- Reduce the Cloudflare Worker smoke bundle to the Web installer, bound its readiness wait, detect early Wrangler exits, print startup logs on failure, and cap the job runtime.


## Unreleased — Utility library and first-party Web architecture

- Expand `src/util/` beyond shared compatibility internals into a standalone low-level utility library: ArrayList, native Map/Set-backed HashMap/HashSet, Stack, comparator-driven TreeMap/TreeSet, and Arrays sorting/list conversion.
- Expose utilities through `crossjs/util/arrays`, `crossjs/util/collections` and `crossjs/util/bytes`, with CommonJS, ESM and TypeScript declarations. These APIs do not patch globals and are not registered polyfills.
- Adapt useful collection concepts from `javascript.util` (MIT); modernize behavior around native Map/Set semantics, iterables, explicit comparators and standard JavaScript errors. Preserve upstream attribution and license notice in `src/util/licenses/`.

- Removed the bundled Undici HTTP/WebSocket runtime and the duplicate Web core-js bundle from `src/web/vendor`; native Web APIs are preferred and Undici is now an optional Node peer (`^6`).
- Kept the former `crossjs/web/core-js` entry as a compatibility alias to the ES-domain bundle; Web API behavior is implemented by CrossJS Web modules.
- Replaced upstream Undici coverage with CrossJS-owned tests for optional transport resolution, native Fetch/WebSocket preference, EventSource parsing and shared byte utilities.
- Moved byte-view and concatenation helpers into the cross-domain `src/util` component; Web Blob/Streams, Node Buffer and runtime compression now reuse the same implementation.
- Kept deprecated `loadVendoredUndici` compatibility exports as aliases to the optional external adapter; no vendored Undici source is shipped.
- Removed `src/vendor`; moved Node-specific MIME parsing, `parseArgs`, util compatibility helpers and bootstrap into their owning `src/node` component directories, retaining upstream MIT notices under `src/node/licenses`.
- Replaced `vendor:build` with the component-oriented generator and updated generated ESM/CJS validation.

- Added `util.parseArgs`, `MIMEType`, `promisify`, `callbackify`, `inspect` and `diagnostics_channel`, built from vendored Deno and almostnode sources.
- Moved all source into `src/{es,node,runtime,web}` and removed `modules/`. Public package exports are unchanged; deep file paths are not.
- Added an ES2025 synchronous Iterator Helpers subset (`Iterator.from`, lazy map/filter/take/drop/flatMap and terminal helpers) with iterator closing on early exit and callback errors.
- Added a Node `readline` subset for stream line parsing, split UTF-8 input, CRLF handling, prompt/question callbacks, promises questions, AbortSignal cancellation and async iteration; TTY editing and completers remain out of scope.
- Added CommonJS/ESM package exports, TypeScript declarations, compatibility records and focused tests for both new API families.

- Added opt-in `crossjs/es/core-js` and `crossjs/web/core-js`, vendoring the core-js 3.51.0 global bundle.

- `structuredClonePolyfill` is now always synchronous: without native `structuredClone` it returns a JSON copy instead of a Promise from the `MessageChannel` path.
- Consolidate the unified Web API under `crossjs/web` and `modules/web/`, move Web docs, examples, benchmarks, scripts and tests into matching `web/` directories, and expose the earlier lightweight compatibility modules under `crossjs/web/polyfills/*`.

- Validate VirtualFS `maxFileSize` as a positive safe integer in CommonJS and ESM, and enforce the receiving limit while restoring snapshots; reject malformed snapshot byte values instead of silently coercing them.

- Correct SemVer prerelease ordering using identifier-by-identifier numeric/string precedence, reject invalid numeric prerelease identifiers with leading zeroes, and enforce npm-style prerelease range gating in both CommonJS and ESM installers.

- Preserve the registry's original Subresource Integrity metadata and resolved tarball URL in install results and generated npm v3 lockfiles; keep the verified digest algorithm as a separate result field so lockfile integrity remains reusable.

- Support validated POSIX PAX path/size records and GNU long-name records when extracting npm tarballs, while retaining checksum, size-limit, duplicate-path and traversal protections; archive links remain unsupported.

- Added CommonJS and ESM edge-case tests for npm tar parsing, path traversal and duplicate-entry rejection, SRI parsing, semantic-version parsing and range evaluation.
- Added nine runnable runtime examples and a guide covering selective installation, VirtualFS, snapshots, npm package installation, trusted CLI-runner integration, crypto, compression and version ranges.
- Added parallel CommonJS and ESM VirtualFS contract tests for symlink/hard-link behavior, descriptor access and offsets, permissions, ownership, timestamps, watchers, callback/Promise APIs and snapshot restoration.
- Documented VirtualFS's supported filesystem contract and its intentional differences from operating-system filesystems, including simulated permissions and watcher semantics.
- Added `npm run examples:runtime` for offline-safe runtime examples; the registry-backed package-install example remains an explicit separate command.
- Expanded the quality roadmap with a coverage workflow, behavioral test guidance, CJS/ESM parity expectations and explicit limits on what coverage percentages prove.

- Validate npm installer resource limits as positive safe integers, rejecting zero, negative, fractional, string and unsafe values instead of silently falling back to defaults.
- Cache directories created during package extraction to avoid repeated VirtualFS existence checks for files sharing directory paths.
- Add a 512 MiB default aggregate decompressed-archive budget across packages installed by one installer instance, independently of the 128 MiB per-package limit; reject dependency trees that exceed the remaining budget.
- Reduce integrity-digest base64 conversion overhead by encoding the small digest buffer in one operation.
- Hardened npm tar extraction by validating each header checksum and numeric field, rejecting duplicate paths and unsupported special entries, and retaining safe path checks.
- Added a configurable decompressed archive ceiling (`maxUnpackedBytes`, default 128 MiB) to protect against gzip expansion bombs independently of the compressed tarball limit.
- Kept archive validation and decompression limits aligned across CommonJS and native ESM implementations; added regression tests for tampered headers, special entries and oversized decompressed archives.
- These safeguards improve package-installation robustness but do not add npm signature/provenance verification or make package contents safe to execute.


## 1.0.0-rc.21 — merge of the RC20 "integrated" and "slim" trees

- Merged: the integrated tree as base, plus the three `test/coverage` files that only the slim tree had.
- Fixed: the ESM root `install()` installed no ES polyfill, and neither root registered the seven RC16 ES features. Both roots now register the same feature ids.
- Fixed: CommonJS root now exports `EventEmitter`, `Buffer`, abort, encoding and stream classes, like ESM.
- Changed: `src/polyfills/es/*.cjs` is the single source for ES polyfills; `modules/es/*.mjs` is generated (`npm run generate`, checked by `npm test`).
- Fixed: Test262 deviations in the RC16 ES polyfills (names, lengths, non-constructors, argument checks).
- Changed behaviour: `Promise.try` rejects (no synchronous throw) for a non-callable callback, and returns a promise of the same constructor unwrapped. `Object.groupBy` and `Map.groupBy` ignore `this`, as specified.
- Fixed: `AbortSignal.any` event order and marking of dependents.
- Tooling: c8 branch coverage of first-party code; one CI workflow; WPT runner survives a browser crash.
- Package no longer ships the vendored Undici type declarations.
- Fixed (present in both input trees): `PackageInstaller` integrity checks on Node 18, and browser smoke scripts that imported over `file:` URLs.
- Tests: the Undici load test is skipped below Node 22.19; descriptor test no longer assumes native `toReversed`.
- Fixed: the edge smoke Worker used a compatibility date newer than its runtime supports.
- Known: Web fallbacks do not pass WPT; see `reports/wpt-summary.md`.

## 1.0.0-rc.20 — RC19 conformance integration

- Integrated focused ECMAScript conformance tests for immutable Array helpers, `Object.groupBy`, `Map.groupBy`, and `Promise.try`, including generic receivers, coercion edge cases, symbols, cross-realm constructors, and synchronous callback semantics.
- Restored specification-aligned `ToNumber`/`ToPropertyKey` handling, realm-aware group-by constructors, and synchronous generic `Promise.try` behavior in the RC20 source modules.
- Fixed Headers tuple-array initialization, MessageChannel structured-clone port cleanup on all completion/error paths, and AbortSignal timeout fallback recursion/validation/timer cleanup.
- Expanded API-to-test traceability and retained RC20's newer EventSource, XHR, browser matrix, runtime matrix, build graph, and coverage architecture.
- These are local regression-test additions; official Test262/WPT and non-Node runtime/browser results remain dependent on CI execution and are not claimed as passed here.

## 1.0.0-rc.17 — unified `cross` package

- Renamed the distributable package to `cross` and integrated the complete `crossjs-webpolyfills` v1.15.0 source tree, including vendored Undici, into `modules/web/`.
- Added a unified Web ESM namespace, dedicated `crossjs/web/*` subpaths, and CommonJS asynchronous bridge APIs.
- Exposed Web installers and capability resolvers from the ESM root while preserving existing ECMAScript, Node.js, browser and runtime APIs.
- Merged Web documentation, third-party notices, examples, benchmarks, Playwright browser smoke tests and upstream API tests into the main repository.
- Added dedicated Web API docs generation, compatibility reporting, release smoke checks, benchmark commands and CI browser-matrix integration.
- Retained explicit caveats for incomplete browser standards and host-dependent capabilities; this merge does not claim full standards conformance.

## 1.0.0-rc.16

- Added `node/querystring` and `node/assert` CommonJS/ESM subpath APIs.
- Added `node/fs` VirtualFS adapter with Promise wrappers and basic read/write streams.
- Added `PersistentVirtualFS` with IndexedDB persistence and process-local memory fallback.
- Extended Node stream helpers with `Readable.from`, `pipeline`, `finished`, and `promises.pipeline`.
- Added API-to-test traceability manifest and focused explicit branch-point coverage reporting.
- Expanded README with supported RC16 API details and explicit remaining compatibility gaps.
- WPT/Test262 runners and per-API WPT reporting retained; full suite conformance is not claimed without execution.

## 1.0.0-rc.14 - API completeness and documentation

- Expanded VirtualFS with bounded read/write descriptor modes, exclusive-create flags, `opendir` handles and async iteration, `statfs` metadata, timestamp updates, owner metadata, and Promise aliases for link operations.
- Added directory enumeration of symbolic links, symbolic-link rename handling, and v3 snapshots that preserve simulated timestamps and uid/gid metadata.
- Added focused CommonJS and ESM runtime regression tests for descriptor access, directory handles, symlink entries, metadata and snapshot round trips.
- Added inline JSDoc to core, runtime and registered feature modules; `npm run docs` now generates `docs/API.md` and `FEATURES.md` from those comments.
- Updated TypeScript runtime declarations and runtime documentation.
- Expanded README with the supported public API inventory and explicit missing-feature lists for ECMAScript, Node.js, Web APIs, VirtualFS, npm, CLI execution and sandboxing.
- Compatibility remains partial and experimental; simulated filesystem metadata is not OS enforcement, npm is not Arborist parity, and sandbox deployment remains integrator-managed.

## 1.0.0-rc.12 - Runtime capability expansion

- Expanded VirtualFS with Node-style file descriptors (`openSync`, `readSync`, `writeSync`, `closeSync`), append/copy/truncate/remove/access/realpath/temp-directory operations, richer stat metadata, `Dirent`-style directory entries, callback and Promise aliases, and a `promises` view. CommonJS and ESM runtime implementations are kept in parity.
- PackageInstaller now resolves regular and optional dependency trees with bounded package counts, selects compatible semver ranges for common exact/caret/tilde ranges, installs conflicting dependency versions under nested `node_modules`, and verifies npm `dist.integrity` (SHA-512/384/256/1, strongest available first) before unpacking.
- Lifecycle hooks remain disabled by default. An application may explicitly enable them and provide a trusted `lifecycleRunner`; CrossJS never evaluates package lifecycle scripts itself. CLI `runBin` still requires a trusted runner.
- Added a deployable cross-origin sandbox companion page (`sandbox/`) with an exact-parent-origin handshake, CSP template, bounded module source, module-export contract and Blob URL cleanup. Host response headers and deployment configuration are documented.
- Added runtime regression coverage for file descriptors, directory entries, dependency resolution, integrity mismatch rejection, and the explicit lifecycle execution boundary.
- Remaining boundaries: this is not complete Node `fs` emulation; symlinks, hard links, mounts, OS permissions, full file descriptor semantics, peer dependency solving, lockfile generation, npm signature verification and lifecycle execution without an app-supplied trusted runner are not provided.

# Changelog

## 1.0.0-rc.21 — merge of the RC20 "integrated" and "slim" trees

- Merged: the integrated tree as base, plus the three `test/coverage` files that only the slim tree had.
- Fixed: the ESM root `install()` installed no ES polyfill, and neither root registered the seven RC16 ES features. Both roots now register the same feature ids.
- Fixed: CommonJS root now exports `EventEmitter`, `Buffer`, abort, encoding and stream classes, like ESM.
- Changed: `src/polyfills/es/*.cjs` is the single source for ES polyfills; `modules/es/*.mjs` is generated (`npm run generate`, checked by `npm test`).
- Fixed: Test262 deviations in the RC16 ES polyfills (names, lengths, non-constructors, argument checks).
- Changed behaviour: `Promise.try` rejects (no synchronous throw) for a non-callable callback, and returns a promise of the same constructor unwrapped. `Object.groupBy` and `Map.groupBy` ignore `this`, as specified.
- Fixed: `AbortSignal.any` event order and marking of dependents.
- Tooling: c8 branch coverage of first-party code; one CI workflow; WPT runner survives a browser crash.
- Package no longer ships the vendored Undici type declarations.
- Fixed (present in both input trees): `PackageInstaller` integrity checks on Node 18, and browser smoke scripts that imported over `file:` URLs.
- Tests: the Undici load test is skipped below Node 22.19; descriptor test no longer assumes native `toReversed`.
- Fixed: the edge smoke Worker used a compatibility date newer than its runtime supports.
- Known: Web fallbacks do not pass WPT; see `reports/wpt-summary.md`.

## 1.0.0-rc.11 - Runtime foundations

- Added optional `crossjs-polyfills/runtime` entry point, keeping the core polyfill entry independent and lightweight.
- Added bounded in-memory `VirtualFS` with byte-preserving file operations, directories, watchers and JSON-friendly snapshots.
- Added native-first Web Crypto adapter and CompressionStream/DecompressionStream helpers.
- Added worker request/reply utility, explicit transfer helper using `structuredClone`, and pending-request cleanup.
- Added cross-origin iframe sandbox messaging bridge with exact source/origin checks, restrictive iframe sandboxing and timeouts.
- Added experimental npm tarball installer with safe archive paths and download-size limit; dependency graph installation, integrity verification and lifecycle scripts are not implemented.
- CLI bin discovery is supported, but execution requires an application-supplied trusted runner; no arbitrary `eval` execution is provided.
- Added runtime security documentation and a browser microbenchmark harness.
- No WebAssembly or WebGPU dependency was introduced: no representative workload currently demonstrates a benefit over native browser APIs.

## [1.0.0-rc.10] - Performance and ecosystem review

- Reworked fallback UTF-8 encoding to pre-size typed-array output and write directly into it; `encodeInto()` no longer creates a temporary array per Unicode scalar.
- Reduced streaming TextDecoder allocations by decoding directly from supplied byte views when no partial sequence is pending.
- Optimized Buffer string conversions with typed-array allocation, direct hex nibble parsing, reduced intermediate copies and a reusable UTF-8 decoder.
- Reduced Blob construction to one final backing-store copy while preserving immutability of caller-owned buffers.
- Added regression coverage for encoding, streaming decode, Buffer encodings and Blob copy semantics.
- Added a repeatable local performance benchmark and documented the decision not to add WebAssembly/WebGPU without a workload-specific measured benefit.
- Added an almostnode feature comparison and a scope-aware roadmap for crypto, compression, workers and a possible separate runtime companion.
- No WebAssembly or WebGPU dependency was introduced; native platform APIs remain preferred when available.

## 1.0.0-rc.9 — 2026-12-28

### Added
- Added IDNA CONTEXTO checks for middle dot, Greek numeral sign, Hebrew punctuation, Katakana middle dot and mixed Arabic digit sets, plus contextual joiner/virama and basic bidi validation before Punycode encoding.
- Added genuine BYOB ArrayBuffer transfer using structured-clone transfer semantics: the caller-supplied view buffer is detached and the reader receives a view over the transferred backing store. BYOB DataView and typed-array result views retain their element type and byte range.
- Hardened Node CORS handling with additional safelisted-header checks, credential-sensitive wildcard handling, per-hop redirect CORS checks, redirect policy propagation and stripping of sensitive headers across origins. `credentials: "omit"` suppresses explicit credential headers in the Node transport.
- Expanded FormData(form, submitter) to include the selected submitter and filter common unsuccessful controls, disabled controls and unchecked checkboxes/radios; added empty-file and multiple-select handling.
- Expanded the WPT runner's test discovery and execution paths for `.any.js`, `.window.js`, `.worker.js` and HTML tests, including `META: global=window,worker` coverage and worker harness reporting.
- Added RC9 regression tests for IDNA contextual/bidi rejection, BYOB detachment/alignment and FormData submitter behavior.

### Changed
- Updated package metadata, README, compatibility notes and release thresholds to `1.0.0-rc.9`.
- Updated release documentation to distinguish implemented RC9 improvements from still-incomplete standards work and to keep the official-browser release gate fail-closed.

### Known limitations
- IDNA is still not full UTS #46: the complete mapping/status tables, deviation handling, all CONTEXTJ/CONTEXTO cases, complete RFC 5893 bidi checks, A-label validation and complete URL Standard parsing/state transitions remain incomplete. The contextual/bidi checks in this release are a constrained implementation, not a certified IDNA profile.
- BYOB now performs actual ArrayBuffer detachment/transfer where `structuredClone(..., { transfer })` is supported, but does not yet implement all pull-into descriptors, minimum-fill behavior, all close/error corner cases, transfer of streams, or every Streams Standard queue algorithm. Runtimes without transfer support reject BYOB reads rather than silently copying.
- Node Fetch remains a constrained transport: there is no standards-complete cookie jar, credential store, cache, integrity verification, complete referrer policy, preflight cache, redirect algorithm or complete CORS filtering. Browser networking still delegates to native Fetch.
- FormData submission remains partial: disabled-fieldset/first-legend semantics, form-associated custom elements, all input types, dirname/directionality, exact line-break normalization, submitter image coordinates and every HTML entry-list algorithm are not complete. Multipart parser/serializer still has RFC edge cases.
- The WPT runner now recognizes window, worker and HTML test shapes, but it is a focused static server rather than full `wptserve`; dynamic server handlers and some worker helper patterns remain unsupported. The pinned upstream suite could not be fetched in this environment because GitHub DNS is unavailable, and Playwright is not installed. Chromium/Firefox/WebKit official results therefore remain not-run; the release gate remains blocked.

## 1.0.0-rc.8 — 2026-12-28

### Added
- Added WHATWG legacy numeric IPv4 host parsing (decimal, octal and hexadecimal forms), fullwidth ASCII and Unicode-dot mapping, NFC normalization, and stricter IDNA label checks alongside existing Punycode and IPv6 canonicalization.
- Expanded byte-stream BYOB handling for DataView and typed-array views, copied result-buffer ownership, pending-close responses, and BYOB response validation.
- Added Node Fetch CORS preflight and response allow-origin/credentials checks when an explicit client referrer/origin context is supplied; retained streaming HTTP request uploads and streamed response bodies.
- Added incremental multipart FormData ReadableStream serialization and byte-preserving multipart parsing into text and File entries.
- Corrected Blob MIME type validation to permit valid printable ASCII MIME parameters such as multipart boundaries.
- Added RC8 CommonJS and ESM regression suites for numeric IP hosts, Unicode host mapping, IPv6, BYOB, multipart round trips, streaming serialization and Node CORS preflight.
- Added per-browser/per-API WPT release thresholds and explicit not-run reporting; official suite execution remains pending where the pinned upstream checkout and browser runtime are unavailable.

### Changed
- Synchronized URL, Streams, FormData and Blob behavior across CommonJS and native ESM implementations.
- Updated package version and compatibility metadata to 1.0.0-rc.8.

### Known limitations
- IDNA support is UTS #46-oriented but does not yet include the complete UTS #46 mapping/status tables, contextual rules or bidi validation.
- BYOB does not yet detach/transfer caller ArrayBuffers or implement every pull-into descriptor and stream-transfer algorithm.
- Node CORS is a constrained implementation requiring an explicit `referrer` or `Origin` context; browser security still delegates to the browser. Cache, integrity, credentials/cookie jar, full safelist rules and complete Fetch algorithms remain incomplete.
- Multipart parsing/serialization does not yet cover every malformed-header, filename encoding, nested multipart or HTML form successful-control edge case.
- The pinned official WPT checkout could not be fetched in this environment because `github.com` DNS resolution failed. Chromium, Firefox and WebKit pass rates are therefore null/not-run, not inferred from local tests.

# Changelog

## 1.0.0-rc.21 — merge of the RC20 "integrated" and "slim" trees

- Merged: the integrated tree as base, plus the three `test/coverage` files that only the slim tree had.
- Fixed: the ESM root `install()` installed no ES polyfill, and neither root registered the seven RC16 ES features. Both roots now register the same feature ids.
- Fixed: CommonJS root now exports `EventEmitter`, `Buffer`, abort, encoding and stream classes, like ESM.
- Changed: `src/polyfills/es/*.cjs` is the single source for ES polyfills; `modules/es/*.mjs` is generated (`npm run generate`, checked by `npm test`).
- Fixed: Test262 deviations in the RC16 ES polyfills (names, lengths, non-constructors, argument checks).
- Changed behaviour: `Promise.try` rejects (no synchronous throw) for a non-callable callback, and returns a promise of the same constructor unwrapped. `Object.groupBy` and `Map.groupBy` ignore `this`, as specified.
- Fixed: `AbortSignal.any` event order and marking of dependents.
- Tooling: c8 branch coverage of first-party code; one CI workflow; WPT runner survives a browser crash.
- Package no longer ships the vendored Undici type declarations.
- Fixed (present in both input trees): `PackageInstaller` integrity checks on Node 18, and browser smoke scripts that imported over `file:` URLs.
- Tests: the Undici load test is skipped below Node 22.19; descriptor test no longer assumes native `toReversed`.
- Fixed: the edge smoke Worker used a compatibility date newer than its runtime supports.
- Known: Web fallbacks do not pass WPT; see `reports/wpt-summary.md`.

## 1.0.0-rc.7 — 2026-12-28

### Added
- Added RFC 3492 Punycode encoding for Unicode domain labels and canonical IPv6 serialization, including compressed zero runs and IPv4-embedded IPv6 addresses.
- Corrected URLSearchParams form-urlencoded encoding for the WHATWG percent-encode set (including `~`).
- Added Blob.stream() backed by CrossJS byte streams.
- Added multipart/form-data serialization for FormData, including repeated fields, file parts, content types, CRLF framing and generated boundaries.
- Added streaming Node Fetch request uploads from CrossJS ReadableStreams/async iterables and streaming response bodies backed by CrossJS ReadableStream.
- Extended Request browser options for mode, referrer policy, integrity and keepalive; browser CORS enforcement remains delegated to the browser's Fetch security implementation.
- Improved ReadableStream reader.closed settlement and tee branch cancellation behavior.
- Added CommonJS and ESM regression coverage for IDNA, IPv6, byte streams, tee cancellation, Blob streaming, multipart encoding and streaming Fetch.
- Added Fetch to the WPT browser runner's per-API suite matrix.

### Changed
- Package version advanced to `1.0.0-rc.7`.
- Browser Fetch continues to use the user agent's network transport so browser CORS, preflight and forbidden-header security checks remain enforced by the browser.

### Known limitations
- IDNA support implements Punycode and basic domain-label validation, not the complete UTS #46 mapping/status rules or all WHATWG special-host numeric IPv4 parsing cases.
- URL remains a focused parser/serializer; opaque origins, full setter/state-machine behavior, IPv4 legacy forms and complete path/query/fragment percent-encode sets remain incomplete.
- Streams still need complete BYOB close/respond edge cases, transfer support, pipe shutdown ordering, writable abort/close race coverage and all queuing strategy corner cases.
- Node Fetch does not implement browser CORS/preflight enforcement, cache, referrer policy, integrity or the browser security model. Browser builds delegate CORS enforcement to native browser Fetch.
- Multipart FormData serialization is implemented for outbound bodies; multipart parsing, full HTML successful-control semantics, and all filename/header escaping corner cases remain incomplete.
- Official WPT pass rates are pending until the pinned upstream checkout and supported browsers are available. No pass rates are inferred from local regression tests.

## 1.0.0-rc.5 — 2026-12-28

### Added
- CrossJS-owned URL and URLSearchParams implementations with relative resolution, query mutation, iteration and serialization.
- CrossJS ReadableStream, WritableStream and TransformStream primitives with reader/writer locking, queued reads, cancellation, piping and transformation.
- CrossJS Headers, Request and Response classes, body consumption helpers, response factories and a fetch facade with abort-signal forwarding.
- Registered Web APIs in CommonJS and native ESM entry points with named exports.

### Changed
- Fetch network I/O remains an environment transport adapter; the API classes and body model are CrossJS-owned.

### Known limitations
- URL is not yet a complete WHATWG URL implementation (IDNA, opaque origins, full IPv6 validation and edge cases remain).
- Streams omit BYOB readers, full queuing strategies and complete tee cancellation/pipe option semantics.
- Fetch does not yet implement a standalone HTTP transport or complete CORS, cache, redirect and streaming-body semantics.
- RC5 is not a claim of full WPT conformance. See `reports/rc5-conformance.md`.


## 1.0.0-rc.4 — 2026-12-28

### Added
- Replaced the minimal UTF-8 encoder with a direct Unicode-scalar-value UTF-8 encoder.
- Added `TextEncoder.encodeInto()` with code-point-safe destination truncation and `{ read, written }` accounting.
- Expanded `TextDecoder` with `fatal`, `ignoreBOM`, streaming decode state, UTF-16LE/BE, and Windows-1252 decoding.
- Implemented CrossJS `AbortController` and `AbortSignal` rather than selecting host constructors.
- Added abort reasons, `throwIfAborted()`, event listener options and listener objects, `AbortSignal.abort()`, `AbortSignal.any()`, and `AbortSignal.timeout()`.
- Added focused regression tests for encoding and abort behavior; included browser-polyfill tests in the normal Node regression command.
- Registered the CrossJS AbortController fallback in the CommonJS root and exposed both new web APIs from the native ESM root.

### Changed
- Updated compatibility metadata to distinguish implemented subsets from host adapters and to document remaining conformance gaps.
- Updated package version to `1.0.0-rc.4`.

### Known limitations
- TextDecoder does not yet implement every WHATWG Encoding Standard label/decoder. The supported legacy set is UTF-8, UTF-16LE/BE, and Windows-1252 aliases.
- The URL, Fetch, Web Streams, Blob, and FormData packages remain host adapters; independent CrossJS implementations are still required before those WPT suites can validate CrossJS behavior.
- This release is not a claim of full Web Tests conformance. See `reports/rc4-conformance.md`.

## 1.0.0-rc.6 — 2026-12-28

### Added
- Expanded independent URLSearchParams parsing, forgiving percent-byte decoding, URL resolution coverage, and a native ESM implementation synchronized with CommonJS.
- Added byte-oriented ReadableStream queues, BYOB reader mode, BYOB requests, byte chunk validation, and demand-driven pull scheduling.
- Added WritableStream queue sizing, `desiredSize`, `ready` backpressure signaling, serialized sink writes, and close/abort state handling.
- Added independent in-memory Blob and File implementations with byte-safe slicing, `arrayBuffer()`, and `text()`.
- Added ordered FormData entries and append/delete/get/getAll/has/set/iteration behavior, including File normalization.
- Added a Node HTTP/HTTPS Fetch transport implemented over Node's HTTP modules, including request bodies, response bytes, abort forwarding, and redirect handling. Browser builds retain an explicit browser transport adapter because browser networking is controlled by the user agent.
- Exposed Blob, File, FormData and the Web APIs through CommonJS and native ESM root exports; expanded TypeScript declarations.
- Extended the pinned WPT checkout and browser runner to cover URL, Streams and FileAPI `*.any.js` suites where supported.
- Added RC6 regression tests for BYOB reads, backpressure, Blob/File/FormData behavior, and live local HTTP Fetch requests in both CJS and ESM.

### Changed
- Package version advanced to `1.0.0-rc.6`.
- The Fetch implementation now selects an independent Node transport in Node.js; browser transport remains a host adapter and is not represented as an independent browser networking stack.

### Known limitations
- URL is still a focused parser/serializer, not a complete WHATWG URL Standard implementation. Full IDNA processing, special-host parsing, IPv6 validation, opaque paths/origins, and the complete setter/state machine remain open.
- Streams now support core byte/BYOB and queue backpressure behavior, but the complete Streams Standard remains open: BYOB edge cases, tee cancellation, transfer, pipe shutdown ordering, writable abort/close races, and all queuing strategy corner cases need WPT coverage.
- Node Fetch transport is independent for HTTP/HTTPS but does not yet implement the complete Fetch Standard (CORS, preflight, cache, referrer policy, integrity, browser security model, streaming response bodies, and all redirect semantics). Browser builds use the browser's fetch transport adapter.
- FormData is an in-memory data model; multipart encoding/decoding and full HTML form successful-control rules are incomplete.
- Official WPT pass rates are not claimed in this release report until the pinned upstream suite is checked out and executed in supported browser runners. The report distinguishes local regression results from WPT results.

## 1.0.0-rc.13 — 2026-12-28

### Added
- Extended optional VirtualFS with symbolic links, hard-link aliases, realpath/readlink/lstat behavior, basic mode metadata and access checks, mount registration, and version-2 snapshots preserving links, modes and hard-link groups.
- Expanded npm version selection with exact, caret, tilde, comparator, wildcard, OR and simple hyphen ranges; added peer dependency validation and generated lockfile metadata.
- Added `runBinInSandbox()` to route compatible package CLI modules through the configured cross-origin sandbox, with explicit execution context forwarding.
- Expanded sandbox module context forwarding while retaining exact source/origin checks and the no-host-`eval` execution model.
- Added RC13 runtime boundary documentation and regression coverage for filesystem links, permissions, mounts, semver behavior and sandbox context forwarding.

### Changed
- Advanced package version to `1.0.0-rc.13`; core polyfill exports remain unchanged and runtime features remain opt-in.

### Remaining limitations
- VirtualFS permission metadata is simulated, mount forwarding is intentionally limited, and full Node filesystem semantics (including platform-specific behavior, complete descriptor flags, ACLs, ownership enforcement and locking) are not claimed.
- npm resolution is not full npm Arborist: peer auto-placement, complete semver edge cases, all registry signature verification, all tar/PAX extensions and npm CLI lockfile parity remain open.
- Sandbox CLI execution currently wraps the bin source as an async function body; it does not provide Node `require`, `process`, a shell or static `import`, so ordinary npm bin packages are not universally compatible. Lifecycle scripts still require an explicit trusted runner.
- A separately hosted sandbox origin and deployment-specific CSP/isolation configuration remain required. Real Chromium, Firefox and WebKit sandbox security runs are still required.

## 1.0.0-rc.14 - API completeness and documentation

- Expanded VirtualFS with bounded read/write descriptor modes, exclusive-create flags, `opendir` handles and async iteration, `statfs` metadata, timestamp updates, owner metadata, and Promise aliases for link operations.
- Added directory enumeration of symbolic links, symbolic-link rename handling, and v3 snapshots that preserve simulated timestamps and uid/gid metadata.
- Added focused CommonJS and ESM runtime regression tests for descriptor access, directory handles, symlink entries, metadata and snapshot round trips.
- Added inline JSDoc to core, runtime and registered feature modules; `npm run docs` now generates `docs/API.md` and `FEATURES.md` from those comments.
- Updated TypeScript runtime declarations and runtime documentation.
- Expanded README with the supported public API inventory and explicit missing-feature lists for ECMAScript, Node.js, Web APIs, VirtualFS, npm, CLI execution and sandboxing.
- Compatibility remains partial and experimental; simulated filesystem metadata is not OS enforcement, npm is not Arborist parity, and sandbox deployment remains integrator-managed.

## 1.0.0-rc.15

- Added V8 execution-based line coverage collection with machine-readable and Markdown reports (`reports/coverage.json`, `reports/coverage.md`).
- Added API accuracy checks for package export targets, implemented compatibility-registry records, JSDoc public API coverage and README missing-feature inventory.
- Added Git pre-commit automation (`npm run setup:hooks`) to regenerate and stage API docs and feature registry on every configured local commit; CI independently checks generated docs.
- Expanded generated API documentation to include package subpath exports and the count of annotated public API entries.
- Added an explicit RC15 missing/incomplete feature inventory to README, including standards, Node.js, VirtualFS, npm, browser runtime and security gaps.
- Added `test:api`, `test:coverage`, `test:quality`, `docs:check` and hook setup scripts.
- Coverage is reported as approximate V8 line-hit coverage, not branch coverage or proof of conformance.
