# CrossJS architecture knowledge base

**Status:** Initial evidence-based baseline  
**Reviewed ref:** `main` baseline `274564dbd6dc171899c7d264cd399b1ac2641abc`  
**Reviewed source:** repository files fetched from GitHub; see evidence index below.

This document distinguishes implemented and documented behavior from architectural direction. It is an index and synthesis, not a replacement for the detailed contracts linked below.

## 1. Project identity and operating constraints

CrossJS is a JavaScript compatibility and utility library organized around ECMAScript, Node.js, Web-platform and cross-platform utility capabilities. The package currently reports version `0.1.0-0.dev.0` and maturity `experimental`, derived from the roadmap release policy. Compatibility APIs may implement tested subsets rather than complete standards.

- Production branch: `main`
- Shared development branch: `dev/architecture-audit-quality`
- PR #203 is the current sole open development PR from the shared branch into `main` (checked 2027-01-02). Earlier development PRs have been merged; consult the machine-readable roadmap registry for the current PR number rather than relying on this snapshot.
- Repository workflow: one shared development branch and one open development PR; no parallel feature branches or competing PRs.
- Runtime baseline declared by package metadata: Node.js >=18.

## 2. Legacy source layout (not the normative target architecture)

The current maintained implementation tree is `src/`, with four legacy component directories. These are implementation-state groupings only; the normative target is the six-layer model in CORE-ARCHITECTURE.md:

| Component | Responsibility | Architectural boundary |
|---|---|---|
| `src/es/` | ECMAScript standards and proposals | Not Node- or Web-specific; feature modules are independently installable. |
| `src/node/` | Node.js standards and Node-specific compatibility | Native passthroughs and CrossJS adapters/fallbacks; browser-conditioned behavior must fail explicitly where Node facilities are unavailable. |
| `src/web/` | Browser and Web-platform standards | Native-first Web API adapters and compatibility subsets. |
| `src/util/` | Shared cross-platform data, numerical, geometry, I/O and runtime utilities | Canonical shared implementation; avoid duplicating low-level helpers in platform components. |

`src/index.cjs` is the root feature registry/installer entry. There are no separate top-level `io` or `runtime` source components: these are under `src/util/io/` and `src/util/runtime/`. Legacy package paths `crossjs/io` and `crossjs/runtime` remain compatibility aliases; new consumers should use `crossjs/util/io` and `crossjs/util/runtime`.

The package exposes CommonJS and ESM entry points and a large conditional export map in `package.json`. Public package exports and declaration targets are therefore architectural contracts, not incidental build details.

## 3. Cross-cutting design principles

The inspected repository guidance establishes these constraints:

1. Native-first behavior: prefer host-native implementations where available.
2. Side-effect-free imports: importing a module must not patch globals; global changes are explicit through installer APIs.
3. Selective installation and loading: resolve only the requested compatibility features where the entry-point model permits it.
4. Platform separation: keep Node-only imports out of browser-reachable paths and browser globals out of Node-only paths unless guarded and tested.
5. Canonical shared implementations: reusable logic belongs in `util`; platform bindings belong in `node` or `web`.
6. CJS/ESM consistency: inspect and test both module systems when changing shared behavior.
7. Evidence-bounded compatibility: export-name parity, mapped test files, or a passing narrow fixture do not prove semantic parity or complete standards conformance.
8. Explicit data semantics: ownership, mutability, lifetime, copying, transfer, synchronization, numeric precision, missing/null distinctions, ordering and error behavior must be documented and tested.

## 4. Data, memory and compute architecture

The stated architectural direction is to evolve `crossjs/util` into a shared data and compute foundation for scientific computing, machine learning, geospatial processing, visualization and 3D graphics. The central goal is one canonical data model with multiple interoperable execution backends, while making materialization, copies and host/device transfers explicit.

### Existing foundations documented by the repository

- `NumericStorage`: typed-array storage, ownership metadata, views and transferable descriptors.
- `NDArray`: shape/stride/offset-aware numeric arrays.
- `Column`, `Series`, `TableIndex`, and `Table`: nullable and indexed tabular data.
- `util/ml`: numerical/ML helpers, tensor layout helpers, metrics, FFT, Tensor facade and `ComputeRegistry`.
- `util/webgpu`: WebGPU discovery and optional device/Dawn host integration.
- `util/gpu`: GPU.js compatibility adapter and deterministic CPU mock.
- Geometry/geodesy/spatial indexes: documented subsets for CRS, WKT, coordinate transforms, projections and planar spatial indexes.
- Arrow-compatible primitive buffer descriptors and bounded Arrow JS/PyArrow conformance.

### Important documented limits

- CPU/host storage is the authoritative current foundation.
- `Tensor` is a CPU-backed facade; it is not evidence of fully device-resident tensor storage.
- `ComputeRegistry` provides explicit capability matching; it is not an adaptive universal execution planner.
- WebGPU and GPU.js integrations are experimental and do not establish universal acceleration.
- Arrow interoperability is a bounded primitive-buffer subset, not Arrow IPC/Flight/C Data Interface or complete nested/dictionary/extension support.
- External ecosystem targets do not imply API parity.
- Zero-copy is only valid where memory layout, domain, ownership and lifetime genuinely permit it.

### Target architectural layers

1. Data and memory.
2. Numerical compute.
3. ML interoperability.
4. Domain adapters (including geospatial, scientific, tabular, visualization and 3D).

These are logical responsibilities, not a mandate to create new top-level source components. Shared code belongs primarily in `src/util`; host-specific bindings remain in `src/web` and `src/node`.

## 5. Public API, generated artifacts and documentation

- `package.json` `exports` defines package subpaths and conditional CJS/ESM/browser/type targets.
- `types/` contains public TypeScript declarations.
- `compatibility.json` and generated `FEATURES.md` describe feature status and detection metadata.
- `conformance/interoperability-ecosystems.json` records external ecosystem maturity and tested surfaces.
- `conformance/api-test-map.json` maps API areas to tests.
- `conformance/audit-catalog.json` records audit scope, commands, evidence and explicit non-claims.
- Generated CJS/ESM and documentation artifacts must be regenerated with their owning scripts, not hand-edited.

## 6. Quality and evidence model

The repository defines a layered evidence hierarchy:

1. Source and package metadata: declared files, exports, declarations and feature records.
2. Static audits: structural relationships, export names, declaration targets and test mappings.
3. Focused unit/regression tests: only the behavior asserted by those tests.
4. Runtime/browser matrices: behavior in the named runtime/browser and version.
5. Independent interoperability fixtures and optional runtimes: only the cases exercised.
6. Benchmarks: only the defined runtime, host, workload and configuration.

Key commands declared in `package.json` and `AGENTS.md` include:

- `npm test`: full project suite.
- `npm run lint`: syntax checks.
- `npm run test:generated`: generated-artifact and documentation consistency.
- `npm run test:api`: public API checks.
- `npm run test:traceability`: audit integrity, traceability, parity and TypeScript contracts.
- `npm run test:types`: TypeScript contract compilation.
- `npm run test:web`, `npm run test:node`, `npm run test:node-parity`, `npm run test:esm`: focused runtime suites.

No test command was executed as part of this initial remote file inspection. The existence of a script is not evidence that it currently passes.

## 7. Documentation consistency status

The earlier PR #193 reference in the audit strategy was corrected. The current strategy uses the shared branch `dev/architecture-audit-quality` and PR #203 as the sole active development lane at the time of this update. The machine-readable roadmap registry is authoritative for the live PR number. This knowledge base is a living record and must be refreshed when branch state or evidence changes.

## 8. Evidence index

The baseline above was synthesized from these files fetched from `dev/architecture-audit-quality`:

- `README.md`
- `package.json`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `docs/SOURCE-LAYOUT.md`
- `docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md`
- `docs/DATA-MEMORY-CONTRACT.md`
- `docs/IMPLEMENTATION-INVENTORY.md`
- `docs/AUDIT-AND-TESTING-STRATEGY.md`

The machine-readable registries and tests remain the detailed sources of truth for specific capabilities. Re-inspect them before changing implementation or making compatibility claims.

## 9. Source-level dependency observations

The following edges were confirmed directly in the CommonJS implementations:

| Consumer | Direct internal dependencies | Architectural interpretation |
|---|---|---|
| `NumericStorage` (`src/util/storage.cjs`) | `dtype.cjs` | Storage depends on canonical dtype metadata and casting helpers. |
| `NDArray` (`src/util/nd-array.cjs`) | `storage.cjs`, `dtype.cjs` | NDArray composes the storage abstraction and dtype semantics. |
| `Column` (`src/util/column.cjs`) | `storage.cjs`, `nd-array.cjs`, `dtype.cjs` | Column reuses numeric storage and NDArray views rather than introducing a separate numeric allocation model. |
| `Table` (`src/util/table.cjs`) | `column.cjs`, `storage.cjs`, `dtype.cjs` | Table builds tabular behavior on the column/storage layer. |
| `Series` (`src/util/series.cjs`) | `table.cjs`, `dtype.cjs` | Series is composed over Table/TableIndex and dtype promotion. |
| `Tensor` (`src/util/ml/tensor.cjs`) | `nd-array.cjs`, `storage.cjs`, `dtype.cjs` | Tensor is a facade over the same dense array and storage contracts. |
| `ComputeRegistry` (`src/util/ml/compute.cjs`) | No direct storage/backend imports | Provider selection is a separate capability registry; execution handlers are injected by registration. |
| Root feature runtime | `feature-registry.cjs`, dynamically resolved feature module paths | Feature loading is registry-driven and cached; installation is explicit. |

This is a verified subset of dependency edges, not a complete generated import graph. Dynamic imports, generated ESM bridges, vendor code and platform-specific entry points require a full graph extraction before declaring global dependency direction or cycle-freedom.

## 10. Findings and questions from the first source pass

### F-ARCH-001 — Compute memory-domain vocabulary differs from storage vocabulary

**Status:** Open architectural consistency question  
**Evidence:**
- `NumericStorage.memoryDomain` reports `host` or `shared` in `src/util/storage.cjs`.
- `ComputeRegistry.select()` defaults its `memoryDomain` argument to `cpu` in `src/util/ml/compute.cjs`.
- The focused registry tests register CPU handlers with `memoryDomains: ['cpu']` and WebGPU handlers with `['webgpu']` in `test/util/ml-compute.test.mjs`.

**Impact:** The similarly named memory-domain fields use different vocabularies across the data and compute layers. An adapter connecting a `NumericStorage` or `Tensor` to `ComputeRegistry` needs an explicit mapping (for example, host storage to CPU execution), but that mapping is not evident in these inspected contracts. This can cause integration confusion or unsupported selection if callers pass storage metadata directly.

**Recommendation:** Decide and document whether compute `memoryDomains` means *execution location* (CPU/GPU) or *storage domain* (host/shared/device). If it means execution location, rename or document it accordingly and define a typed adapter mapping from storage domain to execution location. If it means storage domain, align accepted values and tests with `NumericStorage.memoryDomain`. Do not change the public contract until the intended meaning and compatibility impact are reviewed.

**Severity:** Medium (integration contract clarity; no demonstrated runtime defect).

### F-ARCH-002 — CJS and ESM utility-root loading strategies differ

**Status:** Open performance/packaging question  
**Evidence:**
- `src/util/index.cjs` defines enumerable getters and loads each mapped module on first property access.
- Generated `src/util/index.mjs` statically imports its constituent modules and assembles the export object during module evaluation.

**Impact:** Importing the utility root can evaluate a broader set of modules under ESM than under CommonJS, even when a consumer accesses only a small subset. This is not necessarily a correctness defect; it is a potentially meaningful difference in startup cost and bundler tree-shaking behavior.

**Recommendation:** Measure representative cold import time and module evaluation for CJS and ESM, and inspect package/bundler behavior. If eager ESM loading is intentional, document it. If not, consider explicit subpath imports or a generated lazy ESM design, subject to static named-export constraints and compatibility tests.

**Severity:** Low pending measurement.

### F-ARCH-003 — Audit strategy contained stale active-PR metadata

**Status:** Corrected in this milestone  
**Evidence:** The single-development-lane section named PR #193 while the active canonical development lane and open PR are branch `dev/architecture-audit-quality` and PR #195. PR #193 is described as merged in the current PR #195 description.

**Resolution:** Updated the audit strategy to reference PR #195. This is documentation consistency only; it does not change branch protections or PR state.

## 11. Expanded package and audit-surface observations

A direct parse of package.json on the reviewed branch found:
- 194 package export-map entries.
- 619 unique literal target strings across the export definitions.
- 464 source-target strings and 146 declaration-target strings (target references, not verified unique existing files).
- 11 wildcard target patterns spanning ECMAScript, Node, Web polyfills and utility runtime modules.
- Node.js baseline >=18.

These counts are inventory signals, not proof that every target resolves. The public API audit is the owning static check for concrete export targets and classifications; a future independent audit should compare the expanded concrete export map against actual files and declaration resolution in both runtime conditions.

### Existing audit scope is intentionally bounded

- audit:api checks concrete package exports, conditional targets, declaration targets, documented symbols, mapped tests, classifications and placeholder signals. It does not execute every API or prove behavior.
- audit:exports loads concrete JavaScript targets in Node and compares export names. It does not prove real browser execution or semantic equivalence.
- audit:declarations compares named exports only for the browser-conditioned crossjs/util root pair (types/util-browser.d.ts and src/util/index-browser.mjs). It is not a package-wide signature/overload/generic parity check.
- test:types compiles TypeScript fixtures and declaration targets, but type compilation is not behavioral conformance.
- API-to-test traceability proves mapped test-file existence and recognized mapping, not assertion-level coverage of every symbol.

### F-ARCH-004 — Read-only data access can be bypassed through exposed backing memory

**Status:** Open contract clarification / API design question  
**Severity:** Medium (mutability-contract clarity; not yet demonstrated as a regression).

**Evidence:**
- NumericStorage exposes its typed array as data; toTypedArray() returns that same array unless { copy: true } is requested; buffer exposes the backing buffer.
- NDArray exposes data and guards its high-level set() method when readonly is true.
- Column exposes data, nullMask and missingMask; Column.set() checks readonly.
- docs/DATA-MEMORY-CONTRACT.md describes read-only state as a CrossJS access contract and notes that external mutation of borrowed buffers remains possible.

**Impact:** A caller can mutate values through a raw typed-array or buffer alias even when a storage/array/column wrapper is marked read-only. This may be an intentional low-level escape hatch, but the boundary between guarded high-level methods and unrestricted raw memory access needs to be explicit. Mask mutation can also alter null/missing semantics without calling Column.set().

**Recommendation:** Add explicit tests for the intended readonly boundary and document raw-memory escape hatches on data, buffer, toTypedArray(), and mask properties. If readonly is intended to mean strong immutability for all public access paths, redesign exposure (e.g. defensive copies or a constrained read API) rather than relying on a boolean flag. Preserve the current low-level API unless compatibility implications are reviewed.

### F-ARCH-005 — Declaration/runtime parity audit is root-only

**Status:** Open audit-coverage limitation  
**Severity:** Low (known scope limitation, not a defect).

**Evidence:** scripts/audit-declaration-runtime-parity.cjs compares types/util-browser.d.ts with src/util/index-browser.mjs. The audit catalog correctly declares this narrow scope and explicitly disclaims parity for every package subpath or runtime.

**Impact:** The audit name can be read more broadly than its actual coverage. TypeScript compilation provides complementary evidence but does not compare every runtime export with the corresponding declaration surface.

**Recommendation:** Keep the existing audit's scope explicit. Consider a later export-driven declaration-target audit that checks each concrete package export and each conditional target, with signature correctness remaining the responsibility of TypeScript contract fixtures and behavior tests.

### F-ARCH-006 — Utility-root CJS and ESM loading strategies differ

**Status:** Open performance/packaging question  
**Severity:** Low pending measurement.

**Evidence:** src/util/index.cjs uses getters and loads each mapped module on first property access. Generated src/util/index.mjs statically imports a broad set of modules and assembles the namespace during module evaluation.

**Impact:** Root import evaluation and startup costs may differ by module system. This is not a correctness defect; actual impact has not been measured.

**Recommendation:** Benchmark cold import and module evaluation for CJS and ESM, then decide whether the difference is intentional. Prefer explicit subpath imports for consumers that need narrow loading until measurements justify a packaging change.

## 12. Package export-target resolution pass

A recursive Git tree snapshot of the reviewed branch contained 1,904 tracked files (tree not truncated). A direct expansion of package.json exports produced 677 condition-specific target references across 194 export keys and 619 unique literal target strings. The 11 wildcard patterns matched 302 tracked files in aggregate; no wildcard pattern was unmatched.

Two literal target paths were absent from the tracked tree:

- src/util/io/gltf/index.cjs
- src/util/io/gltf/index.mjs

These are **intentional generated build outputs**, not currently demonstrated broken exports. Evidence:
- scripts/build-gltf.mjs builds both paths from src/util/io/gltf/upstream/index.js using esbuild.
- package scripts run build:gltf before test:api, test:node, test:esm and the full test suite.
- src/util/io/gltf/index.browser.mjs and src/util/io/gltf/index.d.ts are tracked.
- src/util/io/gltf.cjs and src/util/io/gltf.mjs are tracked wrappers that consume the generated entry points.

The existing public API audit's target resolver checks filesystem existence at execution time. Therefore the correct validation sequence is to run npm run build:gltf before npm run audit:api; a raw tracked-tree-only scan will flag the two generated outputs as absent. The generated-output check is separately owned by npm run test:generated / npm run build:gltf -- --check. The current evidence does not establish a package export defect.

## 13. Verified dependency edges — focused data and entry-point sample

The following edges were re-read directly from current source files; this is a focused sample, not the complete graph:

- storage.cjs → dtype.cjs
- nd-array.cjs → storage.cjs, dtype.cjs
- column.cjs → storage.cjs, nd-array.cjs, dtype.cjs
- table.cjs → column.cjs, storage.cjs, dtype.cjs
- series.cjs → table.cjs, dtype.cjs
- ml/tensor.cjs → nd-array.cjs, storage.cjs, dtype.cjs
- ml/compute.cjs has no direct storage/backend imports in the previously inspected source; handlers are injected through registration.
- runtime/feature-loader.cjs → node:path and runtime/feature-registry.cjs; its require(filename) is computed and cannot be resolved from a literal-only import scan.
- util/index.cjs → generated export-map.cjs; constituent modules are loaded lazily by computed require('./' + moduleId + '.cjs').
- util/index.mjs statically imports a broad set of modules and re-exports a generated namespace.
- util/index-browser.mjs uses a distinct, narrower ESM import list and browser-specific random/protobufjs entry points.
- util/io/index.cjs and util/io/index.mjs aggregate portable, zip, bzip2 and glTF modules.
- web/index.cjs exposes an async load() that dynamically imports web/index.mjs; web/index.mjs re-exports browser-apis.js.

### Architectural implications

1. A complete graph must model generated bridges and computed require sites, not just literal static imports.
2. CJS and ESM utility-root loading differ materially: CJS lazy-loads by property access, while ESM statically imports modules at evaluation time.
3. The browser utility root has an explicit, narrower dependency surface. A future graph should verify that every transitive import reachable from it remains browser-safe, including generated bundles and optional modules.
4. The feature loader is a runtime boundary: computed file loading and registry metadata need to be modeled as logical edges in addition to source-level imports.


### F-ARCH-008 — Read-only state was dropped by ValueColumn.slice()

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (read-only contract inconsistency).

**Evidence:** ValueColumn.slice() materializes a new ValueColumn but previously omitted the source readonly flag. Arrow buffer import can construct read-only ValueColumn instances for string, boolean, date and bigint columns. Table.slice() delegates to each column's slice(), so a sliced table could expose a writable value column even though the source table and column were read-only. Numeric Column.slice() already propagated readonly.

**Change:** ValueColumn.slice() now passes readonly: this.readonly to the new ValueColumn. The generated ESM mirror was updated to match the CJS source. Added an ESM and CJS regression test that imports string and boolean columns from Arrow buffers with readonly: true, slices the table, and asserts both columns and the table remain read-only and reject set().

**Verification:** Source, generated ESM line and test were fetched back after commits. The test has not been executed in this environment; report as NOT RUN until npm run test:util is executed. The generated-file consistency command has likewise not been run.


### F-ARCH-009 — Browser-reachable Web entry statically exports a guarded Node worker adapter

**Status:** Open bundler/platform-boundary question  
**Severity:** Low pending browser-bundler evidence.

**Evidence:** src/web/index.mjs re-exports browser-apis.js, which re-exports worker-node.js. That module exposes createNodeWorker() and contains a literal dynamic import of node:worker_threads, guarded by an isNode() runtime check. It does not statically import the Node built-in, and the browser path throws before reaching the dynamic import.

**Impact:** Native browser ESM can leave the dynamic import dormant, but some browser bundlers may still attempt to resolve node:worker_threads while analyzing the browser-reachable graph. This is not a demonstrated browser runtime defect.

**Recommendation:** Test the public crossjs/web entry with the supported browser bundlers and browser matrix. If a bundler cannot handle the guarded dynamic import, move the Node worker adapter behind a Node-conditioned subpath or use an explicit platform-specific entry. Do not remove the Node worker functionality or change exports without compatibility evidence.


### F-ARCH-010 — NDArray.reshape() dropped array-level readonly state

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (read-only view contract).

**Evidence:** NDArray can be read-only because the instance was constructed with \`{ readonly: true }\`, even when its underlying NumericStorage remains writable. transpose(), slice() and view() explicitly propagate the instance flag. reshape() previously created a new view using only the storage object, shape and offset; when the storage itself was writable, the reshaped view therefore became writable.

**Change:** reshape() now passes \`readonly: this.readonly\`. Updated the CJS implementation and generated ESM mirror. Added a regression test that exercises both module systems, confirms the reshaped values, checks the readonly flag and asserts set() throws.

**Verification:** Both implementations and the test were fetched back from the branch. Runtime execution and generated-artifact consistency checks have not been run; status remains NOT RUN.


### F-ARCH-011 — NumericStorage transfer round-trip discarded readonly metadata

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (memory-contract consistency).

**Evidence:** NumericStorage.toTransferable() previously emitted dtype, buffer, byteOffset and length, but not readonly. NumericStorage.fromTransferable() therefore always reconstructed writable storage. Tensor's higher-level descriptor separately carried readonly, so Tensor round-trips retained it; direct NumericStorage round-trips did not.

**Change:** The version-1 NumericStorage descriptor now includes an optional boolean readonly field. The importer restores it when true and treats older descriptors without the field as writable, preserving backward compatibility. Updated CJS and generated ESM implementations. Added ESM/CJS regression coverage that round-trips read-only storage, wraps it in NDArray and confirms high-level set() remains rejected.

**Verification:** Both implementations and test were fetched back from the branch. Runtime tests and generated-artifact checks have not run; status remains NOT RUN.


### F-ARCH-012 — Table joins matched missing (`undefined`) keys

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (data semantics).

**Evidence:** The table join implementation excluded explicit `null` keys from matching but allowed `undefined` keys into the right-side hash buckets and left-side lookup. Since `undefined` is CrossJS's distinct missing state, two missing keys could match each other in an inner join, contrary to the established missing-value semantics and unlike the deliberate null-key handling.

**Change:** Both left and right join-key guards now treat null and undefined as non-matchable. Full/right outer joins still preserve unmatched source rows and their missing key values. Updated CJS and generated ESM implementations. Added regression coverage for inner and full joins in the existing ESM/CommonJS test matrix.

**Verification:** Source and test files fetched back from the branch. Runtime tests and generated-artifact checks have not run; status remains NOT RUN.


### F-ARCH-013 — Table join key tokenization threw on BigInt

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (supported dtype interoperability).

**Evidence:** Table.join() hashes composite join keys by JSON-stringifying valueToken() output. BigInt join-key values reached JSON.stringify as BigInt primitives, which throws because JSON has no native BigInt representation. BigInt is an explicitly supported CrossJS primitive column dtype, so valid joins failed before matching.

**Change:** valueToken() now encodes BigInt keys as a distinct type-tagged decimal string. This avoids JSON serialization errors and prevents collisions with numeric or string keys. Updated CJS and generated ESM implementations. Added ESM/CommonJS regression coverage using a BigInt value above Number.MAX_SAFE_INTEGER.

**Verification:** Source, ESM mirror and test were fetched back from GitHub. Runtime tests and generated-artifact checks remain NOT RUN.


### F-ARCH-014 — Table aggregation mishandled missing values and BigInt

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (data semantics and numeric correctness).

**Evidence:** Table.aggregate() excluded null but retained undefined, despite undefined being the distinct missing state. This caused count to include missing entries and arithmetic aggregates to consume undefined. Sum also seeded every dtype with Number zero, which throws for BigInt columns. Min/max used Math.min/Math.max, which cannot accept BigInt and spread large arrays into function calls.

**Change:** Aggregations now exclude both null and undefined. Sum uses a BigInt zero for BigInt columns; min/max use iterative comparisons that support BigInt and preserve NaN propagation. Mean explicitly rejects BigInt rather than silently coercing and losing precision. Empty sum remains the additive identity (0 or 0n); empty count is zero; empty mean/min/max return null. Updated CJS and ESM and added regression tests for missing/null, empty groups, BigInt precision and NaN extrema.

**Verification:** Source, ESM mirror and tests fetched back from GitHub. Runtime tests and generated-artifact checks remain NOT RUN.


### F-ARCH-015 — Table sorting comparator was inconsistent for missing and NaN values

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (deterministic ordering).

**Evidence:** sortBy() handled null explicitly but not undefined. Comparing an undefined key with an ordinary value returned a positive result in either argument order, violating comparator antisymmetry and making sort order engine/arrangement dependent. NaN had the same problem because both `NaN < value` and `value < NaN` are false, while the comparator returned positive in either direction.

**Change:** Sorting now treats null and undefined as one stable nullish bucket, honoring the existing `nulls: first|last` option. NaN values are consistently ordered after ordinary non-null values and remain stable relative to other NaNs. Existing stable source-position tie-breaking remains in place. Updated CJS and ESM and added regression tests for default and nulls-first ordering.

**Verification:** Source, ESM mirror and tests fetched back from GitHub. Runtime tests and generated-artifact checks remain NOT RUN.


### F-ARCH-017 — Arrow BigInt export range validation

**Status:** Fixed in source; runtime verification pending.

Arrow primitive-buffer export represents BigInt columns using either signed int64 or unsigned uint64. The previous exporter selected signedness from whether any value was negative, then assigned every value into a fixed-width BigInt typed array. JavaScript typed-array assignment wraps values outside the target domain, so mixed negative and oversized positive values, values below int64 minimum, or values above uint64 maximum could be silently corrupted.

The exporter now checks every non-null BigInt value against the selected complete 64-bit domain before materialization and throws a RangeError for values that cannot be represented losslessly. Regression coverage exercises signed and unsigned boundaries and out-of-range cases in both ESM and CJS. Tests have been added but not run in this environment.

## F-ARCH-016 — Table JSON did not preserve BigInt value columns

**Status:** Fixed in source; runtime verification pending  
**Severity:** Medium (serialization correctness).

**Evidence:** `ValueColumn.toJSON()` encoded Date, missing and non-finite Number values but did not encode BigInt. `JSON.stringify(table.toJSON())` therefore threw for a BigInt value column. `Table.fromJSON()` also lacked a BigInt marker decoder.

**Change:** Added the same explicit decimal-string BigInt marker used by Series and TableIndex to ValueColumn JSON encoding and Table JSON decoding. Added an ESM/CommonJS regression test covering positive and negative values beyond Number's safe-integer range and null preservation.

**Verification:** CJS and ESM source plus regression test fetched back from GitHub. Runtime tests and generated-artifact checks remain NOT RUN.

## 14. Prioritized architecture-audit sequence

1. **P0 — Validate public package target resolution.** Run the existing target audit after build:gltf, inspect its generated report and distinguish tracked source files from generated outputs. Expand all 194 export entries and wildcard patterns, validate each conditional source/type target, and report missing targets by condition. Do not infer success from target counts.
2. **P1 — Complete the data-contract trace.** Follow storage, NDArray, Tensor, Column, ValueColumn, TableIndex, Series and Table through constructors, views, mutation, copy, serialization and interchange. Add focused tests for readonly/raw-memory boundaries, ownership and missing/null/NaN distinctions.
3. **P1 — Extract the complete dependency graph.** Parse static CJS/ESM imports, dynamic imports, computed require/import sites, generated bridges, optional and platform-conditioned edges; detect cycles and cross-platform leakage. Treat the graph as generated evidence and review parser blind spots.
4. **P2 — Extend declaration-target parity.** Resolve declaration and runtime targets for all concrete exports and conditions; keep named-export parity separate from signature and semantic testing.
5. **P2 — Measure module-system and backend behavior.** Benchmark CJS/ESM cold import and module evaluation; inspect compute selection, backend failure semantics, transfer/materialization and lifetime contracts.
6. **P3 — Build the remediation backlog.** Convert confirmed defects into small, testable changes; retain open questions as questions rather than prematurely changing public contracts.

No runtime tests, benchmarks or full dependency-graph extraction were performed during this remote source inspection.

### F-ARCH-018 — Arrow integer descriptors accepted ambiguous or incompatible schema metadata

**Status:** Fixed in source; runtime verification pending.

Arrow integer import previously treated any `signed` value other than boolean `true` as unsigned, including missing or malformed values. It also accepted `crossjs.dtype=uint8clamped` metadata without verifying that the physical Arrow type was unsigned 8-bit. An inconsistent descriptor could therefore reinterpret wider or signed integer bytes as clamped 8-bit values. The importer and empty-chunk dtype resolver now require boolean signedness and enforce the exact unsigned 8-bit metadata pairing. ESM/CommonJS regression tests cover missing signedness and incompatible signed/wider metadata; the existing valid metadata round-trip remains covered.

**Verification:** Source, ESM mirror, tests and docs are committed and read-back verification is pending. Runtime tests and generated-artifact checks remain NOT RUN until the CI run for the final commit is inspected.


### F-ARCH-019 — Arrow timestamp boundary and semantic limits need explicit regression coverage

**Status:** Regression coverage added; runtime verification pending. No runtime defect was established in the inspected implementation. CrossJS currently maps Arrow timestamps only when they are timezone-naive and millisecond-resolution, because its public `date` column representation is JavaScript `Date`. The decoder also rejects timestamp integers outside the JavaScript Date range. Added ESM/CommonJS tests for the minimum and maximum valid Date millisecond values, null preservation, rejection of microsecond timestamps, rejection of timezone-aware timestamps, and rejection of an out-of-range timestamp payload. Higher-precision timestamp semantics remain a separate future type-design decision; they should not be silently rounded into Date.

**Verification:** Regression tests and docs are committed; runtime tests and generated-artifact checks are NOT RUN pending exact-commit CI.


### F-ARCH-020 — NumericStorage readonly transfer declarations lagged runtime behavior

**Status:** Type declarations and positive TypeScript contract fixture corrected; exact-commit CI verification pending.

The runtime supports the read-only flag in NumericStorage construction, allocation and factory creation. Its version-1 transferable descriptor also carries an optional `readonly` boolean, and import restores that flag. The public declarations had not exposed readonly in the allocate/from option types or in the transfer descriptor input/output types. This prevented TypeScript consumers from expressing supported read-only allocation and transfer behavior even though the JavaScript runtime implemented it.

Updated `types/util.d.ts` to include the supported readonly options and optional descriptor field. Extended `conformance/typescript-contracts/util.mts` with positive compile-time coverage for read-only allocation, factory creation and transfer import/export. This is a declaration-parity correction; no runtime implementation change was needed.

**Verification:** Both files were fetched back from the shared branch after the updates. TypeScript compilation and the full CI matrix for the resulting head are pending; no test pass is claimed.


### F-ARCH-021 — Heterogeneous Table runtime columns were declared as numeric-only

**Status:** Public declaration and positive TypeScript fixture corrected; exact-head type and CI verification pending.

The runtime `Table` accepts primitive-value columns in addition to numeric `Column` instances. `makeColumn()` and `asColumn()` create an internal `ValueColumn` for string, boolean, BigInt, Date and mixed values; `Table.column()` returns that value-column object for such fields. `Table.fromRows()`, `row()`, `toRows()` and `withColumn()` also accept and return heterogeneous values. The previous public declarations restricted these operations to numeric values and declared `Table.column()` to return only numeric `Column`, so valid runtime behavior was not expressible safely in TypeScript.

Added the structural `TableColumn<T>` contract for the common read/write/slice/value surface shared by numeric and primitive-value columns, and `TableDType` for numeric and logical column dtypes. Updated Table construction, row access, filtering, column access and column addition declarations to reflect heterogeneous values. The internal `ValueColumn` remains an implementation detail; no runtime class or new public runtime export was introduced. Added positive TypeScript fixture coverage for string, boolean, BigInt and Date columns, explicit logical dtypes, column access, slicing and row values.

**Verification:** Declaration and fixture files were fetched back from the shared branch and inspected. TypeScript compilation and exact-head CI remain pending; no test pass is claimed.


### F-ARCH-022 — Root capabilities declaration omitted runtime fields

**Status:** Declaration and contract coverage corrected; exact-head CI pending.

Both CommonJS and ESM root implementations return a version field from capabilities(), but types/index.d.ts omitted it. The ESM root also returns a web capability report (nullable when the Web report cannot be produced), while the CommonJS root does not currently include that property. A single root declaration therefore needs to describe the common required fields and the module-specific optional field without falsely claiming it is always present.

Added the exported RootCapabilities interface with required version, environment, feature and native capability fields, plus optional nullable web. Tightened the target parameter from any to object. Added a package-root TypeScript fixture with positive field assignments and a negative environment literal, and a runtime regression test that checks the CJS/ESM shape difference. This preserves current JavaScript behavior rather than forcing module formats to converge merely to simplify types.

**Related open question:** Root-level signatures still have module-format differences beyond this correction (including ESM install() mode behavior and CommonJS-only lazy Web helpers). These need a deliberate conditional-declaration or runtime-parity decision; see TS-024 in the roadmap registry.

**Verification:** Declaration, fixture, runner, and runtime test were fetched back from GitHub. Runtime tests and TypeScript compilation have not yet been executed for this commit; exact-head CI is pending.


### F-ARCH-023 — Series arithmetic dtype options were missing from declarations

**Status:** Declaration and regression coverage corrected; exact-head CI pending.

The CommonJS and ESM Series implementations accept an optional second options argument on add(), subtract(), multiply() and divide(). The options object can select the output dtype. The public TypeScript declarations omitted this supported argument, making valid JavaScript calls fail type-checking.

Added the optional { dtype?: SeriesDType } argument to all four arithmetic declarations. Extended the TypeScript fixture with an explicitly typed add() call and the ESM/CommonJS runtime test with a dtype-selection assertion. Runtime behavior was already supported; no implementation change was made.

**Verification:** Both Series implementations, declaration, fixture and regression test were fetched back from GitHub. Runtime tests and TypeScript compilation remain NOT RUN pending exact-head CI.


### F-ARCH-024 — Series arithmetic result types may misrepresent dynamic runtime values

**Status:** Qualified; TS-025 acceptance criteria met. Broader full-CI/Test262 status remains separate.

The runtime audit confirmed that arithmetic follows JavaScript operator semantics rather than a numeric-only contract. Numeric Series with numeric operands preserve numeric results; BigInt Series with BigInt operands preserve BigInt values, and BigInt division truncates toward zero. Mixing non-missing Number and BigInt operands throws native TypeError, while division by a BigInt zero throws RangeError. String addition concatenates (including a numeric or BigInt scalar); subtraction, multiplication and division coerce string values numerically and infer float64 output. Heterogeneous addition can produce mixed values/dtype, while heterogeneous numeric operators can produce float64 values including NaN. A scalar string is rejected by the runtime. Missing/null propagation remains distinct and is preserved by the arithmetic path.

The declarations now retain precise Series<number> and Series<bigint> overloads for common same-kind arithmetic and use Series<unknown> for dynamic Series-to-Series or non-numeric-Series cases rather than falsely promising Series<number>. Conditional operand helpers reject statically obvious Number/BigInt mixing and reject BigInt operands for string subtraction/multiplication/division while retaining string-plus-BigInt addition. Positive and negative fixtures cover numeric, BigInt, string and heterogeneous use.

**Evidence:** Runtime regression matrix in test/util/series.test.mjs ran through the full `npm test` suite on Node 18, 20, 22 and 24; the full-suite step passed on all four versions in CI run 53258217476 at PR #218 head e29eea90f3c25faec8a3c109d5910e6c184d65aa. The same run's documentation/type-traceability job passed, and API accuracy run 53258219108 passed. The separate Test262 step failed on Node 22 in run 53258217476; that is recorded as a broader CI blocker, not a Series arithmetic failure. TS-025's runtime and strict-TypeScript acceptance criteria are met.

### F-ARCH-025 — NDArray.reverse() missing from TypeScript declarations

**Status:** Corrected declaration and positive fixture passed exact-head CI and API accuracy in merged PR #195.

The runtime NDArray class exposes `reverse(axis = 0)`, implemented as a negative-stride slice view. The public `types/util.d.ts` declaration covered `slice()` but omitted `reverse()`, so a supported runtime method was unavailable to TypeScript consumers. Added `reverse(axis?: number): NDArray` and a positive package-contract fixture assigning `array.reverse(1)` to NDArray. Existing runtime regression coverage already verifies reverse views, negative strides, values and shared-storage behavior; no runtime implementation change was made.

**Verification:** Exact-head full CI run 53083191980 and API accuracy run 53083191937 passed on `125797c338a2e5118ef4f4da664c28dde4d42039`.

### F-ARCH-026 — PackedRTree.kNearest() missing from TypeScript declarations

**Status:** Corrected declaration and positive fixture passed exact-head CI and API accuracy in merged PR #195.

The runtime `PackedRTree` class implements `kNearest(x, y, k, maxDistance?)`, and the existing spatial regression suite exercises ordering, zero and oversized k values, max-distance filtering, and invalid arguments in both ESM and CommonJS. The public `types/util-spatial.d.ts` declaration exposed `nearest()` but omitted `kNearest()`. Added the matching generic return signature and a positive TypeScript fixture. No runtime implementation change was made.

**Verification:** The initial TypeScript run correctly caught the misplaced declaration; the corrected PackedRTree signature and fixture passed exact-head full CI run 53083191980 and API accuracy run 53083191937 on `125797c338a2e5118ef4f4da664c28dde4d42039`.

**CI correction:** The first fixture run exposed that the initial declaration edit had not inserted `kNearest()` in the `PackedRTree` class (the existing RTree declaration already contained that method). The class-specific correction passed the later exact-head CI and API accuracy runs listed above.


### F-ARCH-027 — NDArray.toArray() declaration flattened multidimensional results

**Status:** Corrected declaration and positive fixture passed exact-head CI and API accuracy in merged PR #195.

The runtime `NDArray.toArray()` recursively materializes values according to the array rank: rank-zero arrays return a number, while rank-one and higher arrays return nested arrays. The declaration returned only `number | number[]`, which did not model rank-two or higher results. Added the recursive `NDArrayNestedArray` type and changed the return type to that alias. Added a positive TypeScript fixture assigning a rank-two array's result to the recursive type. No runtime change was made.

**Verification:** Runtime implementation and declaration/fixture changes passed exact-head full CI run 53083191980 and API accuracy run 53083191937 on `125797c338a2e5118ef4f4da664c28dde4d42039`.

### F-ARCH-028 — TransformPipeline.steps omitted runtime operations

**Status:** Corrected declaration and positive fixture passed exact-head CI and API accuracy in merged PR #195.

The runtime `createTransformPipeline()` exposes normalized `steps` whose entries contain `name`, `forward()` and `inverse()` methods. The public `TransformPipeline` declaration described each step as `{ name: string }`, hiding callable operations that are part of the returned runtime object. Added `TransformPipelineStep` with the two coordinate-transform methods and updated `TransformPipeline.steps`; added a TypeScript fixture invoking a step's `forward()` method. No runtime change was made.

**Verification:** Runtime implementation and updated declaration/fixture passed exact-head full CI run 53083191980 and API accuracy run 53083191937 on `125797c338a2e5118ef4f4da664c28dde4d42039`.

## 10. Dependency graph audit (GRAPH-001)

A reproducible graph generator is being added at `scripts/ci/generate-dependency-graph.cjs`. It inventories tracked JavaScript modules (`.js`, `.cjs`, `.mjs`) across runtime source, package entry points, tooling, tests, conformance, benchmarks and vendored code. `esbuild` supplies syntax-aware static import/re-export, literal dynamic-import and literal `require()` records; a separate lexical scan flags computed `require()`, `module.require()`, `require.resolve()` and `import()` sites for review rather than inventing targets.

The graph classifies module platform, generated-file markers and known generated outputs, vendor boundaries, Node built-ins, required/optional manifest dependencies, package import-map specifiers and unresolved relative targets. It computes strongly connected components and reports potential platform-boundary crossings. These are observations, not defects: conditional branches, runtime guards, generated outputs and entry-point conditions must be checked before remediation.

The documentation CI job runs the graph audit through `npm run test:traceability` and publishes `reports/dependency-graph.json` plus `reports/dependency-graph.md` as a 14-day artifact. The first corrected exact-head run (CI 53158201820; API accuracy 53158201784) passed, generated the artifact and inventoried 1,244 modules with 3,181 edges. The initial unrefined scan reported 169 unresolved/computed sites, 7 cycles and 142 platform-boundary candidates. These are provisional: the unresolved set mixes computed loaders, glob patterns, root-relative browser URLs, generated outputs and non-JavaScript targets; the platform count includes examples, tests, vendor code and platform-specific adapters. Initial cycle inspection found six components under vendored `@webqit` modules and one in `src/util/protobufjs/upstream`, which is upstream vendored code. A sample of dynamic runtime loaders was source-checked and found guarded by Node/feature checks or exposed through explicit importer injection (portable zlib, Dawn/WebGPU, canvas, Undici, IndexedDB, Wasmtime, headless GL, WebRTC, Web Crypto and worker_threads). No unguarded CrossJS platform leak or CrossJS-owned cycle is established by this first pass. Resolver and boundary classification refinement is the next step; the first artifact is linked in the test ledger.

PR #195 was merged after its exact-head CI and API accuracy passed; PR #196 is now the sole open development PR on the same shared branch.


## 10. Governing core architecture and AI-first research

The repository now has a normative cross-project architecture in [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md), an agent-oriented execution summary in [CHATGPT-CORE-ARCHITECTURE.md](CHATGPT-CORE-ARCHITECTURE.md), a machine-readable registry in [../conformance/core-architecture.json](../conformance/core-architecture.json), and a mandatory evolution procedure in [ARCHITECTURE-EVOLUTION-PROTOCOL.md](ARCHITECTURE-EVOLUTION-PROTOCOL.md).

The logical dependency order is L0 `env` → L1 `compat` → L2 `foundation` → L3 `domain` → L4 `interoperability` → L5 `ecosystems`. Dependencies flow downward only; same-layer edges must be acyclic. A separate layerless `shared` root may be consumed by every layer but must not depend on any layer. `compat` includes native components from any programming language. Hardware/OS/runtime providers and native binaries belong in `env`.

Production JavaScript dependencies are prohibited: JavaScript used in production must be internalized, and `vendor/` is development-only staging. Non-JavaScript dependencies are allowed only as optional providers for impossible-in-JavaScript capabilities or significant accelerators with a complete pure-JavaScript fallback. Prefer supplied binaries, or source when licensing permits; preserve provenance and parity evidence.

CrossJS is also an AI-first development research project. [AI-FIRST-DEVELOPMENT-RESEARCH.md](AI-FIRST-DEVELOPMENT-RESEARCH.md) defines the empirical program for improving ChatGPT-first development through GitHub integration, repository-native contracts/registries, safe multi-agent coordination, deterministic CI, independent review and measurable reductions in routine human involvement without sacrificing quality or safety.

These documents supersede older descriptions of the canonical architecture as only four components (`es`, `node`, `web`, `util`) or as a fixed four-level data/compute model. Those descriptions remain useful as historical or implementation-state inventories, but not as the governing target architecture. The new logical model does not itself authorize a source-tree migration; inventory and plan first.


## 12. Active layered architecture migration and delivery protocol

The shared dev branch was fast-forwarded to main commit `274564dbd6dc171899c7d264cd399b1ac2641abc`. The active migration roadmap is [ARCHITECTURE-MIGRATION-PLAN.md](ARCHITECTURE-MIGRATION-PLAN.md), with machine-readable milestones in [../conformance/architecture-migration-plan.json](../conformance/architecture-migration-plan.json).

The first implementation draft adds `scripts/architecture/audit-layer-boundaries.cjs`, `conformance/module-architecture.json`, regression tests and a report-only CI workflow. Its path rules are provisional; `src/util` remains deliberately unclassified. The audit does not authorize file moves.

All future human–AI development follows [HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md): unambiguous roadmap, executable first draft, ordinary human review after initial evidence, structured dialogue about lessons/trade-offs and iterative production qualification. When pure-JS design choice is uncertain, compare multiple independent implementations using the same conformance/smoke/interoperability tests.


### F-ARCH-030 — Test262 failures include a shared VM dependency-loading defect

**Status:** Open pending exact-head CI after runner repair; tracked by ECMA-TEST262-001. This is separate from the passing full project regression suite and qualified TS-025 Series arithmetic work.

CI run 53259256818 produced version-specific artifacts for Node 18, 20, 22 and 24. All four artifacts were retrieved and their per-case JSON reports parsed. Native totals were: Node 18 127/264 pass, 135 fail, 2 skipped; Node 20 213 pass, 51 fail; Node 22 247 pass, 17 fail; Node 24 258 pass, 6 fail. ESM and CJS each passed 162/264 and failed 100 cases on Node 18 (2 skipped), and each passed 162/264 and failed 102 cases on Node 20, 22 and 24.

The ESM and CJS failed-case maps are exactly identical, including error reasons, on every Node version. Every one of these 100–102 failures reports `ReferenceError: require is not defined`. The failures are limited to `es.array.at`, `es.array.toReversed`, `es.array.toSorted`, `es.array.toSpliced` and `es.array.with`. Root cause is in `conformance/run-test262.cjs`: the VM dependency builder reads `src/util/collections.cjs`, which is a compatibility shim that calls `require('../shared/collections.cjs')`; the injected wrapper does not supply `require` to that shim. This is a shared test-runner loading defect, not evidence of 100–102 independent module implementation defects. The runner now injects the layerless `src/shared/collections.cjs` implementation directly.

Native failures are a separate host-runtime baseline and are intentionally not used as the CrossJS polyfill exit gate. Four `String.prototype.replaceAll` primitive-`Symbol.replace` tests fail on every Node version. Node 18/20 lack native `Promise.withResolvers`, `Object.groupBy` and `Map.groupBy`; Node 18/20/22 lack native `Promise.try`; Node 18 additionally lacks the tested modern array methods. Node 18 skips two resizable-ArrayBuffer cases in each mode because that runtime does not support the required resize operation. Node 24 has two remaining native `Promise.try` failures. These are reported, not silently excluded from the per-case evidence.

Added `conformance/test262/status.cjs` to make the ESM/CJS polyfill gate explicit and `test/test262/runner-status.test.cjs` to verify that an ESM failure, a CJS failure, or an empty/missing polyfill run returns a nonzero process status. The regression test also verifies that native-only host failures do not falsely fail a passing polyfill run. CI runs this regression before fetching and executing the pinned Test262 subset. The four regression tests passed locally (4/4). The exact-head CI rerun is pending; do not claim Test262 conformance until it completes.

**Evidence:** CI run 53259256818; artifacts `node-quality-18` (18449744123), `node-quality-20` (18450696012), `node-quality-22` (18450510821) and `node-quality-24` (18450300915). All ESM/CJS case+reason maps compared exactly equal within each Node report. Local Node 22.16.0 regression execution: 4 tests passed, 0 failed.
