# Shared components

**Architecture owner:** layerless `shared` root (not L0–L5).
**Initial migration slice:** generic collections.
**Public compatibility:** existing `crossjs/util/collections` package paths remain unchanged.

## Contract

The shared root contains only generic, host-independent primitives that are safe for every architecture layer to consume.

- Shared modules may depend only on other shared modules and language built-ins.
- Shared modules must not import `env`, `compat`, `foundation`, `domain`, `interoperability` or `ecosystems`.
- Shared modules must not assume Node, browser, worker, filesystem, native binary, GPU or other host capabilities.
- Shared modules must not own domain semantics, provider selection, protocol/format translation or ecosystem-specific behavior.
- Importing a shared module must not install globals or perform host-specific initialization.
- Prefer private implementation helpers. Do not create a public aggregate or package namespace solely to mirror the physical directory.

## Initial migration: generic collections

`src/shared/collections.cjs` is the canonical implementation for `ArrayList`, `HashMap`, `HashSet`, `Stack`, `TreeMap` and `TreeSet`. It has no imports and uses only language-provided collection and value semantics.

The historical `src/util/collections.cjs` and generated `src/util/collections.mjs` paths remain compatibility facades. Existing package exports, declarations and utility aggregation continue to target those paths. The generated `src/shared/collections.mjs` companion is produced from the canonical CommonJS source by `scripts/generate-esm.cjs`.

The old utility path must preserve constructor/function identity with the corresponding shared implementation in each module system. Consumers are not required to change imports as part of this migration.

## Migration acceptance

For each additional shared module:

1. Record a reviewed source inventory entry and prove the implementation has no non-shared runtime dependencies.
2. Keep the old public path as a thin facade and preserve package export conditions and declarations.
3. Regenerate ESM companions; never hand-maintain generated files.
4. Test direct shared imports and old-path compatibility, including export and identity behavior.
5. Run dependency-graph, architecture, API/declaration, documentation and exact-head CI validation.
6. Revert the source move as one focused commit without removing the compatibility facade.

The shared root is not a dumping ground for code that is merely used in multiple places. Any dependency on a host, layer contract, domain abstraction, external protocol or ecosystem disqualifies a module from shared ownership.
