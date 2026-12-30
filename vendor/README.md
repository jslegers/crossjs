# Vendored upstream code

Third-party source code that CrossJS adopts or internalizes belongs here, grouped by upstream project. Preserve the upstream license and notices in each project directory, record the exact upstream version/commit, and keep local patches reproducible.

This directory contains upstream JavaScript source grouped by package. Keep platform-specific native addons outside this tree in the top-level `binaries/` directory; the WebGPU wrapper resolves those assets locally. Internalized components live under their owning source component (`src/util/`, `src/web/`, etc.) with upstream licenses preserved. Keep remaining unintegrated sources grouped here until their module boundaries, generation, licenses, and tests have been consolidated.

## ConvergentMachines snapshots

The following upstream projects are pinned as Git submodules under `vendor/convergent-machines/`. Their exact commits, package versions, licenses, and internalization status are recorded in `manifest.json`. These are source snapshots only; they are not installed as production dependencies. Initialize them with `git submodule update --init --recursive` when inspecting or preparing the later internalization work.

- [delta-api](https://github.com/ConvergentMachines/delta-api)
- [reflex-js](https://github.com/ConvergentMachines/reflex-js)
- [linked-dom](https://github.com/ConvergentMachines/linked-dom)
- [linked-ql](https://github.com/ConvergentMachines/linked-ql)

## Current inventory

See [manifest.json](manifest.json) for the exact package list, current usage, and remaining internalization work.

Do not add a package to production dependencies as a shortcut. The target architecture is self-contained JavaScript source under `src/`, with native host requirements documented separately. Remaining packages in this directory are pending internalization.
