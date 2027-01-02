# Vendor and staging read-only audit — 2027-01-02

## Scope and method

This audit reviewed the existing vendor provenance manifest, private staging package metadata, both lockfiles, the tracked staging tree, the staged js-pytorch source snapshot, and the repository's vendor-staging/provenance tests. It was read-only: no vendor source, package manifest, lockfile, dependency, generated vendor artifact, or `vendor/node_modules` content was changed. No install or `npm ci --prefix vendor` was run.

Evidence was read from the shared development branch at the time of audit. The full Node unit-suite step in CI run 53258217476 passed on Node 18, 20, 22 and 24; the vendor/native-provider provenance job in that run passed.

## Findings

### 1. Production dependency boundary is clean

- Root `package.json` has no runtime `dependencies`; the private staging package is `vendor/package.json` (`private: true`, name `crossjs-vendor`).
- The staging package's `crossjs: file:..` entry is a local link, not a third-party production dependency.
- The upstream js-pytorch dependency `@eduardoleao052/gpu@2.19.0` is not present in `vendor/package.json` or `vendor/package-lock.json`. This is consistent with the explicit policy to use CrossJS's already-internalized GPU.js through its lazy loader instead of installing the upstream GPU package.
- Existing staging tests assert that the root runtime package has no third-party dependencies and that SQL clients/drivers stay outside vendor staging.

### 2. Staging package manifest and canonical lockfile agree

- `vendor/package.json` is private and declares 48 direct dependencies: 47 third-party entries plus the local `crossjs: file:..` link.
- `vendor/package-lock.json` is lockfile version 2. Its root dependency keys and declared specifications match `vendor/package.json` exactly; all declared direct dependencies have lockfile records.
- The vendor manifest contains 25 upstream package records, including eight `vendored-npm-staged` research packages and two `vendored-npm` compatibility packages. Eleven of the 47 direct staging dependencies have corresponding package-name records in `vendor/manifest.json`; 36 direct dependencies are represented only by the staging package/lockfile rather than as separate manifest records. Some are dependency-closure packages. The repository should make clear whether the vendor manifest is intentionally a selected-upstream inventory or is expected to be exhaustive over direct staging dependencies.

### 3. Tracked `vendor/node_modules` is not a complete materialization of the staging lock

- The tracked `vendor/node_modules/.package-lock.json` has 51 `node_modules/*` entries, compared with 80 in the canonical `vendor/package-lock.json`.
- Only five of the 47 direct third-party dependencies declared in `vendor/package.json` appear in the hidden `vendor/node_modules/.package-lock.json`; 42 are absent from that materialized state.
- The tracked `vendor/node_modules` tree contains 11 package roots (excluding `.bin`, the lockfile, and the `@webqit` scope directory). The missing direct dependencies include the staged D3/spatial/matrix research packages and their declared helpers.
- No install was performed to reconcile this state because the requested audit was read-only. The canonical package/lock metadata is internally consistent, but the checked-in `vendor/node_modules` tree must not be treated as a complete reproducible staging installation until a disposable clean-install check confirms it.

### 4. js-pytorch snapshot provenance is now independently verifiable

- Upstream tag `v0.7.2` resolves to immutable commit `7a3212f17eebb9eac6ccaa42a7cb7b88c4538ac0`.
- Git blob IDs for the staged `LICENSE`, `src/tensor.ts`, `src/layers.ts`, `src/optim.ts`, `src/utils.ts`, and `src/types/utils.types.ts` exactly match the files at that upstream tag.
- The staged `README.md` is a deliberately curated CrossJS staging note (1,646 bytes) rather than the upstream README (10,740 bytes); it documents local integration constraints and should remain clearly identified as a local note.
- `vendor/js-pytorch/manifest.json` still says the immutable source revision is not verified. The audit verified the tag-to-commit mapping, but did not edit vendor metadata. A follow-up should record the commit and the curated-README distinction.
- The snapshot remains `source-staged-not-integrated`. Upstream `layers.ts` imports Node `fs`; the upstream GPU import must be adapted only in CrossJS-owned code. No upstream dependency was installed and no source was integrated.

## Test and evidence review

- `test/vendor-staging.test.mjs` checks the root dependency boundary, private staging package, direct dependency/lockfile agreement, and exclusion of SQL clients/drivers.
- `test/vendor/dependency-provenance.test.cjs` checks vendor provenance records, internalized source closures, native-provider metadata and the generated provenance snapshot.
- Both suites are included in `npm run test:vendor`, which is part of `npm test`. The full `npm test` step passed on Node 18/20/22/24 in run 53258217476, and the separate vendor/native-provider provenance job passed in the same run.
- Existing tests do not assert that the tracked hidden `vendor/node_modules/.package-lock.json` materializes every direct staging dependency. That is the principal validation gap identified here.

## Conclusions and boundaries

The production dependency boundary is clean and the canonical staging package/lockfile pair is consistent. The tracked `vendor/node_modules` snapshot is partial relative to that canonical staging lock; clean-install/materialization evidence is still required. js-pytorch source files and license are now verified against upstream tag v0.7.2, but the manifest's immutable revision field remains stale.

This audit authorizes no vendor cleanup, dependency installation, package removal, source integration, lockfile regeneration, or production dependency change. Those actions require a separately scoped follow-up and disposable-environment evidence.


## Follow-up reconciliation — 2027-01-02

The follow-up work item `VENDOR-STAGING-RECONCILE-001` is active on the shared development branch.

- Removed all 323 tracked files under `vendor/node_modules/` and added the path to `.gitignore`. The directory is now explicitly a disposable local cache; `vendor/package-lock.json` remains the only installation authority. No dependency or source package was removed from the canonical staging package.
- Added `stagingDependencyInventory` to `vendor/manifest.json`. It enumerates all 47 direct third-party dependencies with requested range, exact lock-resolved version, resolved npm tarball URL and integrity hash. The 36 dependencies without a separate upstream source record are explicitly identified as direct staging dependencies rather than silently described as dependency closure. License metadata for those records remains a follow-up review item.
- Updated `vendor/js-pytorch/manifest.json` to pin tag `v0.7.2` to commit `7a3212f17eebb9eac6ccaa42a7cb7b88c4538ac0`; staged LICENSE and five TypeScript source files were previously verified by Git blob identity. The README is now explicitly marked as a curated CrossJS integration note, not upstream content.
- Added tests for direct dependency lock provenance, exclusion of the tracked cache, js-pytorch revision/README identity, and a disposable `npm ci --prefix vendor` materialization check. Exact-head CI has not yet executed these new tests.
- No third-party dependency was added to root `package.json`; `@eduardoleao052/gpu` remains absent. No upstream source was integrated.

The clean-install test is the remaining proof for all 47 direct dependencies. License review for the 36 separately unregistered direct dependencies also remains open; this reconciliation does not claim that their license metadata has been audited.


### License metadata follow-up

The direct staging inventory now includes a license identifier and evidence URL for each of the 36 previously unregistered dependencies. Version-specific package metadata identifies the D3 packages as ISC except `d3-ease@3.0.2` (BSD-3-Clause); the legacy utility packages are MIT, ISC or BSD-2-Clause as recorded in the inventory. `ycssmin@1.0.1` is deliberately left `review-required`: npm's package page omits its license field while independent package-license detection reports BSD-2-Clause. No redistribution claim is made for that entry pending direct source-license confirmation.
