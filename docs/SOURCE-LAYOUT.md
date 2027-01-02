# Source layout

CrossJS has one maintained implementation tree: `src/`. The legacy `es`, `node`, `web` and `util` components are being migrated incrementally alongside the `shared`, `compat` and `foundation` target roots.

## Canonical components

| Path | Responsibility | Examples |
|---|---|---|
| `src/es/` | ECMAScript standards and proposals that are not Node- or Web-specific | Array methods, iterator helpers, core-js |
| `src/node/` | Node.js standards and Node-specific compatibility | Native crypto passthrough, Buffer, EventEmitter, filesystem/stream adapters, process facade, path and timers |
| `src/web/` | Browser and Web-platform standards | Fetch, Streams, URL, DOM, Canvas, Web Crypto |
| `src/util/` | Legacy mixed component; modules migrate according to semantic ownership | Remaining NDArray, columns/tables, ML/tensor helpers, math, spatial indexes, I/O, runtime and backend contracts; old dtype/storage/primitives paths are foundation-owned facades |
| `src/compat/` | Language/platform compatibility profiles and version gates | ECMAScript, Node.js and Web compatibility profile metadata |
| `src/foundation/` | Canonical domain-neutral value, dtype and storage contracts | Unit/Option/Result/Variant, ByteSpan, BitSet, logical dtype registry, NumericStorage, declarative capability registry |
| `src/shared/` | Layerless, host-independent implementations available to every layer | Generic collections, bytes and object primitives |
| `src/index.cjs` | Root feature registry, installers and capability APIs | `install()`, `detect()`, `capabilities()` |

There are no separate top-level `io` or `runtime` components. Archive codecs and portable I/O are part of `src/util/io/`; virtual filesystem, package installation, sandbox, worker, crypto and compression helpers are part of `src/util/runtime/`. The `util` component remains a legacy mixed source root for numerical/domain, I/O, runtime and adapter modules; canonical value/dtype/storage contracts now begin under `src/foundation/`. Host-specific bindings remain in `web` and `node`; tensor shape/layout and ML math are currently exported through `crossjs/util/ml`. The architecture's layers do not imply additional top-level source components.

The shared-data strategy is incremental: evolve the existing `NumericStorage`, `NDArray`, `Column` and `Table` primitives; align tensor operations with those foundations; then introduce provider contracts and move selected kernels behind them. Do not create parallel tensor, dtype, storage or dataframe namespaces to mirror external ecosystems. Keep JavaScript as the portable correctness baseline and make WASM, WebGPU, WebGL and Node-native integrations optional. A provider's availability is not evidence that a particular operation is implemented or accelerated.

## Transition to the six-layer architecture

The `es`, `node`, `web` and `util` directories describe the **legacy physical organization**; `shared`, `compat` and `foundation` are target-root directories established incrementally by the migration. The normative target is the six-layer architecture documented in [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md):

- L0 `env`: host, OS, runtime and hardware providers.
- L1 `compat`: language/platform/library compatibility components, including native components implemented in languages other than JavaScript.
- L2 `foundation`: shared types, errors, memory, storage, collections and lifecycle contracts.
- L3 `domain`: CrossJS-owned numerical, tabular, tensor, geometry, CRS and visualization semantics.
- L4 `interoperability`: formats, protocols, provider bridges and cross-ecosystem adapters.
- L5 `ecosystems`: selected public API and workflow compatibility facades.
- `shared`: a layerless root available to every layer and itself independent of all layers.

These are logical ownership and dependency boundaries, not a requirement to create separate npm packages. The current `src/es`, `src/node`, `src/web` and `src/util` paths must not be mechanically equated with the target layers. The presence of `src/compat` or `src/foundation` does not mean every candidate has moved; each module still requires ownership and dependency evidence. `src/shared` is reserved for code that satisfies the stricter layerless-root contract. In particular, `src/util` contains modules that may ultimately belong to several different layers.

**Migration rule:** do not relocate source wholesale yet. First reconcile the top-down contracts with the bottom-up module inventory and dependency graph, classify generated/vendor/platform-specific code, and agree module ownership. Then move small, validated slices while preserving existing public exports, package subpaths, declarations and runtime behavior. The report-only architecture and dependency audits are evidence tools; they are not yet enforcement gates.

## Dependency boundaries

- `es`, `node`, and `web` contain standards and platform-specific compatibility implementations. ECMAScript feature modules are independently installable; the ES2023 immutable Array helpers are standalone and do not depend on the shared utility array module.
- The Node process module returns the native process object unchanged on Node.js and creates a deliberately constrained facade in browser/worker realms. Node filesystem operations are adapters over an explicitly supplied VirtualFS, not access to the host disk.
- The Web DOM layer separates minimal DOM helpers from optional RealDOM integration; loading or installing RealDOM is explicit and does not globally patch the host at import time.
- `util` remains a transitional mixed component; each module must be moved according to its reviewed semantic owner.
- `shared` may be imported by every layer but must not import any layer, host-specific provider, domain contract or ecosystem adapter. Keep it small and dependency-free.
- Cross-component dependencies should point inward to reusable utilities or outward only where a platform adapter is explicitly required. Avoid duplicating low-level helpers across components.
- The reproducible dependency inventory is generated by `npm run audit:dependency-graph`; the documentation CI job publishes JSON and Markdown reports as a 14-day artifact. It distinguishes static imports/re-exports, literal dynamic loads, computed loader sites, generated outputs, runtime/build/test/example/vendor source roles, Node builtins and bundler runtime helpers, package self-references, build-time aliases, external package imports by source role, runtime-only unique package candidates, dev-dependency leak candidates, optional packages, vendor boundaries, manually reviewed loader observations and cycles by ownership. The current report has no statically resolved runtime external-package edges, but records one manually confirmed computed Undici loader into vendor staging; this remains a boundary candidate until resolved. See `scripts/ci/generate-dependency-graph.cjs`; graph observations are audit leads, not automatic defect findings or proof of runtime reachability.
- Importing a module never patches globals. Global modification remains explicit through installer APIs.

## Third-party source

The core-js bundle is retained under `src/es/vendor/core-js/`. The small TensorFlow.js and Transformers.js utility subsets are retained under `src/util/vendor/` and generated into the ML utility surface. The node-canvas native source remains under `src/node/vendor/node-canvas/`.

Upstream licenses and attribution stay beside their corresponding sources.

## Package paths

The canonical public namespaces are `crossjs/es/*`, `crossjs/node/*`, `crossjs/web/*`, and `crossjs/util/*`. The old `crossjs/io` and `crossjs/runtime` entry points remain compatibility aliases; new consumers should use `crossjs/util/io` and `crossjs/util/runtime`.

## Generated files and documentation

- Edit maintained implementations under `src/`; do not recreate a parallel source tree.
- ESM adapters generated from CommonJS sources are written beside their source files. Run `npm run generate` after changing a generator input.
- Run `npm run test:generated` to detect stale generated ESM files. Never edit files marked `GENERATED` by hand.
- `docs/API.md` is the aggregate API reference. Each component owns `src/<component>/docs/API.md`; `src/web/docs/API.md` is generated by the Web API exporter and the other component references are split from the aggregate JSDoc output. Update JSDoc or feature metadata, then run `npm run docs:verify` (which regenerates all documentation and checks every tracked output), followed by `npm run test:api` and `npm run test:traceability`.
- Every component owns both `src/<component>/docs/` and `src/<component>/examples/`; the shared root does not acquire host-specific examples or documentation dependencies. Add component-specific guides and runnable examples there; keep `docs/EXAMPLES.md` as the top-level index.
- Package exports and declaration files are maintained in `package.json` and `types/`; validate them with `npm run test:api`.


The physical `src/shared/` root contains only import-free, host-neutral implementations (currently collections, bytes and object primitives). Public `src/util/*` paths remain compatibility facades; the shared directory is not itself a public package namespace.
