# Foundation contracts

**Status:** Partial migration slice. The contracts below describe the foundation-owned primitives and numeric storage modules now located under `src/foundation`; they do not claim that every foundation candidate has been migrated.

## Layer responsibility

The foundation layer owns domain-neutral data and execution-independent contracts used by higher layers. It may define value types, logical dtypes, memory ownership and storage descriptors. It must not choose a domain operation's meaning, bind a storage object to a device execution target, or implement a host-specific allocation provider.

The layer boundaries are:

- **Foundation:** data/value primitives, dtype semantics, memory/storage ownership and neutral capability contracts.
- **Environment:** host-specific memory allocation, filesystem access, device/runtime handles and other provider mechanisms.
- **Domain:** the meaning and invariants of arrays, tables, tensors, geometry and other domain abstractions.
- **Interoperability:** adapters translating between external formats, runtimes and provider APIs.
- **Compatibility:** public legacy namespaces and platform/language compatibility facades.

A dependency from foundation to a domain layer is not permitted. A foundation contract may be consumed by domain and interoperability layers; an environment provider may satisfy a foundation capability, but the provider must not redefine the contract.

## Migrated primitive ownership

The implementations in `src/foundation/primitives/index.cjs` and its generated ESM sibling own:

- immutable Unit, Option, Result and tagged Variant values;
- ByteSpan borrowed/owned byte views and explicit copies;
- BitSet, Range, Slice and Interval value/iteration primitives;
- checked numeric limits and arithmetic returning Result values;
- iterator helpers with deterministic iterator closing.

The existing `src/util/primitives/index.cjs` and `.mjs` paths remain thin, **foundation-owned legacy namespace facades**. They are not members of the language/platform `compat` layer: they add no Node/Web behavior and only preserve the historical util import path while delegating to foundation. This keeps the dependency direction legal. The public `./util/primitives` package subpath and the existing utility aggregate exports are unchanged. The CJS source remains canonical for the generated ESM pair.

## Logical dtype is not physical storage

`src/foundation/dtype.cjs` owns the logical dtype registry and conversion policy:

- supported numeric logical names and their metadata;
- typed-array-to-dtype recognition;
- deterministic dtype inference and promotion;
- explicit `no`, `safe`, `same-kind` and `unsafe` cast policies.

A logical dtype describes the values and conversion domain. It does not by itself identify a memory allocation, device, execution provider, residency or transfer policy. The concrete typed-array constructor is a physical representation selected by a storage operation; it is not the whole dtype contract.

## Storage location is not execution target

`src/foundation/storage.cjs` owns `NumericStorage`, a typed numerical memory abstraction. It records:

- logical `dtype`;
- `memoryDomain` (`host` or `shared`);
- `ownership` (`owned`, `borrowed` or `shared`);
- `readonly`, contiguity and alignment metadata;
- explicit copy, view, clone and transferable descriptor operations.

The current implementation represents host typed-array memory and SharedArrayBuffer memory. It does **not** allocate GPU memory, select a compute backend, claim remote residency, or define an execution target. A future device provider may map or copy storage to a device, but that mapping belongs in the environment/provider boundary and must not silently mutate the storage contract.

Ownership and lifetime rules:

1. Constructing from a compatible typed array or raw buffer borrows the backing allocation unless an explicit copy is requested.
2. Array/typed-array inputs that require materialization create owned storage.
3. `clone()` and `copy: true` produce independent owned memory.
4. `view()` preserves the source storage ownership and read-only state while sharing its backing allocation.
5. SharedArrayBuffer-backed storage reports `memoryDomain: 'shared'` and `ownership: 'shared'`; its transferable descriptor has no transfer list.
6. Ordinary ArrayBuffer transfer descriptors include the buffer in the transfer list. A zero-copy transfer can detach the source buffer; callers must opt into this behavior with `copy: false`.
7. A read-only storage view remains read-only. Ownership labels are metadata describing aliasing and lifetime expectations; they are not a security boundary or a substitute for synchronization.

## Capability registry contract

The host-neutral feature/capability registry is also foundation-owned:

- `src/foundation/feature-registry.json` is the canonical declarative registry. It records capability identity, domain, implementation status, CJS/ESM entrypoints, observable globals, native-feature probes, installer labels and root-installer membership.
- `src/foundation/feature-registry.cjs` and `.mjs` are generated immutable registry views.
- `scripts/generate-feature-registry.cjs` generates the foundation views, the legacy util JSON mirror/facades, and the dynamic loader table from the one canonical JSON source.
- `src/util/runtime/feature-registry.cjs` and `.mjs` are foundation-owned compatibility facades; `src/util/runtime/feature-registry.json` is a generated mirror, not a second source of truth.
- `src/util/runtime/feature-loader.*` and `feature-loaders.mjs` remain runtime loading mechanisms. They resolve paths, perform dynamic imports and interact with host globals; those operations are not part of the foundation registry contract.

The registry describes which capability is available and how it is named; it does not load modules, execute installers, detect a device or provide the host implementation. Keeping registry metadata in foundation while leaving the loader in the runtime/environment boundary avoids a foundation-to-provider dependency.

## Compatibility and generated ESM

The implementations are owned by:

- `src/foundation/primitives/index.cjs`
- `src/foundation/dtype.cjs`
- `src/foundation/storage.cjs`
- `src/foundation/feature-registry.json` (canonical registry data; generated immutable CJS/ESM views)

Their `.mjs` siblings are generated by `scripts/generate-esm.cjs`. The old `src/util/primitives/index.*`, `src/util/dtype.*` and `src/util/storage.*` paths are foundation-owned legacy namespace facades that delegate to the foundation implementations and preserve the existing public package export targets and CJS/ESM named exports.

This migration intentionally does not add new public package subpaths. Public namespace and export-map promotion remains a later gated migration task.

## Validation

The existing utility suites exercise the behavior and ownership contracts:

- `test/util/primitives.test.mjs`: Option/Result/Variant semantics, ByteSpan ownership/copy behavior, BitSet, Range, Slice, Interval and checked arithmetic.
- `test/util/storage-column.test.mjs`: dtype promotion, storage representation, host/shared memory domain, borrowed/owned/shared ownership, read-only views, explicit copies, and transferable lifetime behavior.
- Both suites assert that legacy CJS facade paths resolve to the exact foundation CJS implementation, while generated ESM facade default and named exports reference the corresponding foundation ESM bindings.
- `node scripts/generate-esm.cjs --check` verifies generated ESM parity for primitives/dtype/storage.
- `node scripts/generate-feature-registry.cjs --check` verifies the canonical JSON, generated immutable registry views, legacy facades/mirror and dynamic loader table.
- `npm run test:util`, `npm run test:api`, the Node 18/20/22/24 matrix and the architecture layer audit validate behavior, public compatibility and dependency direction.

## Remaining foundation candidates

The following inventory entries are classified as foundation or split-layer responsibilities but remain in their current locations pending separate source-level decomposition and dependency review:

- `src/util/ml/compute.cjs`: provider-neutral compute registry contract versus environment backend selection and domain operation meaning.
- `src/util/runtime/feature-loader.cjs`: foundation feature-resolution contract versus environment-specific module loading.
- `src/util/runtime/package-installer.*`: package-install algorithm over VirtualFS versus injected fetch, crypto and decompression providers.
- `src/util/runtime/persistent-fs.*`: snapshot/persistence contract versus IndexedDB or other environment providers.
- `src/util/runtime/virtual-fs.*`: provider-neutral in-memory filesystem semantics and its Node path compatibility dependency.
- `src/web/core.js`: the public Web core aggregator is classified as a foundation consumer, not as the owner of browser host mechanics.

Do not bulk-move these modules by directory. Each remaining candidate requires consumer, public exposure, host-platform, generated-source, dependency-edge and focused-test evidence before its ownership is changed.
