# Utility and runtime examples

These examples run from the repository root with Node.js 18 or newer. The configured aggregate runtime command is `npm run examples:runtime`; the package-install example is network-backed and is intentionally run separately:

```sh
node src/util/examples/01-selective-install.mjs
node src/util/examples/02-virtual-fs.mjs
node src/util/examples/03-persistent-snapshot.mjs
node src/util/examples/05-cli-runner.mjs
node src/util/examples/06-crypto-and-compression.mjs
node src/util/examples/07-version-ranges.mjs
node src/util/examples/08-virtual-fs-links-and-metadata.mjs
node src/util/examples/09-virtual-fs-descriptors-and-watchers.mjs
node src/util/examples/10-fs-adapter.mjs
node src/util/examples/11-runtime-helpers.mjs
```

The package-install example uses the public npm registry and global `fetch`; run it separately when network access is available:

```sh
node src/util/examples/04-package-install.mjs
```

```sh
node src/util/examples/nd-array.mjs
node src/util/examples/table.mjs
```

The snippets use the repository's ESM entry points. When consuming the published package, replace relative imports with `crossjs/util/runtime` and `crossjs`; the filesystem adapter example also imports `crossjs/node/fs`.

## Bigeasy namespace examples

The Node-only Bigeasy examples exercise the internalized Alan Gutierrez components:

```sh
npm run examples:bigeasy
```

| File | Demonstrates |
|---|---|
| `bigeasy.mjs` | Stable object keys, nullish-value selection, FNV hashing and Destructible cleanup |
| `bigeasy-queue.mjs` | Async iteration over an Avenue queue and clean stream termination |
| `bigeasy-errors.mjs` | Named Interrupt error types and stable error codes |
| `bigeasy-list.mjs` | The public linked-list primitive used by Destructible |

The Bigeasy API reference embeds these samples with source links and plain-language explanations. See [the Bigeasy guide](../bigeasy/README.md).

## Example index

| File | Demonstrates |
|---|---|
| `01-selective-install.mjs` | Selective feature installation and capability inspection |
| `02-virtual-fs.mjs` | Directories, file descriptors, append, metadata and snapshots |
| `03-persistent-snapshot.mjs` | Exporting and restoring a VirtualFS snapshot |
| `04-package-install.mjs` | Registry installation, integrity/resource limits and dependency results |
| `05-cli-runner.mjs` | Explicit trusted-runner boundary for package binaries |
| `06-crypto-and-compression.mjs` | Crypto adapter and gzip round-trip |
| `07-version-ranges.mjs` | npm-style version comparison and range checks |
| `08-virtual-fs-links-and-metadata.mjs` | Symbolic/hard links, permissions and snapshot metadata |
| `09-virtual-fs-descriptors-and-watchers.mjs` | Descriptor offsets, writes, watchers and async APIs |
| `10-fs-adapter.mjs` | Node-like filesystem adapter backed by VirtualFS |
| `11-runtime-helpers.mjs` | Compression and Web Crypto helpers |
| `nd-array.mjs` | Shared numerical arrays, broadcasting, arithmetic and reductions |
| `table.mjs` | Named nullable columns, row filtering, projection and JSON round-trips |
| `bigeasy.mjs` | Stable keys, hashing, value selection and lifecycle cleanup |
| `bigeasy-queue.mjs` | Async queue consumption |
| `bigeasy-errors.mjs` | Typed errors |
| `bigeasy-list.mjs` | Linked-list operations |

## Security and portability notes

- Importing CrossJS does not patch globals. Call an installer explicitly.
- VirtualFS is an in-memory, POSIX-path-oriented filesystem abstraction, not a complete operating-system filesystem. Review [the VirtualFS contract](../runtime/docs/VIRTUAL-FS.md) for supported operations and semantic differences.
- Permission and ownership fields are simulated metadata, not host operating-system security boundaries. File watchers are synchronous notifications, not OS-level filesystem watchers.
- File descriptors and snapshots are in-memory abstractions; snapshots are versioned serialized state, not crash-safe transactions.
- Package installation downloads and extracts files; it does not execute downloaded package code.
- A CLI runner is application-supplied and must enforce its own isolation policy. Never pass untrusted package code to `eval` or `Function`.
- Compression requires host `CompressionStream` / `DecompressionStream` support.
- The package installer enforces compressed, per-package unpacked, aggregate unpacked and package-count limits. Tune these limits to the application threat model.

- [Bigeasy namespace](./bigeasy.mjs) — use the public Node-only Alan Gutierrez components, canonical `keyify`, and Destructible lifecycle API.
