# Vendored upstream code

Third-party source code that CrossJS adopts or internalizes belongs here, grouped by upstream project. Preserve the upstream license and notices in each project directory, record the exact upstream version/commit, and keep local patches reproducible.

This directory contains upstream JavaScript source grouped by package. Keep platform-specific native addons outside this tree in the top-level `binaries/` directory; the WebGPU wrapper resolves those assets locally. Internalized components live under their owning source component (`src/util/`, `src/web/`, etc.) with upstream licenses preserved. Keep remaining unintegrated sources grouped here until their module boundaries, generation, licenses, and tests have been consolidated.

## Current inventory

See [manifest.json](manifest.json) for the exact package list, current usage, and remaining internalization work.

Do not add a package to production dependencies as a shortcut. The target architecture is self-contained JavaScript source under `src/`, with native host requirements documented separately. Remaining packages in this directory are pending internalization.
