# Vendored upstream code

Third-party source code that CrossJS adopts or internalizes belongs here, grouped by upstream project. Preserve the upstream license and notices in each project directory, record the exact upstream version/commit, and keep local patches reproducible.

This directory contains upstream JavaScript source grouped by package. Keep platform-specific native addons outside this tree in the top-level `binaries/` directory; the WebGPU wrapper resolves those assets locally. Internalized components live under their owning source component (`src/util/`, `src/web/`, etc.) with upstream licenses preserved. Keep remaining unintegrated sources grouped here until their module boundaries, generation, licenses, and tests have been consolidated.

## ConvergentMachines packages

The following upstream projects are installed as npm packages under `vendor/node_modules/`.
Their exact upstream versions, source commits, licenses, and package mappings are recorded
in `manifest.json`; the resolved dependency closure is pinned in `package-lock.json`.

- [delta-api](https://github.com/ConvergentMachines/delta-api) — `@webqit/observer`
- [reflex-js](https://github.com/ConvergentMachines/reflex-js) — `@webqit/use-live`
- [linked-dom](https://github.com/ConvergentMachines/linked-dom) — `@webqit/oohtml`
- [linked-ql](https://github.com/ConvergentMachines/linked-ql) — `@linked-db/linked-ql`

Install or reproduce the vendor dependency tree from this directory with
`npm ci --prefix vendor`. These packages remain usable as dependencies while their code is
reviewed and incrementally internalized into the appropriate `src/` modules. Do not remove a
package until its implementation and required dependency closure have been internalized,
license/provenance metadata has been retained, and tests cover the replacement.

## Current inventory

See [manifest.json](manifest.json) for the exact package list, current usage, and remaining internalization work.

Do not add a package to production dependencies as a shortcut. The target architecture is self-contained JavaScript source under `src/`, with native host requirements documented separately. Remaining packages in this directory are pending internalization.
