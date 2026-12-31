# CrossJS architecture knowledge base

**Status:** Initial evidence-based baseline  
**Reviewed ref:** `dev/architecture-audit-quality`  
**Reviewed source:** repository files fetched from GitHub; see evidence index below.

This document distinguishes implemented and documented behavior from architectural direction. It is an index and synthesis, not a replacement for the detailed contracts linked below.

## 1. Project identity and operating constraints

CrossJS is a JavaScript compatibility and utility library organized around ECMAScript, Node.js, Web-platform and cross-platform utility capabilities. The package describes itself as experimental release candidate `1.0.0-rc.21`; compatibility APIs may implement tested subsets rather than complete standards.

- Production branch: `main`
- Shared development branch: `dev/architecture-audit-quality`
- Sole open development PR: #195
- Repository workflow: one shared development branch and one open development PR; no parallel feature branches or competing PRs.
- Runtime baseline declared by package metadata: Node.js >=18.

## 2. Canonical source architecture

The maintained implementation tree is `src/`, with four canonical component directories:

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

## 7. Initial documentation consistency finding

The inspected `docs/AUDIT-AND-TESTING-STRATEGY.md` still names PR #193 as the active development PR in its “Single development lane” section. The current repository-wide `AGENTS.md` and the open PR state identify PR #195 as the sole active development PR; the PR #195 description says PR #193 was merged into `main`.

This is a documentation drift item. Update the stale reference when next editing that strategy document, after confirming the active PR/branch state at that time. Do not treat the stale line as evidence of a second active development lane.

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

## 9. Next architecture-audit tasks

1. Reconstruct actual module dependency edges from source imports, distinguishing static imports, dynamic imports, generated bridges and optional runtime loading.
2. Compare package export map, declarations, runtime targets, feature registry, API documentation and tests for drift.
3. Trace the `NumericStorage` → `NDArray` → `Tensor` and `Column`/`Series`/`Table` contracts through implementations and tests.
4. Inspect CJS/ESM parity and browser/Node conditional boundaries.
5. Audit backend and ecosystem adapters for truthful capability declarations, ownership/lifetime semantics and explicit fallback behavior.
6. Turn evidence-backed findings into a prioritized quality backlog with file/test references and bounded remediation proposals.
