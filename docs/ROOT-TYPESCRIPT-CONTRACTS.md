# CommonJS and ESM root TypeScript contracts

CrossJS intentionally ships different root runtime surfaces for CommonJS and ESM. A single declaration file cannot describe those differences precisely. The package root therefore selects a format-specific declaration through conditional types exports.

## Resolution

The package.json root export maps:

- require to index.cjs with types/index.d.cts (export = CrossJS).
- import to index.mjs with types/index.d.mts (ESM named exports and a default object).
- Browser-conditioned require and import use the corresponding CommonJS and ESM declarations as well.

The legacy top-level types field pointing to types/index.d.ts remains as a fallback for older TypeScript resolvers that do not honor conditional package exports. It cannot express format-specific differences. Consumers who need exact CJS/ESM root typing should use TypeScript 4.7 or later with module and moduleResolution set to NodeNext or Node16.

## Observable runtime differences represented by the declarations

| Contract | CommonJS root | ESM root |
|---|---|---|
| Module shape | module.exports object; export = declaration | Named exports plus default object |
| Lazy Web entry | loadWeb, installWeb, ensureWeb | web, installAll, featureReport, ensurePlatform, platformMatrix, resolver/WASI helpers |
| capabilities() | version, environment, features, native | Same fields plus web report |
| install() result | { global, installed } | { global, installed, mode } |
| uninstall() | Accepts options; returns void | No options; returns { removed: string[] } |
| Default object | CJS lazy helper methods; no web property | ESM Web namespace and native-first helpers; no CJS lazy helper methods |

These declarations describe the current runtime; they do not normalize the formats or change runtime behavior. The optional/required web capability distinction is explicit.

## Validation

- conformance/typescript-contracts/root.cts compiles a CommonJS import = require consumer and negative assertions for ESM-only properties/options.
- conformance/typescript-contracts/root.mts compiles an ESM consumer and negative assertions for CJS-only helpers/options.
- scripts/test-root-declarations.cjs runs TypeScript 5.9.3 using NodeNext resolution.
- test/lazy-root.test.cjs verifies the observable CJS/ESM export, default-object, install/uninstall and capability-report differences.
- .github/workflows/typescript-root-contracts.yml runs the declaration and runtime checks on shared-development pushes and relevant pull requests without cancelling an active validation.

Run npm run test:types:root for the focused NodeNext declaration check. The runtime parity test requires the lockfile dependencies and generated URLPattern asset; the workflow installs with npm ci and runs the existing URLPattern build before executing it.


## Exact-head qualification evidence

The dedicated Root TypeScript declarations workflow passed on shared-development commit `a53796d2a3453a65efd1c658815b467ce2bf4165` in run [53269207256](https://github.com/jslegers/crossjs/actions/runs/53269088046):

- TypeScript 5.9.3 NodeNext compilation passed for both root.mts and root.cts, including negative assertions.
- The complete package TypeScript contract suite passed (128 scoped exports; 146 declaration targets).
- The URLPattern build completed after lockfile-pinned npm ci.
- All 5 runtime root tests passed, including CJS/ESM capability, export, default-object, install and uninstall differences.

No runtime implementation was changed; the package export map now directs TypeScript to the declaration matching the selected runtime condition.
