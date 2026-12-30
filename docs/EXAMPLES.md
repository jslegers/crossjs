# Examples

Run from the repository root after cloning. The examples import local files; the
comment beside each import gives the package path to use in your own project.

For the canonical `src/es`, `src/node`, `src/web` and `src/util` layout, generated-file rules and package export mapping, see the [source layout guide](SOURCE-LAYOUT.md).

| Command | Shows |
|---|---|
| `node src/es/examples/01-polyfills.mjs` | Selective install and capability report |
| `node src/node/examples/02-node-apis.mjs` | Buffer, EventEmitter, path, querystring |
| `node src/util/runtime/examples/10-fs-adapter.mjs` | VirtualFS with the `fs` adapter |
| `node src/util/runtime/examples/11-runtime-helpers.mjs` | Compression and Web Crypto adapters |

Runtime features in depth: see [util/runtime/README.md](../src/util/runtime/examples/README.md).

Web adapters: see [web/README.md](../src/web/examples/README.md).
`npm test` runs these examples except those that need a network.
