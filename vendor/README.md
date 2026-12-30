# Vendored upstream code

Third-party source code that CrossJS adopts or internalizes belongs here, grouped by upstream project. Preserve the upstream license and notices in each project directory, record the exact upstream version/commit, and keep local patches reproducible.

This directory is being established as the destination for the remaining optional integrations. It is not yet a claim that every optional peer has been copied: several current adapters still dynamically load external packages, and the Dawn/WebGPU and Canvas integrations also rely on native binaries or system libraries that cannot be replaced by copying JavaScript source alone.

## Current inventory

See [manifest.json](manifest.json) for the exact package list, current usage, and remaining internalization work.

Do not add a package to production dependencies as a shortcut. The target architecture is self-contained JavaScript source under vendor/ or CrossJS-owned implementations under src/, with native host requirements documented separately.
