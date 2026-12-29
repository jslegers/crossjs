# Examples

Run from the repository root after cloning. The examples import local files; the
comment beside each import gives the package path to use in your own project.

For the canonical `src/es`, `src/node`, `src/runtime` and `src/web` layout, generated-file rules and package export mapping, see the [source layout guide](../docs/SOURCE-LAYOUT.md).

| Command | Shows |
|---|---|
| `node examples/core/01-polyfills.mjs` | Selective install and capability report |
| `node examples/core/02-node-apis.mjs` | Buffer, EventEmitter, path, querystring |
| `node examples/core/03-virtual-fs.mjs` | VirtualFS with the `fs` adapter |
| `node examples/core/04-runtime-helpers.mjs` | Compression and Web Crypto adapters |

Runtime features in depth: see [runtime/README.md](runtime/README.md).

Web adapters: see [web/README.md](web/README.md).
`npm test` runs these examples except those that need a network.
