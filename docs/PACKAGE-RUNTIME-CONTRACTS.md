# CrossJS package, module and runtime-entry contracts

## Status

**Proposed Level 1 contract specification.** This document describes the package boundary and records source-backed observations from the current branch. It does not claim that every resolution path has been validated in every runtime or bundler.

Level 0 component ownership is defined in [Library Boundary Contracts](LIBRARY-BOUNDARY-CONTRACTS.md). This document specifies how those capabilities are exposed through npm package entry points. Runtime behavior remains authoritative; this specification must not be used to paper over an implementation or declaration mismatch.

## 1. Scope and contract owner

The package boundary owns:
- public package names and subpath exports;
- conditional resolution by runtime, module format and tooling condition;
- entry-point selection and package encapsulation;
- the relationship between JavaScript runtime exports and declaration targets;
- import-time behavior of public entry points;
- published-file completeness and optional dependency availability.

It does **not** own the semantics of each exported API. Those belong to the ECMAScript, Node, Web or utility component that owns the feature.

The package contract is satisfied only when the package metadata, target files, runtime behavior, declarations, published tarball and resolver tests agree.

## 2. Current package metadata: observed facts

The current package manifest declares:

| Field | Current declaration | Contract significance |
|---|---|---|
| `main` | `./index.cjs` | Legacy CommonJS root hint |
| `module` | `./index.mjs` | Bundler-oriented ESM root hint |
| `browser` | `./browser.mjs` | Legacy browser/bundler root hint |
| `types` | `./types/index.d.ts` | Legacy root declaration hint |
| `engines.node` | `>=18` | Declared minimum Node version |
| `sideEffects` | `false` | Package-wide bundler declaration that imports are side-effect-free |
| `exports` | Explicit map with conditional and wildcard entries | Authoritative public subpath/condition map for modern package resolution |
| `peerDependenciesMeta` | GPU.js and IndexedDB peers marked optional | Those integrations are not unconditional install requirements |

The root package does not declare a top-level `type` field. Root entry points use explicit `.cjs` and `.mjs` extensions. The `src/web/` subtree has its own `package.json` with `type: module`, so its `.js` files are ESM.

The package currently declares Node 18 or newer. This is a package metadata promise, not proof that every exported API works on every Node 18 minor release. API-specific support still requires runtime evidence.

## 3. Resolution contract

### 3.1 General rules

1. **The export map is the public boundary.** Consumers may rely on documented package root and exported subpaths, not arbitrary internal file paths.
2. **Exact and pattern exports are distinct.** An exact export names one public subpath. A wildcard export maps a family of subpaths; each resolved target must still exist and be valid for the active condition.
3. **Condition order is significant.** Conditional export objects must be reviewed as ordered resolution logic. Do not reorder keys as cosmetic JSON formatting.
4. **Conditions are resolver-specific.** Node, TypeScript, bundlers and browser tooling may activate different condition sets. A path working in one resolver does not prove universal package compatibility.
5. **No implicit fallback across module formats.** A CJS consumer must resolve a CJS-compatible target and an ESM consumer an ESM-compatible target unless the package explicitly documents and tests another arrangement.
6. **No unsupported deep imports.** Internal files not exposed by the export map are not public API, even if a relative path can be guessed.
7. **Target completeness is required.** Every selected export target and declaration target must exist in the source tree and in the published tarball.

### 3.2 Current root export

The current root export condition map is:

- `browser`: `import` selects `./index.browser.mjs`; `require` selects `./index.cjs`.
- `types`: `./types/index.d.ts`.
- `require`: `./index.cjs`.
- `import`: `./index.mjs`.

The order and nesting are part of the resolution contract. In particular, browser-aware ESM and browser-aware CommonJS do not currently select the same kind of entry: the browser `require` target is the CommonJS root.

### 3.3 Current family and host-specific exports

The current map includes:
- explicit `./es/*`, `./node/*` and `./web/polyfills/*` patterns;
- explicit utility and I/O entry points, including `./util`, `./util/ml`, `./util/storage`, `./util/nd-array`, `./util/column`, `./util/table`, `./util/series` and geospatial/spatial entries;
- runtime entries under `./runtime` and `./util/runtime/*`;
- browser-specific conditions for selected Node shims and the utility root;
- direct compatibility metadata at `./compatibility`.

The utility root is intentionally conditional: Node conditions select Node-oriented ESM/CJS utility aggregators, while the browser condition selects the browser-oriented ESM aggregator. Selected individual utility subpaths may have their own conditions and must not be assumed to share the root's resolution behavior.

### 3.4 Legacy metadata fields

The package also retains `main`, `module`, `browser` and `types` fields for tools that do not fully honor `exports`. These fields are compatibility hints, not substitutes for the export map.

**Observed audit point:** the legacy `browser` field points to `browser.mjs`, which re-exports `index.mjs`; the root `exports.browser.import` condition points to `index.browser.mjs`. The latter currently differs from `index.mjs` in its Node-specific stream, path and OS imports. This means the two browser resolution mechanisms are not textually equivalent. Whether each bundler selects the intended target must be tested rather than assumed.

## 4. Module-format contract

### 4.1 CommonJS and ESM

Where a public subpath advertises both `require` and `import`, both targets must:
- expose the documented capability for that subpath;
- preserve the same logical semantics and error conditions;
- agree on mutation, ownership, lifecycle and resource behavior;
- use module-format-specific wrappers only where necessary;
- have independently tested resolution and execution.

Exact object identity or identical export syntax is not required across module systems. Observable API capability and behavior must nevertheless be deliberately specified. Any public difference must be listed as an explicit exception with a reason and a migration/compatibility decision.

### 4.2 Known root and Web-subpath differences to audit

The current source contains differences that must remain visible in the contract and audit:

- The CommonJS root object exposes `loadWeb`, `installWeb` and `ensureWeb`, and provides several lazy getters for polyfills and host classes.
- The ESM root exposes a named Web surface including `installAll`, `featureReport`, `ensurePlatform`, `platformMatrix` and provider resolvers. Its default export is an object assembled from that ESM surface.
- The root declaration documents `RootCapabilities.web` as optional and ESM-only/absent from the CommonJS root.
- The `./web` ESM entry re-exports the Web API module. Its CommonJS bridge exposes asynchronous `load()`, `installAll()` and `ensurePlatform()` wrappers rather than a synchronous mirror of all ESM named exports.

These are observed differences, not an endorsement that every difference is intentional or desirable. The existing declaration/runtime parity and CJS/ESM root declaration audit must decide which differences are intentional, which require declarations or documentation, and which require compatibility-safe implementation changes. This Level 1 draft does not duplicate or pre-empt that active audit.

## 5. Import-time and installation contract

### 5.1 Ordinary imports

Ordinary imports MUST NOT:
- patch global objects or built-in prototypes;
- install compatibility features automatically;
- acquire long-lived host resources;
- start workers, timers, network activity or GPU contexts;
- require optional peer dependencies merely to import unrelated functionality.

An ordinary import MAY:
- evaluate module initialization needed to construct constants, registries and pure helper functions;
- perform safe capability inspection that does not mutate the host or acquire resources;
- define lazy accessors whose underlying feature is loaded only when accessed, provided this behavior is documented and tested.

### 5.2 Explicit installers and resource APIs

Global mutation, host patching and resource acquisition belong to explicitly invoked APIs such as installers, setup functions or constructors. Their own contracts must define:
- target realm/host and default-target behavior;
- selected features and installation order;
- native-feature detection and fallback selection;
- idempotence and repeated-call behavior;
- partial failure and cleanup;
- whether installation is synchronous or asynchronous;
- permission, secure-context and user-gesture requirements;
- uninstall/rollback guarantees, including explicit non-support.

The package-level `sideEffects: false` declaration is compatible with explicit mutation performed only after a function is called. It is not proof of side-effect-free imports; the import graph must be tested.

## 6. Optional providers and unsupported environments

Optional peer dependencies and host capabilities MUST be resolved at the boundary where they are needed.

- Importing a core module must not fail merely because an unrelated optional peer is absent.
- Accessing or invoking a provider-backed capability may fail with a documented, actionable error if the provider is unavailable or incompatible.
- Provider absence must not be silently represented as a successful empty result.
- Native capability presence is not proof of behavioral conformance.
- A fallback may be selected only if it satisfies the owning feature contract; otherwise report unsupported.
- Node-only capabilities must not leak into browser entry graphs; browser-only capabilities must not be required by Node entry graphs.
- A provider adapter must not silently change the semantic contract of the exported operation.

The package currently marks GPU.js and IndexedDB peer dependencies as optional. Each feature using them must document the exact operation that triggers the dependency and the failure behavior when it is absent.

## 7. Error boundaries

Keep package resolution failures distinct from CrossJS feature-resolution failures.

- **Package resolver failures** (for example, an unexported subpath or a missing target) should remain recognizable as native resolver/module-loading errors. CrossJS should not catch and disguise them as successful feature absence.
- **Feature availability failures** belong to the owning feature/runtime contract. The current feature loader distinguishes not-implemented from out-of-scope feature identifiers.
- **Host capability failures** belong to the relevant Node/Web/provider contract and should identify the unavailable capability or prerequisite.
- **Installer failures** must state whether partial installation occurred and whether cleanup was attempted.

Stable error codes and classes are promised only where explicitly declared by the owning API contract.

## 8. Published-package contract

A source-tree import passing is not sufficient. The published package must contain every file selected by its public export map.

The release/package gate MUST:
1. create the package tarball using the repository's actual packaging configuration;
2. inspect the tarball file list;
3. resolve every exact and wildcard export target against the tarball;
4. resolve declaration targets under supported TypeScript resolution modes;
5. run representative CJS and ESM imports from an external consumer fixture using the tarball, not a workspace-relative source path;
6. run browser bundler resolution against the published package;
7. confirm optional peers are not required for unrelated core imports.

Any change to `package.json`, entry wrappers, generated export maps or the published `files` list must trigger the relevant package-boundary tests.

## 9. Required conformance evidence

| Contract surface | Required evidence |
|---|---|
| Exact package exports | Enumerate keys; verify every target exists |
| Wildcard exports | Positive and negative subpath fixtures, including missing targets |
| Node CJS | External consumer `require()` fixtures on supported Node versions |
| Node ESM | External consumer `import` fixtures on supported Node versions |
| Browser ESM | Browser-condition bundler resolution and real-browser smoke tests |
| Browser CJS | Explicitly test only if claimed/supported by target bundlers; document limitations |
| TypeScript | NodeNext and Bundler resolution fixtures; positive and negative type tests |
| Import side effects | Fresh-process/realm snapshots before and after import of root and representative subpaths |
| Lazy optional providers | Import without peer; invoke provider capability with peer absent/present |
| Package publication | `npm pack` tarball inspection and consumer tests |
| API parity | Runtime export audit across module formats and conditions |
| Compatibility metadata | Ensure feature status and support matrix match tested runtime scope |

The repository currently defines focused scripts including `test:api`, `test:traceability`, `test:esm`, `test:node-parity`, browser tests and generated-artifact checks. These are useful evidence sources but do not automatically prove every requirement in this table. The test plan must identify which exact assertions each command covers.

## 10. Current findings and open decisions

The following are source-backed findings from the current branch, not yet resolved contract violations:

1. **Root module surfaces differ.** CJS and ESM expose different root helper names and shapes. Existing TypeScript declarations already mark at least one capability as ESM-only. The active root declaration audit must classify every difference.
2. **Browser root resolution has two paths.** The export-map browser import target and legacy browser field point to different entry files; bundler-specific resolution needs explicit tests.
3. **Web CJS is an async bridge.** The `./web` CommonJS target is not a synchronous named-export mirror of the ESM target. Document the supported CJS interaction model or decide whether parity is required.
4. **Wildcard exports need exhaustive target validation.** A wildcard key does not guarantee every possible matched file exists or is included in the published package.
5. **Package side-effect metadata needs behavioral evidence.** The `sideEffects: false` declaration should be validated against public import graphs and representative subpaths.
6. **Legacy metadata and conditional exports must remain coherent.** Node, TypeScript and bundlers may select different paths; tests must cover each supported resolution mode.

The active work item TS-024 covers CommonJS/ESM root declaration differences. This package contract deliberately records the boundary and defers detailed symbol-by-symbol reconciliation to that audit.

## 11. Acceptance criteria

This Level 1 contract is ready for implementation planning when:
- every exact and wildcard export family has an owner and runtime target;
- condition order and intended resolver behavior are explicit;
- CJS/ESM and browser/Node differences are classified as intentional, accidental or unresolved;
- import-time side effects are distinguished from explicit installer effects;
- optional dependency and unsupported-host behavior are defined;
- tarball completeness and external-consumer tests are specified;
- declarations describe the actual runtime target selected by each supported condition;
- the bottom-up pass confirms that host/runtime and provider boundaries satisfy these package-level rules.

**Status remains proposed until the export map, entry graphs, declarations, tarball and resolver tests have been audited on the same commit.**
