# Vendored upstream code

Third-party source code that CrossJS adopts or internalizes belongs here, grouped by upstream project. Preserve upstream licenses and notices, record exact versions/commits, and keep local patches reproducible.

The long-term target is to remove the generic `vendor/node_modules` tree. Functionality should live in the CrossJS component that owns its standards boundary:

- `src/es/`: ECMAScript-standard functionality.
- `src/web/`: Web-platform functionality and browser adapters.
- `src/node/`: Node-specific APIs, native bindings, and filesystem/process integrations.
- `src/util/`: non-standard utilities shared by browser and Node, with host-specific implementations loaded lazily.

Do not put browser polyfills, Node shims, or environment-specific adapters in a shared vendor namespace. Prefer native host APIs, feature-detect them, and load a fallback only when the corresponding feature is accessed. Keep platform-specific native artifacts in the top-level `binaries/` directory.

## Current npm vendor packages

The following ConvergentMachines projects are installed as npm packages under `vendor/node_modules/`. Their upstream versions, source commits, licenses, and package mappings are recorded in `manifest.json`; the resolved dependency closure is pinned in `package-lock.json`.

- [delta-api](https://github.com/ConvergentMachines/delta-api) — `@webqit/observer`
- [reflex-js](https://github.com/ConvergentMachines/reflex-js) — `@webqit/use-live`
- [linked-dom](https://github.com/ConvergentMachines/linked-dom) — `@webqit/oohtml`
- [linked-ql](https://github.com/ConvergentMachines/linked-ql) — `@linked-db/linked-ql`

Reproduce this dependency tree with `npm ci --prefix vendor`. These packages remain temporary compatibility dependencies while their code and dependency closures are reviewed and internalized. Do not remove a package until its implementation, required dependency closure, license/provenance metadata, and tests have been accounted for.

## Refactoring workstream

See [REFACTORING.md](REFACTORING.md) for the audited boundaries and staged migration criteria. In particular:

- Browser polyfills and environment-specific entrypoints must not leak into shared vendor runtime paths.
- PostgreSQL driver, cursor, and WAL dependencies must be grouped behind the PostgreSQL-only integration boundary; they must not be required by FlashQL, Edge, MySQL, or MariaDB consumers.
- Every move must preserve upstream licensing and be covered by import/behavior tests for the affected runtime.

## Current inventory

See [manifest.json](manifest.json) for the exact package list, current usage, and remaining internalization work.

Do not add a package to production dependencies as a shortcut. Remaining packages in this directory are pending internalization or boundary cleanup.


## Staged source snapshots

### js-pytorch (0.7.2)

`js-pytorch/` contains the upstream TypeScript source and MIT license as a reviewable staging snapshot. It is **not installed as an npm package**, and no upstream dependencies have been installed. The upstream package declares `@eduardoleao052/gpu`; CrossJS must not install or vendor that package because GPU.js 2.24.2 is already internalized at `src/util/gpu.cjs` / `src/util/gpu/vendor.js`. When adapting the tensor backend, use the existing lazy `loadGPUJS()` integration and verify the exact GPU.js API calls used by the upstream kernels.

The snapshot is not yet a supported CrossJS API. Internalization requires separating generic tensor/autograd code from Node-only model persistence (`fs` in upstream `layers.ts`), adapting the GPU dependency, and adding independent CPU, GPU-mock, browser and Node tests. Preserve the upstream source and license in this staging directory; put maintained CrossJS adaptations under `src/util/`.


## Research packages staged for utility work

The following exact npm releases are pinned in `vendor/package.json` for investigation. They are isolated from CrossJS's production dependency graph and are not exposed as public APIs.

| Package | Version | Licence | Investigation focus |
|---|---:|---|---|
| [d3-array](https://github.com/d3/d3-array) | 3.2.4 | ISC | Aggregation, grouping, bins, quantiles and ticks |
| [ml-matrix](https://github.com/mljs/matrix) | 6.15.1 | MIT | Matrix algebra, decompositions and solvers |
| [robust-predicates](https://github.com/mourner/robust-predicates) | 3.0.3 | Unlicense | Robust computational-geometry predicates |
| [d3-geo](https://github.com/d3/d3-geo) | 3.1.2 | ISC | GeoJSON spherical geometry and projections |
| [rbush](https://github.com/mourner/rbush) | 4.0.1 | MIT | Dynamic R-tree spatial indexing |
| [flatbush](https://github.com/mourner/flatbush) | 4.10.0 | ISC | Static packed spatial indexing |
| [martinez-polygon-clipping](https://github.com/w8r/martinez) | 0.9.1 | MIT | Polygon boolean operations |
| [geographiclib-geodesic](https://github.com/geographiclib/geographiclib-js) | 2.2.0 | MIT | Ellipsoidal geodesic calculations |

These packages are investigation references only. Their transitive dependencies are installed exclusively inside `vendor/node_modules`; none become CrossJS runtime dependencies. The lockfile must be regenerated with `npm install --prefix vendor --ignore-scripts` whenever this set changes. No package is integrated merely by being staged.
