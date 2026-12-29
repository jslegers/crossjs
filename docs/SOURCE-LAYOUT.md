# Source layout

CrossJS has one maintained implementation tree: `src/`. Public package entry points resolve to this tree; there is no parallel checked-in `modules/` implementation tree.

## Canonical components

| Path | Responsibility | Examples |
|---|---|---|
| `src/es/` | ECMAScript compatibility features and the opt-in core-js bundle | `array-at.cjs`, `iterator-helpers.cjs`, `vendor/core-js/` |
| `src/node/` | Node.js API compatibility components and Node-specific implementation details | `buffer.cjs`, `path.cjs`, `util/`, `compat/` |
| `src/util/` | Feature-neutral helpers and standalone low-level utility library | Byte views, collections, sorted maps/sets and array helpers |
| `src/runtime/` | Runtime facilities that are not Node or Web platform polyfills | VirtualFS, package installer, sandbox, workers, crypto and compression |
| `src/web/` | Web API shims, native-first adapters and Web installers | Fetch, Streams, DOM helpers, WebGPU, WebAssembly and `cjs/` |
| `src/index.cjs` | Main feature registry, installation and capability APIs | `install()`, `detect()`, `capabilities()` |

The shared `src/util/` component contains cross-domain helpers and standalone utility APIs. Byte conversion and concatenation are reused by Web Blob/Streams, Node Buffer and runtime compression. Collection utilities include ArrayList, HashMap, HashSet, Stack, TreeMap, TreeSet and array helpers. These APIs are library functionality, not compatibility shims, and do not patch globals.

Node-specific implementation details remain with their owning component: MIME parsing, `parseArgs` and util compatibility helpers live under `src/node/util/`; the small bootstrap adapter for upstream-derived Node implementations lives under `src/node/compat/`. These are not cross-domain utilities.

## Third-party compatibility

The ECMAScript core-js compatibility bundle is retained under `src/es/vendor/core-js/` and exposed through `crossjs/es/core-js`. The legacy `crossjs/web/core-js` entry delegates to the ES bundle; it no longer ships a second Web-specific core-js build.

CrossJS does not bundle an HTTP/WebSocket runtime under `src/web/vendor`. Native Fetch and WebSocket are preferred. Node consumers may install Undici as an optional peer dependency when their runtime lacks a required transport. The compatibility exports named `loadVendoredUndici` are deprecated aliases to this external optional adapter.

## Vendored source

`src/node/vendor/node-canvas/` holds node-canvas's native source (see its README for the changes made). `npm run generate` builds `src/web/geometry.js` from it, with the patches listed in `scripts/build-canvas.cjs`.

`src/util/vendor/tfjs/` holds unmodified TensorFlow.js utility sources. `scripts/build-util-vendor.cjs` builds `src/util/tensor.cjs` and `tensor.mjs` from them.

`src/util/vendor/transformers/` holds unmodified Transformers.js sources, built into `src/util/ml.cjs` and `ml.mjs` by the same script.

## Source, generated files and public paths

- Edit maintained implementations under `src/`; do not recreate a parallel `modules/` source tree.
- ESM adapters generated from CommonJS sources are written beside their source files. Run `npm run generate` after changing a generator input.
- Run `npm run test:generated` to detect stale generated ESM files. Never edit files marked `GENERATED` by hand.
- `docs/API.md`, `src/web/docs/API.md` and `FEATURES.md` are generated from source metadata. Update JSDoc or feature metadata, then run `npm run docs` and `npm run docs:web`; do not hand-edit generated output.
- `package.json` defines supported public package paths. Consumers should import `crossjs`, `crossjs/es/*`, `crossjs/node/*`, `crossjs/runtime/*` or `crossjs/web/*`, rather than depending on private `src/` paths.

The package paths are the compatibility contract. Internal source-file locations may evolve, but a source reorganization must preserve declared package exports unless an intentional breaking change is documented.

## Examples, docs and tests

Each component keeps examples in `src/<component>/examples/`; `runtime` and `web` keep their guides in `src/<component>/docs/`. Documentation covering several components stays in top-level `docs/`. The edge worker lives in `src/web/edge/`. Examples import local files so they can run from a checkout.

When adding a feature:

1. Place it in the component that owns its behavior.
2. Put reusable, feature-neutral helpers in `src/util/` only when multiple components can share the same semantics.
3. Register it in the core feature registry or the relevant component entry point.
4. Add or update package exports only when the feature is public.
5. Add focused tests and a runnable example where they improve discoverability.
6. Regenerate ESM and API documentation, then verify generated output and the full supported runtime/browser matrix.
