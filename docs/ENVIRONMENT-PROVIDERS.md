# Environment providers

This document describes the host boundary for the Node-specific modules currently extracted under `src/env/node`. These modules adapt native Node capabilities; they do not own CrossJS domain behavior and are not required by the portable JavaScript core.

## Boundary and module shape

The provider layer is deliberately thin:

- `src/env/node/*.cjs` and `src/env/node/*.mjs` expose the corresponding Node built-in without wrapping, copying or normalizing its API.
- `src/node/*.cjs` and `src/node/*.mjs` are the public compatibility facades. Their Node condition delegates to the provider.
- Browser and worker conditions resolve to explicit fallbacks in `src/node/*-browser.cjs` and `src/node/*-browser.mjs`; those files do not import Node built-ins.
- Package export conditions select the Node or browser implementation and its matching declaration file. Consumers should import the documented package subpath rather than reaching into `src/env`.

The five provider contracts in this migration slice are:

| Package subpath | Node provider | Browser / worker contract |
| --- | --- | --- |
| `crossjs/node/async_hooks` | Native `node:async_hooks` | Explicitly unavailable; operations throw `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`. |
| `crossjs/node/os` | Native `node:os` | Constrained metadata sentinels: `platform() === 'browser'`, `arch() === 'unknown'`, empty CPU/network lists and zero memory/time values. These are not host facts. |
| `crossjs/node/path` | Native `node:path`, including POSIX and Win32 namespaces | Portable POSIX-only path operations. The fallback does not provide a `win32` namespace. |
| `crossjs/node/test` | Native `node:test` test-runner API | Explicitly unavailable; test operations throw `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`. |
| `crossjs/node/util/types` | Native `node:util/types` V8 predicates | Explicitly unavailable; predicates throw `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`. |

The Node provider and facade preserve native module identity in both CommonJS and ESM. This keeps Node-specific behavior owned by Node and avoids a second implementation of native semantics.

## Capability and failure rules

1. **No silent emulation of unavailable runtime features.** The browser/worker `async_hooks`, `test` and `util/types` fallbacks fail with a stable error code instead of returning false, empty objects or inert stand-ins.
2. **Portable fallbacks state their limits.** The `os` fallback exposes only neutral sentinel values; the `path` fallback promises POSIX behavior only. Neither claims to expose the user's operating system or a Windows filesystem.
3. **Conditional loading isolates host imports.** Node built-ins are loaded only by the Node provider branch. Browser/worker entrypoints use local implementations or explicit unavailable-operation stubs.
4. **No domain ownership leaks into providers.** These modules expose host capabilities only. Filesystem policy, scheduling, persistence, cryptography policy, rendering and other CrossJS domain decisions remain in their owning layers.
5. **The portable baseline does not require these providers.** Importing the core package does not eagerly load `node:async_hooks`, `node:os`, `node:path`, `node:test` or `node:util/types`.

The browser declaration files retain the corresponding Node API shape for source compatibility; a declaration is not a promise that a browser runtime implements that capability. Runtime support is determined by the conditional export target and the failure/sentinel rules above.

## Exports and declarations

The package export map pairs each Node facade with its Node declaration and each browser/worker fallback with a browser declaration:

- `./node/async_hooks` → `types/node-async_hooks.d.ts` / `types/node-async_hooks-browser.d.ts`
- `./node/os` → `types/node-os.d.ts` / `types/node-os-browser.d.ts`
- `./node/path` → `types/node-path.d.ts` / `types/node-path-browser.d.ts`
- `./node/test` → `types/node-test.d.ts` / `types/node-test-browser.d.ts`
- `./node/util/types` → `types/node-util-types.d.ts` / `types/node-util-types-browser.d.ts`

Do not add an unconditional Node built-in import to a portable facade. A new host capability must have an explicit provider, a conditional export, a browser/worker capability decision, declarations for each condition, and regression coverage before it is treated as part of this layer.

## Validation

The provider contract is exercised by:

- `test/node/environment-providers.test.mjs`: Node provider/facade identity, CommonJS/ESM parity, AsyncLocalStorage behavior, native OS/path/util-types behavior, and explicit browser/worker fallbacks.
- `test/node/os.test.cjs` and `test/node/path.test.cjs`: native host parity and validation behavior.
- `npm run test:node`: Node regression suite on the supported Node matrix (18, 20, 22 and 24).
- `npm run test:node-parity`: CommonJS/ESM parity suite.
- `npm run test:api` and browser API parity jobs: public export and declaration/runtime checks.
- `npm run test:generated`: generated export and documentation integrity.

The focused provider contract suite also checks the ESM default and named exports against the native built-ins, CommonJS provider/facade identity, AsyncLocalStorage context propagation, OS platform/architecture and host-function identity, POSIX and Win32 path namespace parity, V8-backed util/types predicates, explicit unavailable errors for browser async_hooks/test/util-types, browser OS sentinels, and POSIX-only browser path behavior. The same test file is included in the standard Node regression runner, so the supported-version matrix executes it rather than relying only on a Node 22 spot check.

### Observed matrix evidence

In CI run [53287866810](https://github.com/jslegers/crossjs/actions/runs/53287866810), the focused provider contract subtests (native identity, AsyncLocalStorage, OS, path, util/types, and the four browser-fallback checks) passed on Node.js 18, 20, 22 and 24. The no-idle policy regression also passed on all four versions in that run. The enclosing full CI run did **not** pass: the documentation release-status and vendor package-boundary/provenance checks were stale, so the four aggregate Node jobs and dependency-complete ledger gate failed. This records the provider and policy subtest results only; it is not a claim that the full matrix or package-provenance gate passed.

On head `4c0dc665fe3748abec0d33b0f97f55c8a7ce6346`, the Architecture layer audit (run 53289364040), API accuracy including Chromium/Firefox/WebKit parity (run 53289364020), and Documentation architecture integrity including the generated inventory and release-status checks (run 53289364057) all passed. The full CI run on that head (53289369930) was cancelled by later failure-queue bookkeeping before the Node matrix could complete; full-CI status remains unqualified until a new exact-head ledger passes.

The Node-specific provider set contains no optional native binary dependency. Vendor/binary staging and provenance are separate concerns and are validated by the dedicated provider-packaging/provenance checks; they must not be conflated with these built-in adapters.
