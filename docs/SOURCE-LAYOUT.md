# Source layout

CrossJS has one maintained implementation tree: `src/`. Its architecture is intentionally limited to four component directories.

## Canonical components

| Path | Responsibility | Examples |
|---|---|---|
| `src/es/` | ECMAScript standards and proposals that are not Node- or Web-specific | Array methods, iterator helpers, core-js |
| `src/node/` | Node.js standards and Node-specific compatibility | Buffer, streams, events, path, process |
| `src/web/` | Browser and Web-platform standards | Fetch, Streams, URL, DOM, Canvas, Web Crypto |
| `src/util/` | Reusable cross-platform utilities extending standard behavior | Collections, bytes, ML/tensor, I/O and runtime helpers |
| `src/index.cjs` | Root feature registry, installers and capability APIs | `install()`, `detect()`, `capabilities()` |

There are no separate top-level `io` or `runtime` components. Archive codecs and portable I/O are part of `src/util/io/`; virtual filesystem, package installation, sandbox, worker, crypto and compression helpers are part of `src/util/runtime/`. Tensor shape/layout helpers are exported through `crossjs/util/ml` alongside machine-learning math.

## Dependency boundaries

- `es`, `node`, and `web` contain standards and platform-specific compatibility implementations.
- `util` contains reusable cross-platform functionality. It may adapt to host capabilities, but it does not install globals as an import side effect.
- Cross-component dependencies should point inward to reusable utilities or outward only where a platform adapter is explicitly required. Avoid duplicating low-level helpers across components.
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
- `docs/API.md`, `src/web/docs/API.md`, and `FEATURES.md` are generated from source metadata. Update JSDoc or feature metadata, then run `npm run docs` and `npm run docs:web`.
- Package exports and declaration files are maintained in `package.json` and `types/`; validate them with `npm run test:api`.
