# Source layout

CrossJS has one maintained implementation tree: `src/`. The public package
entry points and subpath exports resolve to files in this tree; there is no
second, checked-in `modules/` implementation tree.

## Canonical domains

| Path | Responsibility | Examples |
|---|---|---|
| `src/es/` | ECMAScript compatibility features and the opt-in ECMAScript core-js bundle | `array-at.cjs`, `iterator-helpers.cjs`, `vendor/core-js/` |
| `src/node/` | Node.js API compatibility adapters | `buffer.cjs`, `path.cjs`, `readline.cjs` |
| `src/runtime/` | CrossJS runtime facilities that are not Node or Web platform polyfills | VirtualFS, package installer, sandbox, workers, crypto and compression adapters |
| `src/web/` | Web API shims, native-first adapters, Web installers and their CommonJS facades | Fetch, Streams, DOM helpers, WebGPU, WebAssembly and `cjs/` |
| `src/index.cjs` | Main feature registry, installation and capability APIs | `install()`, `detect()`, `capabilities()` |

The Web tree deliberately keeps two implementation styles together:
standards-oriented fallback modules live under `src/web/polyfills/`, while
native-first platform adapters and shared Web services live alongside them.
They are both Web-domain source, not a second top-level source tree.

## core-js ownership

The vendored core-js builds are scoped to the feature sets they actually
provide:

- `src/es/vendor/core-js/` contains the ECMAScript build, exposed through
  `crossjs/es/core-js`.
- `src/web/vendor/core-js/` contains the Web build, exposed through
  `crossjs/web/core-js`.

These are distinct upstream builds, not duplicate copies. core-js does not
provide CrossJS Node.js adapters or CrossJS runtime facilities, so there are no
artificial `node/core-js` or `runtime/core-js` bundles. Node and runtime
capabilities remain implemented by their respective CrossJS modules.

## Source, generated files and public paths

- Edit maintained implementations under `src/`; do not recreate a parallel
  `modules/` source tree.
- The ESM adapters generated from CommonJS sources are written beside their
  source files. Run `npm run generate` after changing a generator input.
- Run `npm run test:generated` to detect stale generated ESM files. Never edit
  files marked `GENERATED` by hand.
- `docs/API.md`, `docs/web/API.md` and `FEATURES.md` are generated from
  source metadata. Update JSDoc or feature metadata, then run `npm run docs`
  and `npm run docs:web`; do not hand-edit generated output.
- `package.json` defines the supported public package paths. Consumers should
  import `crossjs`, `crossjs/es/*`, `crossjs/node/*`, `crossjs/runtime/*`
  or `crossjs/web/*`, rather than depending on private `src/` paths.

The package paths are the compatibility contract. Internal source-file
locations may evolve, but a source reorganization must preserve the declared
package exports unless an intentional breaking change is documented.

## Examples and tests

The `examples/` tree demonstrates supported public behavior using local
repository entry points so examples can run from a checkout. Comments beside
imports show the corresponding package specifier for installed consumers.
Prefer these package specifiers in application code; do not copy private
relative paths from the examples.

When adding a feature:

1. Place it in the domain that owns its behavior.
2. Register it in the core feature registry or the relevant domain entry point.
3. Add or update CJS/ESM package exports only when the feature is public.
4. Add focused tests and a runnable example where they improve discoverability.
5. Regenerate ESM and API documentation, then verify generated output and the
   full supported runtime/browser matrix.
