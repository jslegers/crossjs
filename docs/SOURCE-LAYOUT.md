# Source layout

CrossJS has one maintained implementation tree: `src/`. The public package
entry points and subpath exports resolve to files in this tree; there is no
second, checked-in `modules/` implementation tree.

## Canonical domains

| Path | Responsibility | Examples |
|---|---|---|
| `src/es/` | ECMAScript compatibility features and the opt-in ECMAScript core-js bundle | `array-at.cjs`, `iterator-helpers.cjs`, `vendor/core-js/` |
| `src/node/` | Node.js API compatibility adapters and Node-specific implementation details | `buffer.cjs`, `path.cjs`, `readline.cjs`, `util/`, `compat/` |
| `src/util/` | Cross-domain utilities shared by Node, Web and runtime implementations | `bytes.cjs`, `bytes.mjs` |\n| `src/runtime/` | CrossJS runtime facilities that are not Node or Web platform polyfills | VirtualFS, package installer, sandbox, workers, crypto and compression adapters |
| `src/web/` | Web API shims, native-first adapters, Web installers and their CommonJS facades | Fetch, Streams, DOM helpers, WebGPU, WebAssembly and `cjs/` |
| `src/index.cjs` | Main feature registry, installation and capability APIs | `install()`, `detect()`, `capabilities()` |

The Node tree keeps each public API implementation beside the internal algorithms it uses. Shared Node compatibility primitives live under `src/node/internal/`; these are private implementation details, not a second vendor source tree.\n\nThe Web tree deliberately keeps two implementation styles together:
standards-oriented fallback modules live under `src/web/polyfills/`, while
native-first platform adapters and shared Web services live alongside them.
They are both Web-domain source, not a second top-level source tree.

## Third-party compatibility

The ECMAScript core-js compatibility bundle is retained under
`src/es/vendor/core-js/` and exposed through `crossjs/es/core-js`.
The legacy `crossjs/web/core-js` entry delegates to the ES bundle; it no
longer ships a second Web-specific core-js build. Web API behavior belongs to
CrossJS's own `src/web` modules; feature-neutral helpers shared across domains live under `src/util/`.

CrossJS does not bundle an HTTP/WebSocket runtime under `src/web/vendor`.
Native Fetch and WebSocket are preferred. Node consumers may install Undici
as an optional peer dependency when their runtime lacks a required transport.
The compatibility exports named `loadVendoredUndici` are deprecated aliases
to this external optional adapter.


## Source, generated files and public paths

- Edit maintained implementations under `src/`; do not recreate a parallel
  `modules/` source tree.
- The ESM adapters generated from CommonJS sources are written beside their
  source files. Run `npm run generate` after changing a generator input.
- Run `npm run test:generated` to detect stale generated ESM files. Never edit
  files marked `GENERATED` by hand.
- `docs/API.md`, `src/web/docs/API.md` and `FEATURES.md` are generated from
  source metadata. Update JSDoc or feature metadata, then run `npm run docs`
  and `npm run docs:web`; do not hand-edit generated output.
- `package.json` defines the supported public package paths. Consumers should
  import `crossjs`, `crossjs/es/*`, `crossjs/node/*`, `crossjs/runtime/*`
  or `crossjs/web/*`, rather than depending on private `src/` paths.

The package paths are the compatibility contract. Internal source-file
locations may evolve, but a source reorganization must preserve the declared
package exports unless an intentional breaking change is documented.

## Examples, docs and tests

Each component keeps its examples in `src/<component>/examples/`, and `runtime`
and `web` keep their guides in `src/<component>/docs/`. Documentation that covers
several components stays in the top-level `docs/`. The edge worker lives in
`src/web/edge/`. Examples import local files so they can run from a checkout;
prefer the package specifiers shown in their comments in application code.

When adding a feature:

1. Place it in the domain that owns its behavior.
2. Register it in the core feature registry or the relevant domain entry point.
3. Add or update CJS/ESM package exports only when the feature is public.
4. Add focused tests and a runnable example where they improve discoverability.
5. Regenerate ESM and API documentation, then verify generated output and the
   full supported runtime/browser matrix.
