# Vendor refactoring

This document records the first audited migration boundaries for the vendor tree. It is an implementation checklist, not a declaration that the migrations are complete.

## Target architecture

CrossJS owns the environment boundary. Third-party code should be internalized into the component that owns its API:

| Boundary | Allowed responsibility |
| --- | --- |
| `src/es/` | ECMAScript-standard polyfills and compatibility implementations |
| `src/web/` | Web-standard APIs, browser-only adapters, and browser polyfills |
| `src/node/` | Node APIs, native bindings, filesystem/process integration |
| `src/util/` | Non-standard utilities that can run in both environments; host-specific paths must be lazy |

The generic vendor tree is transitional. It must not become a runtime abstraction layer of its own.

## Audited migration candidates

### Browser polyfills and environment-specific modules

The installed `@webqit/realdom` package contains separate browser entrypoints, including `src/targets.browser.js` and `src/targets.browser.polyfill.js`, plus a `src/polyfills.js` module. The dependency is pulled in by `@webqit/oohtml`.

Required work:

1. Trace imports from the CrossJS-used `@webqit/oohtml` entrypoints to the RealDOM browser and polyfill modules.
2. Keep browser-only implementations under `src/web/`; do not copy them into `src/util/` or a generic vendor directory.
3. Remove polyfill modules from the retained vendor dependency closure only after proving that no supported entrypoint imports them.
4. Add browser and Node import-graph tests that assert environment-specific code is not eagerly evaluated by the opposite runtime.

The existence of a polyfill file in an npm package is not, by itself, proof that it is loaded by CrossJS. Import-graph evidence is required before deleting it.

### PostgreSQL dependency boundary

The `@linked-db/linked-ql` package currently declares PostgreSQL dependencies alongside its other database backends:

- `pg`
- `pg-cursor`
- `pg-logical-replication`

The PostgreSQL implementation is isolated in `src/clients/postgres/PGClient.js` and `PGWal.js`, while FlashQL, Edge, MySQL, and MariaDB have separate entrypoints. This makes the PostgreSQL dependency closure a candidate for a dedicated Node-only integration package.

Required work:

1. Inventory the complete transitive dependency closure and all imports from the PostgreSQL implementation.
2. Define one CrossJS-owned PostgreSQL integration boundary that owns the driver, cursor, and logical-replication dependencies.
3. Ensure non-PostgreSQL LinkedQL entrypoints do not resolve or load that dependency closure.
4. Preserve the existing PostgreSQL API through a compatibility entrypoint where feasible.
5. Add tests for PostgreSQL entrypoint resolution and for the absence of PostgreSQL modules from non-PostgreSQL import graphs.

Do not simply remove these dependencies from `@linked-db/linked-ql`: its PostgreSQL exports would become broken. Do not move Node database drivers into `src/util/` or browser-facing code.

## Migration order

1. **Map and test dependency boundaries.** Establish the actual import graph and existing consumers before changing package contents.
2. **Isolate PostgreSQL.** Move its dependency closure behind a single Node-only boundary while preserving existing imports.
3. **Prune environment-specific vendor code.** Remove unreachable polyfills and shims, retaining only code required by supported entrypoints.
4. **Internalize remaining packages.** Move code to `web`, `es`, `node`, or `util` according to the target architecture.
5. **Remove the vendor installation.** Delete the npm dependency tree only when no runtime, build, test, or compatibility path depends on it.

## Acceptance criteria

- No browser polyfill or Node-specific shim is eagerly loaded by the opposite runtime.
- Native APIs remain preferred; fallback implementations are feature-detected and lazy.
- PostgreSQL dependencies are only reachable through the PostgreSQL integration.
- Existing public entrypoints and behavior remain compatible, or any intentional breaking change is documented.
- License and upstream provenance are retained for every internalized component.
- Generated artifacts, import-graph checks, and relevant unit/conformance tests pass.
- `npm ci --prefix vendor` remains reproducible until the vendor tree is removed.
