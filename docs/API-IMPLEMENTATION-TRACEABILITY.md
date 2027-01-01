# API-to-implementation traceability

This document connects the published package surface to implementation modules,
runtime assumptions, and the tests that exercise those modules. It is an
orientation and maintenance contract; it does not replace generated API
references, executable tests, or the feature registry.

## Sources of truth

Use each source for the question it can actually answer:

| Source | Authoritative for | Does not establish |
|---|---|---|
| `package.json` `exports` | Supported package entry-point names and conditional CJS/ESM/browser targets | That a target implements every related standard feature correctly |
| `src/**/index.*`, component manifests and export maps | Symbols re-exported by a component entry point | That every internal module is a supported public subpath |
| Inline `@publicApi` JSDoc and generated `docs/API.md` | Documented API names, signatures, source paths and package export inventory | Runtime availability in every host or behavioral completeness |
| `compatibility.json` and generated `FEATURES.md` | Registry status and detection metadata for ECMAScript/Node/Web compatibility feature IDs | Test coverage or complete specification conformance; external ecosystem adapters use separate inventories |
| `reports/public-api-audit.json` and generated Markdown | Per-package-export targets, runtime conditions, declaration targets, test-map associations and review signals | Assertion-level coverage or semantic completeness |
| `conformance/typescript-contracts/` and `npm run test:types` | Compile-time contracts for all concrete ECMAScript shim, Node, Web polyfill and utility exports, including conditional/wildcard declaration resolution and explicit positive/negative type assertions | Runtime behavior, complete Node/Web declaration parity or full upstream API compatibility |
| `conformance/audit-catalog.json` and `reports/audit-integrity.*` | Audit scope, command wiring, executable test files, separate contract-fixture paths and CI-job references | Correctness of the audit algorithms or sufficiency of their assertions |
| `conformance/luciad-api-inventory.json` | LuciadRIA API compatibility scope, domain inventory and planned status | Existing Luciad implementation or symbol-complete inventory until explicitly populated |
| `conformance/api-test-map.json` | Current API-area-to-test-file associations | That each symbol or branch is asserted by those tests |
| Tests under `test/` | Behaviors actually exercised by those test cases | Untested behavior, other runtime versions, or universal compatibility |
| `docs/LIMITATIONS.md` and component compatibility guides | Known gaps and host constraints | A guarantee that no additional gaps exist |

Generated files must be updated through their documented generators. In
particular, do not hand-edit `docs/API.md`, `FEATURES.md`, or component API
references that are generated from source metadata.

## Status vocabulary

Use these labels consistently in new documentation and capability tables:

- **Implemented** — a concrete implementation exists and has focused tests for
  the stated behavior. The label is scoped to that behavior, not an entire
  standard or ecosystem.
- **Partial** — a working subset exists, with known unsupported behavior or
  host-dependent limits.
- **Experimental** — an implementation or adapter exists, but its API,
  portability, performance, or compatibility contract is not yet stable.
- **Planned** — architectural direction only; no supported implementation is
  claimed.
- **Native passthrough** — delegates to a host implementation. CrossJS provides
  a stable import/adapter boundary, not an independent implementation.
- **Host adapter** — bridges to a runtime, device, or optional provider; actual
  functionality depends on that provider being available.
- **Unsupported** — intentionally absent or explicitly unavailable in the
  relevant entry point/runtime.
- **Review required** — a conservative module/export classification exists, but
  the source, symbol, runtime or test evidence has not yet been reviewed.

A feature may need more than one qualifier. For example, a Node native
passthrough can be implemented for Node while unsupported in a browser worker.
Avoid promoting a broad domain to **Implemented** when only selected methods
are covered.

## Public API audit scope and evidence

Run `npm run audit:api` to generate `reports/public-api-audit.md` and its JSON counterpart. The report resolves package export conditions and wildcard targets, maps implementation and declaration files, links generated JSDoc symbols where source paths match, records runtime requirements and test-file associations, and scans public targets for TODO/FIXME, explicit not-implemented errors and stub markers.

A test-file association does not establish assertion-level coverage; a TODO/stub match is a review signal rather than proof of a defect; and runtime requirements inferred from package conditions are not a complete device/permission matrix. Runtime export-symbol probing now exists as a separate audit, and real-browser export importability is checked by the Playwright API accuracy workflow. These remain separate evidence layers: the Node browser-condition probe is not a real browser test, and export-name equality is not behavioral equivalence. The latest measured export audit reports seven remaining CJS/ESM name differences across the package root, browser/Web roots and a small set of named aliases; it reports zero failed loads. This is a **REVIEW** result, not a full parity pass. See the [audit/testing strategy](AUDIT-AND-TESTING-STRATEGY.md) for the measured baseline and limitations.

## Package surface map

The package currently declares 194 package export keys. The generated
[API reference](./API.md) is the authoritative exhaustive list of export names
and their CJS, ESM, browser, and type targets. The table below groups the
important entry points by implementation boundary.

| Public entry point | Implementation boundary | Runtime / provider assumptions | Test evidence |
|---|---|---|---|
| `crossjs` (`.`) | Root facade and feature registry in `src/index.*`; generated root entry files | Node.js 18+ package baseline; imports are side-effect-free; installation targets a supplied or detected realm | `test/node/exports.test.mjs`, `test/node/core.test.cjs`, `test/lazy-root.test.cjs` |
| `crossjs/es/*` | Selective shims and compatibility modules in `src/es/` | Host JavaScript parser and built-ins vary; installers are opt-in and feature-specific | `test/node/es-shims.test.mjs`, `test/web/ecmascript-conformance.test.mjs`, `test/web/iterator-helpers.test.mjs` |
| `crossjs/node/*` | Node API adapters and native passthrough modules in `src/node/` | Native Node APIs require Node; selected conditional browser targets are deliberately constrained subsets | `test/node/*`, including native-parity, adapter and export tests |
| `crossjs/web` and `crossjs/web/*` | Web adapters re-exported by `src/web/browser-apis.js` | Native browser APIs are preferred; individual APIs may require a browser, secure context, GPU, DOM, or optional Node integration | `test/web/*`, including API completeness, fallback, adapter and host integration tests |
| `crossjs/util` | Generated export map in `src/util/export-map.cjs`; CJS lazy namespace and generated ESM entry points | Portable utility baseline; the browser root entry intentionally has a smaller export set than the Node entry | `test/util/*`, `test/io/*`, `test/util/cjs-entrypoints-coverage.test.mjs` |
| `crossjs/util/ml`, `crossjs/util/tensor` | `src/util/ml/` and `src/util/ml.cjs` | CPU-backed tensor and numerical helpers; optional acceleration is a separate host/provider concern | `test/util/ml.test.mjs`, `test/util/ml-tensor.test.mjs`, `test/util/ml-compute.test.mjs` |
| `crossjs/util/nd-array`, `crossjs/util/table`, `crossjs/util/column` | `src/util/nd-array.*`, `table.*`, `column.*`, and shared storage modules | JavaScript typed-array / host memory; explicit views and copies; no universal device-resident storage | `test/util/nd-array.test.mjs`, `test/util/foundation.test.mjs`, `test/util/storage-column.test.mjs` |
| `crossjs/util/series` | `src/util/series.*`, composing `Column` and `TableIndex` | Nullable indexed one-dimensional values; duplicate-label selection is supported, arithmetic aligns identical duplicate indexes positionally and otherwise uses outer alignment with Cartesian duplicate matches; no pandas API parity | `test/util/series.test.mjs` |
| `crossjs/util/geodesy`, `crossjs/util/{quadtree,rtree,packed-rtree}` | `src/util/geodesy.*` plus the three spatial-index modules | Ellipsoid metadata, built-in geographic/geocentric CRS definitions, WKT1/WKT2 syntax-tree parsing/serialization, geodetic/geocentric conversion, Mercator/Transverse Mercator/equirectangular projections, UTM helpers and reversible pipelines. Spatial indexes remain planar; CRS operation support is deliberately narrow. | `test/util/geodesy.test.mjs`, `test/util/quadtree.test.mjs`, `test/util/rtree.test.mjs`, `test/util/packed-rtree.test.mjs` |
| `crossjs/util/gpu`, `crossjs/util/webgpu` | GPU.js compatibility adapter and WebGPU/Dawn host adapters under `src/util/` | Optional GPU.js, WebGPU browser runtime, or platform-specific Dawn artifacts; provider/device creation is not implicit | `test/util/gpu-adapters.test.mjs`, `test/util/gpu-backend.test.mjs`, `test/web/webgpu-shared.test.mjs`, `test/node/webgpu-binaries.test.cjs` |
| `crossjs/runtime`, `crossjs/util/runtime/*` | Runtime feature loader and VirtualFS / worker / package tools under `src/util/runtime/` | Depends on Node, browser, worker or injected host capabilities per adapter; not every native runtime API is emulated | `test/runtime-feature-loader.test.*`, `test/web/virtual-fs-contract*.test.mjs`, `test/node/fs-interoperability.test.mjs` |
| `crossjs/util/io` and `crossjs/util/io/*` | Byte, CSV, stream, compression, ZIP and glTF modules under `src/util/io/` | Stream and compression support depends on the selected codec and host APIs; glTF build output is generated | `test/io/*`, `test/util/io*.test.mjs` |

The package's conditional exports are meaningful. In particular,
`src/util/index-browser.mjs` is not identical to the Node-oriented
`src/util/index.mjs`: it omits `NDArray`, `NDARRAY_DTYPES`, `Quadtree`,
`RTree`, and `PackedRTree`, as well as other storage and provider-oriented
exports. The `./util` export has an explicit browser condition that selects
`types/util-browser.d.ts` together with `src/util/index-browser.mjs`.
The default and Node conditions select `types/util.d.ts` and their
corresponding Node-oriented entry points. Keep the browser declaration
inventory aligned with the browser runtime entry point; this mapping is a
conditional-export contract and must be checked with the package resolver,
not inferred from the default declaration target.

The individual `./util/nd-array`, `./util/geodesy`,
`./util/quadtree`, `./util/rtree`, and `./util/packed-rtree` package
subpaths have their own runtime and declaration targets, but they currently
do not define browser-specific conditions. Do not assume that a root export
omission means the corresponding package subpath is browser-safe: verify its
implementation and host dependencies separately. Where a capability is
needed in a browser, use its explicit documented subpath only after checking
that subpath's browser/runtime requirements. Do not infer that every Node
root export is available from the browser root.

## Capability-to-test map

The machine-readable
[`conformance/api-test-map.json`](../conformance/api-test-map.json) currently
maps 112 API areas to one or more test files. The generated
[`reports/api-test-traceability.md`](../reports/api-test-traceability.md)
is produced by `npm run test:traceability` when the report is generated.
Treat the map as a set of test associations, not a coverage percentage.

Representative mappings:

| Capability | Implementation | Focused tests | Status / boundary |
|---|---|---|---|
| NDArray views, broadcasting and arithmetic | `src/util/nd-array.*` | `test/util/nd-array.test.mjs` | Implemented numerical array subset |
| Tensor wrapper and transfer descriptors | `src/util/ml/tensor.*` | `test/util/ml-tensor.test.mjs` | Partial, CPU-backed; no autodiff or training engine |
| Compute registry | `src/util/ml/compute.*` | `test/util/ml-compute.test.mjs` | Explicit registered-handler selection; not a universal scheduler |
| GPU capability / backend selection | `src/util/gpu.*`, `src/util/webgpu.*` | `test/util/gpu-backend.test.mjs`, `test/util/gpu-adapters.test.mjs` | Host adapters and selection; not general kernel acceleration |
| Table and column operations | `src/util/table.*`, `src/util/column.*` | `test/util/foundation.test.mjs`, `test/util/storage-column.test.mjs` | Implemented tabular subset; Arrow descriptor is not Arrow IPC |
| Spatial indexing | `src/util/{quadtree,rtree,packed-rtree}.*` | Corresponding `test/util/*tree*.test.mjs` | Implemented planar index operations; not geodesic indexing |
| WebGPU adapter behavior | `src/web/webgpu.js`, `src/util/webgpu.*` | `test/web/webgpu-shared.test.mjs`, `test/web/webgpu-device-unmap.test.mjs` | Host/device integration; not evidence of arbitrary util kernels |
| Node native parity | `src/node/*.cjs` | `test/node/*native-parity*.test.mjs` | Native passthrough where the runtime supports the API |
| Web API surface and fallbacks | `src/web/browser-apis.js` and re-exported modules | `test/web/api-completeness.test.mjs`, `test/web/fallback-paths.test.mjs` | API inventory and tested subsets; not complete WHATWG conformance |

When adding or changing a public API, update the relevant source JSDoc,
package export (if it is a package subpath), feature registry record (if it is
a compatibility feature), and test-map entry. Add focused tests for behavior,
not just an import smoke test. Keep CJS and ESM parity tests where both entry
forms are public.

## Implemented milestone: isolated runtime export-symbol probe

The first runtime export-symbol probe is implemented in
`scripts/audit-runtime-export-parity.cjs`. Run it with
`npm run audit:exports`. It expands wildcard package exports, resolves Node
CJS/ESM and explicit browser-conditioned targets, and loads each eligible
JavaScript target in a separate Node child process with a timeout. It records
sorted runtime export names, normalizes CommonJS function/default exports and
the `__esModule` interop marker, compares CJS and ESM names where both
variants load, and writes deterministic JSON and Markdown reports to
`reports/runtime-export-parity.json` and
`reports/runtime-export-parity.md`.

Probe outcomes distinguish loaded targets, missing targets, module-format
non-applicability, environment-dependent failures and unexpected failures.
The helper behavior is covered by
`test/scripts/audit-runtime-export-parity.test.cjs`, which is included in
`npm run test:traceability`.

**Important evidence boundary:** browser-conditioned targets are resolved
explicitly but execute inside Node. This detects resolution and some import
surface issues; it is not a real browser runtime test. A matching CJS/ESM
export-name set is structural evidence only, not behavioral equivalence or
declaration parity. JSON/data targets are not treated as JavaScript modules.

An initial unnormalized CI run reported 241 name-set differences across
245 comparisons and two failed imports. The first review showed expected
CommonJS interop cases (function exports surfaced as ESM default exports and
the `__esModule` marker) among the apparent differences. The probe now
normalizes those conventions before comparison. Treat the initial counts as
superseded diagnostics; rerun the updated probe and inspect its remaining
mismatches before declaring a parity baseline.

## Implemented milestone: initial declaration/runtime named-export parity

The first declaration parity increment is implemented in
`scripts/audit-declaration-runtime-parity.cjs`. Run it with
`npm run audit:declarations`. It compares the explicit named exports in
`types/util-browser.d.ts` with the generated named exports in
`src/util/index-browser.mjs`, reporting declaration-only and runtime-only
names separately. Type-only specifiers are excluded from the runtime symbol
set; unsupported declaration forms are surfaced for review rather than
silently treated as matching. The audit and focused parser tests are part of
`npm run test:traceability`.

This first increment intentionally covers one important conditional surface,
not every package export. It checks named-export inventories only; it does not
compare signatures, overloads, generic constraints, type relationships,
namespace members or behavior. The generated report is written to
`reports/declaration-runtime-parity.json` and
`reports/declaration-runtime-parity.md`.

## Next milestone: complete declaration and real-browser parity

The real-browser probe is implemented in `browser-tests/api-export-parity.mjs`.
It discovers package export entries with an explicit `browser` condition and
imports each unique browser target in a Playwright Chromium, Firefox or WebKit
context. The current matrix covers 52 export conditions and 52 unique targets;
all 52 targets imported successfully in each of the three engines.

For declarations, the probe recursively follows relative `export *`
re-exports, handles namespace exports, and compares named exports with the
matching browser runtime. The current run compared 11 fully resolved
declaration surfaces with zero mismatches. Thirty additional surfaces are
reported as review items because their declarations re-export external Node.js
built-in modules (for example, `node:net`); those external type graphs are not
yet expanded and are not counted as verified parity.

The probe also exposed and fixed two concrete issues: the unified browser root
depended on a CommonJS-only upstream event shim, so a browser-native ESM shim
was added; and `types/index.d.ts` was missing several named exports present in
the browser root runtime.

Run `npm run test:api:browser -- chromium`,
`npm run test:api:browser -- firefox`, or
`npm run test:api:browser -- webkit`. The API accuracy workflow runs all
three engines independently.

Remaining work:

1. Extend condition-aware declaration target resolution across all concrete
   package exports, including wildcard subpaths and browser-specific types.
2. Resolve or explicitly map external Node.js built-in declaration re-exports
   for browser fallbacks; retain review status where a reliable mapping is not
   available.
3. Compare declaration inventories with matching CJS, ESM and browser runtime
   targets, with explicit exceptions for intentional differences.
4. Extend real-browser execution from importability to focused behavioral
   assertions for browser-conditioned APIs in Chromium, Firefox and WebKit.
5. Continue classifying host failures, unsupported APIs, optional providers
   and genuine module defects in machine-readable output.
## What the automated checks establish

| Command | Checks | Does not prove |
|---|---|---|
| `npm run test:api` | Package export targets exist; compatibility records have implementation paths; public JSDoc inventory is present in generated API docs | Behavioral correctness, complete symbol parity, full standards conformance |
| `npm run test:traceability` | Validates API/test-map associations, runs the public export audit and focused runtime-probe helper tests, then executes the runtime export-symbol probe and the scoped declaration/runtime named-export audit | That tests assert every mapped API, that CJS/ESM names imply behavioral equivalence, that declaration inventories cover every package condition, or that browser-conditioned Node probes prove real-browser behavior |
| `npm run test:api:browser -- <engine>` | Imports every explicit browser-conditioned package target in Chromium, Firefox or WebKit and compares named exports for fully resolved browser declaration graphs | Behavioral equivalence, complete external Node.js declaration resolution, host permission behavior or standards conformance |
| `npm run audit:api` | Every declared package export has resolvable conditional targets; source/type/runtime/test/JSDoc associations and placeholder review signals are reported | Runtime symbol parity, assertion-level coverage or semantic completeness |
| `npm run audit:exports` | Isolated Node probes for CJS/ESM targets, conditional default interop, ESM default-object keys, Promise-returning CJS bridges and non-JavaScript target filtering | Real browser execution, synchronous `require()` compatibility for async bridges, behavioral equivalence or semantic completeness |\n| `npm run audit:declarations` | Named-export inventory parity for the browser-conditioned `crossjs/util` root declaration and ESM runtime entry point | All package subpaths, recursive declaration graphs, signatures, overloads, type relationships or behavior |
| `npm run audit:integrity` | Verifies the audit catalog's unique IDs, npm command wiring, evidence-file references, test declarations and CI-job names | Audit algorithm correctness, assertion adequacy or semantic completeness |
| `npm run docs:verify` | Regenerated documentation matches tracked generated docs and links are valid | That prose accurately describes every runtime edge case |
| `npm run test:util` | Utility test suite | Untested numerical/data combinations or production performance |
| `npm run test:web` | Web test suite | Every browser/version/provider combination |
| `npm run test:node` and `npm run test:node-parity` | Node regression and selected native parity suites | APIs or Node versions not exercised |
| `npm run test:compat` | Compatibility inventory validation | Universal conformance |
| `npm test` | Project's configured full test pipeline | Unexecuted browser projects, hardware or optional providers |

The current `scripts/check-api.cjs` validates export-target existence,
compatibility-record source paths, and generated JSDoc inventory. The current
`scripts/check-traceability.cjs` validates a heuristic relationship between
API IDs and package exports, plus test-file existence. Neither script is a
static call-graph analyzer or a proof that all exported symbols are exercised.
The generated reports must therefore be read together with source and focused
test results.

## External API compatibility targets

LuciadRIA is a first-class compatibility target, but it is not currently implemented. The current repository tree has no Luciad-specific source module, package export, TypeScript facade or Luciad parity tests. Existing geodesy, geometry, spatial-index and glTF utilities are reusable foundations only. See [the LuciadRIA inventory](LUCIAD-API-COMPATIBILITY.md) and its machine-readable source at `conformance/luciad-api-inventory.json`.

The target is the complete public LuciadRIA JavaScript/TypeScript API, tracked independently from `compatibility.json` because that file describes CrossJS's ES/Node/Web feature registry. The symbol-level inventory must be enumerated from a pinned LuciadRIA API reference release before implementation claims are made. LuciadRIA Toolbox and LuciadFusion server APIs remain separately scoped.

## Known implementation boundaries

- The compatibility registry currently contains 53 records: implemented and
  partial entries coexist, and planned ECMAScript records remain roadmap
  items. See [FEATURES.md](../FEATURES.md) for the generated registry.
- A public API may be a native passthrough or host adapter rather than an
  independent implementation. This distinction must be retained in API docs.
- The ML/tensor surface is a CPU-backed numerical subset. Automatic
  differentiation, model training, ONNX execution and broad PyTorch /
  TensorFlow compatibility are not established by the current API.
- GPU capability detection or backend selection does not mean all operations
  have GPU kernels. Provider presence, device creation, transfers, dispatch
  and readback are separate capabilities.
- The `crossjs/util` browser root intentionally has a narrower runtime
  export set than the Node root. Its `browser` package condition selects
  `types/util-browser.d.ts`, an explicit 221-symbol declaration surface
  aligned with `src/util/index-browser.mjs`; the default and Node conditions
  retain `types/util.d.ts`. The declaration parity test compares the
  browser declaration's named exports with the generated browser runtime
  entry point. This is a named-export inventory check, not a full TypeScript
  semantic or signature-compatibility check.
- Table/column, spatial, geodesy, I/O and runtime modules have domain-specific
  limitations. Consult [LIMITATIONS.md](./LIMITATIONS.md) before making
  broader compatibility claims.
- Performance claims require reproducible benchmarks on named runtimes and
  hardware. Passing functional tests is not a performance result.

## Maintenance checklist

For every public API change:

1. Confirm the intended public entry point and conditional export target in
   `package.json`.
2. Confirm the symbol is exported by the correct CJS, ESM and conditional
   browser entry points; do not infer parity from the package root alone.
3. Confirm each conditional runtime target has a matching declaration target
   whose named exports match that runtime surface. Keep browser-specific
   TypeScript resolution configured to include the `browser` condition.
4. Add or update `@publicApi` JSDoc and regenerate API docs.
5. Update `compatibility.json` only when the change represents a registry
   feature; use the narrowest accurate status.
6. Add focused tests and map the API area in
   `conformance/api-test-map.json`.
7. Record host/provider requirements and unsupported cases in the component
   compatibility guide and `docs/LIMITATIONS.md`.
8. Update `conformance/public-api-overrides.json` when the export classification
   or host/runtime requirements change; regenerate the audit with
   `npm run audit:api`.
9. Run `npm run test:api`, `npm run test:traceability`, and the focused
   component tests. Run `npm run docs:verify` when generated documentation
   changes.
10. Update this matrix if module ownership, public entry points, test locations
   or status changes.

For new roadmap capabilities, add a **Planned** row with no implementation
claim until the public API, source module, runtime contract and tests exist.
