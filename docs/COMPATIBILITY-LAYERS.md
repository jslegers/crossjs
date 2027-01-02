# Compatibility layers

This document defines the L1 language/platform compatibility layer. It separates language and platform API contracts from L0 host mechanics, and separates both from ecosystem-specific APIs.

## Layer boundaries

| Layer | Owns | Does not own |
|---|---|---|
| L0 environment providers (`src/env/**`) | Native host modules, runtime facts, filesystem/process/network access, binary/native providers and capability acquisition | ECMAScript editions, Node/Web API compatibility policy, ecosystem-specific APIs |
| L1 compatibility profiles (`src/compat/**`) | Versioned language/platform profiles, support/verification status, version gates and stable compatibility facades | Ambient host detection, native resource acquisition, domain APIs or vendor-specific behavior |
| Language/platform implementations (`src/es/**`, `src/node/**`, `src/web/**`) | Existing ECMAScript shims, Node API facades and Web API implementations/fallbacks | Cross-domain ownership or native host mechanics that belong in L0 |
| Ecosystem/domain adapters | Framework, database, geospatial, serialization, ML and other ecosystem contracts | Re-defining the underlying language or platform baseline |

The L1 profile functions accept explicit version values. They do not inspect `process`, `navigator`, `document` or other ambient globals and do not import Node built-ins. Host facts are supplied by L0 or by the caller.

## Versioned profiles

The executable profile registry is `src/compat/index.cjs` and `src/compat/index.mjs`; the public type contract is described in `types/compat.d.ts`. `compatibility.json` remains the canonical feature-level implementation registry. Profiles describe supported/tested targets; they do not duplicate or upgrade feature-level conformance status.

### ECMAScript language profile

- **Syntax baseline:** ES2022. This is the minimum source-language baseline; CrossJS does not transpile syntax.
- **Polyfillable surface:** only individually registered ECMAScript built-ins/library features in `compatibility.json`. Syntax, parser behavior, engine semantics and host capabilities are not represented as successful polyfills.
- **Verification:** Test262 is pinned at `3bdf15a6e251c469fea90cc613486b84272785a7`; regression verification runs under Node 18, 20, 22 and 24.
- **Interpretation:** an `implemented` feature means a CrossJS implementation exists, not that the whole ECMAScript edition is implemented or that every host has passed the full Test262 suite.

### Node.js platform profile

- **Declared minimum:** Node.js `>=18.0.0`, matching `package.json`.
- **Verified major versions:** Node 18, 20, 22 and 24. The exact CI builds recorded in the test-run ledger are `18.20.8`, `20.20.2`, `22.23.5` and `24.22.3`. A version at or above the minimum but outside this matrix is `supported-unverified`, not silently treated as verified.
- **Known built-in availability gates:** `node:inspector/promises` from 19.0.0, `node:sea` from 20.12.0, and `node:sqlite` from 22.5.0. The profile exposes these gates as explicit data; it does not attempt to load the modules.
- **Behavior:** native Node APIs are preserved where the public contract requires passthrough. Browser/worker alternatives remain explicitly limited and are not described as a complete Node runtime.

`assessNodeVersion(version)` reports `unsupported`, `supported-unverified` or `verified`. `supportsNodeSubpath(subpath, version)` returns a boolean for a known version gate and `null` for an unregistered subpath.

### Web platform profile

- **Verified engines:** Chromium, Firefox, WebKit and Edge.
- **Browser harness:** Playwright 1.63.0, pinned in the lockfile.
- **WPT baseline:** commit `4378c3e713109490b461bad9999854726685d015`, pinned in `conformance/suites.lock.json`.
- **Version policy:** the tested browser revisions are those bundled with the locked Playwright release. No evergreen minimum browser version is claimed until explicit per-engine minimums and evidence are recorded.
- **Behavior:** native API availability, CrossJS fallback behavior and WPT conformance are separate evidence classes. A detected constructor or a passing native-browser test does not establish fallback conformance.

## Legacy export facades

The existing public namespace prefixes remain the compatibility facades during the migration:

| Profile | Public prefix | Source-owned implementation roots |
|---|---|---|
| ECMAScript | `./es/*` | `src/es/**` |
| Node.js | `./node/*` | `src/node/**`, `src/env/node/**` |
| Web | `./web/*` | `src/web/**` |

The compatibility profile registry records these mappings, and its tests verify that legacy export keys remain present and that their concrete runtime targets remain source-backed. This L1 change does not rename or remove package subpaths. Consolidating or changing package exports remains gated by ARCH-MIG-012; existing consumers keep using their current import paths.

## Language compatibility is not ecosystem compatibility

A language profile describes syntax/runtime edition and language built-ins. A platform profile describes host API families and their availability. An ecosystem profile describes an independent library/framework contract such as Arrow, D3, CesiumJS, DuckDB or a database client. Similar method names do not make those contracts interchangeable.

`conformance/compatibility-targets.json` is an ecosystem discovery/priority seed, not a substitute for the executable ECMAScript, Node and Web profiles. Ecosystem APIs must retain their own versions, lifecycle, semantics, test corpus and adapter mapping.

## Extension model for non-JavaScript runtimes

CrossJS remains JavaScript-first. Additional language/native integrations are introduced only when a concrete feature requires them and the runtime/ABI can be qualified.

- **Python, PHP and Clojure:** define language/runtime versions, value and error mapping, ownership/lifetime rules, async/cancellation behavior, packaging and a language-specific conformance corpus. These are language adapters, not claims that JavaScript and the target language have identical semantics.
- **C++ and Rust:** define the native ABI, compiler/toolchain, target triples, binary integrity and provenance, license notices, memory ownership, threading and failure semantics. Prefer a stable C ABI or a deliberately versioned WASM boundary over compiler-specific C++ ABI coupling.
- **All extensions:** require a profile ID, version range, capability declaration, source/provenance record, supported target matrix, fallback/absence behavior and tests before they are considered supported. Native accelerators must not remove the pure-JavaScript baseline where one is required.

No Python, PHP, Clojure, C++ or Rust runtime is claimed as supported by this profile registry today; the extension model is an admission contract, not an implementation promise.

## Validation

- `npm run test:node` runs the profile and facade tests as part of the Node regression suite on Node 18, 20, 22 and 24.
- `node --test test/compat/*.test.mjs` runs the focused profile contracts.
- `npm run test:api` and browser API parity jobs verify the existing public export surface.
- `npm run report:compatibility` reports feature-level compatibility status from `compatibility.json`.
- `npm run report:web:compat` reports Web API compatibility separately from the profile's engine/version declaration.

The profile registry is intentionally small. Add a profile only when its minimum version, tested versions, source-of-truth metadata and observable behavior can be stated without guessing.
