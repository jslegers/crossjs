# Quality roadmap

## Coverage goals

Coverage is a feedback signal, not a conformance claim. CrossJS contains many host-dependent adapters and fallback branches, so report line, function and branch coverage separately and keep platform-specific tests explicit.

1. **Measure the whole supported source surface.** `npm run test:coverage` runs the project test suite under c8 using the tracked `.c8rc.json` include/exclude policy. Review the generated text summary and `coverage/lcov.info`; do not infer coverage from the number of tests.
2. **Exercise behavior, not imports.** Add assertions for normal results, invalid input, boundary values, error propagation, cancellation/cleanup and native-feature-present/native-feature-absent branches where the host permits.
3. **Keep module parity.** For public APIs implemented in both CommonJS and ESM, run equivalent behavioral tests against both entry points.
4. **Prioritize untested code paths.** Use the HTML/Lcov report to select low-hit source files and branches. Add focused regression tests before changing implementation solely to raise a percentage.
5. **Do not game the denominator.** Keep `all: true`, avoid excluding production modules merely because they are difficult to test, and explain any intentional exclusions such as vendored code.

## Reading the quality reports

The CI report artifact contains a human-readable `quality-summary.md` plus the underlying JSON data. Start with the Markdown summary; open the JSON only when you need individual test records or machine-readable values.

| Report | What it answers | What it does not prove |
|---|---|---|
| `api-accuracy.md` | Do package exports, feature records and public JSDoc entries line up? | Runtime behavior or standards parity. |
| `api-test-traceability.md` | Does each mapped public API point to existing test files? | That every behavior or edge case is tested. |
| `quality-summary.md` | Which Node checks ran, and what coverage was measured? | Full conformance across browsers or runtimes. |
| `coverage/node-*/` | Which loaded source lines, functions and branches were exercised? | Correctness of unexecuted behavior. |
| `test262-node*.json` and WPT reports | Which upstream conformance tests ran and how they performed? | Tests or environments that were not executed. |
| `typescript-contracts.json` | Whether scoped package exports resolve to existing declarations and whether explicit TypeScript contracts compile | Runtime behavior, complete Node/Web declaration parity or full upstream API compatibility. |

A missing report is **not run**, not a pass. Compare only reports produced by the same commit and runtime. Check the report's environment metadata before comparing percentages.

## Coverage commands

```sh
# Full test suite with c8 instrumentation and reports
npm run test:coverage

# Focused test suite used by the Node compatibility matrix
npm run test:coverage-unit

# Syntax, API inventory and traceability checks
npm run lint
npm run docs:verify
npm run test:api
npm run test:traceability
```

The current coverage configuration includes `index.mjs`, `src/**` and `modules/**`, while excluding vendored Undici sources and declaration files. The generated report is a measure of executed source ranges; it does not establish semantic correctness or full ECMAScript, Node.js or Web compatibility.

## Current focused coverage areas

- **Package installer:** CommonJS/ESM tar parsing, checksums, malformed fields, path traversal, duplicate entries, SRI, semver ranges and unpacked-size ceilings.
- **VirtualFS and Node fs adapter:** CommonJS/ESM link resolution, snapshot restoration, descriptor permissions/offsets, metadata, watchers, callback/Promise entry points and basic file read/write streams. See the VirtualFS tests under `test/web/` and the fs adapter tests under `test/node/`.
- **Node process and streams:** native-process passthrough, browser fallback scheduling/timing/events, Readable async iteration, pipeline completion, write backpressure and filesystem stream lifecycle are exercised by paired Node tests.
- **Examples:** Offline-safe runtime examples execute through `npm test`; registry-backed package download remains an explicit manual example because it requires network access.

These are focused regression areas, not exhaustive coverage of the complete public surface. Use the generated c8 report to identify the next low-hit source files and branches.

## Conformance and runtime validation

- **Test262 / WPT:** `npm run suites:fetch`, then `npm run test:test262` / `npm run test:wpt` against the pinned suites.
- **Browsers:** Playwright matrix Chromium / Firefox / WebKit (`npm run test:web:browser:*`).
- **Deno / Bun / edge:** `npm run test:runtimes` writes `reports/runtime-matrix.json`.
- **Release gate:** `npm run verify:release` applies the explicit thresholds in `conformance/thresholds.json`.

## Local quality loop

```sh
npm run lint
npm test
npm run test:coverage
npm run test:bundle
npm run test:runtimes
```

## TypeScript contract quality gate

The `test:types` gate is part of API traceability. It inventories concrete `crossjs/es/*`, `crossjs/node/*`, `crossjs/web/polyfills/*` and `crossjs/util/*` exports, checks direct and wildcard declaration targets, and compiles the declarations and explicit positive/negative contract fixtures using pinned TypeScript 5.9.3. Add a contract assertion when an API's public signature or overload behavior changes. Do not treat successful declaration compilation as runtime conformance evidence. Node-specific and broader Web subpaths remain explicit follow-up scope.
