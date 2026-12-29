# CrossJS Runtime (optional and experimental)

Import runtime APIs from `crossjs/runtime`. The runtime remains separate from
the core polyfill entry point. The generated [API reference](../API.md) documents
the public classes and functions; this page records behavior and limitations
specific to the optional runtime.

Runnable examples are indexed in [examples/runtime/README.md](../../examples/runtime/README.md).

## VirtualFS

`VirtualFS` is an in-memory, POSIX-path-oriented filesystem adapter. Current operations include directory creation and enumeration, `opendir` handles and async iteration, byte-based read/write/append/copy/truncate, rename/remove, `stat`/`lstat`/`statfs`, file descriptors, symbolic and hard links, realpath/readlink, basic mode/owner metadata, timestamps, watchers, read/write mount delegation and snapshots through schema version 3.

File descriptor string flags supported are `r`, `r+`, `w`, `w+`, `a`, `a+`, `wx`, `wx+`, `ax`, and `ax+`. Numeric flags and the complete Node open flag surface are not supported. Callback/Promise aliases cover the common APIs; not every `node:fs` method has every overload.

Modes, uid/gid, timestamps and statfs values are simulated metadata. They are not operating-system permissions, ownership, disk capacity or durability. Mounts currently forward only read and write operations. The filesystem is not persistent unless the application serializes snapshots itself.

Examples: [basic VirtualFS](../../examples/runtime/02-virtual-fs.mjs), [persistent snapshots](../../examples/runtime/03-persistent-snapshot.mjs), [links and metadata](../../examples/runtime/08-virtual-fs-links-and-metadata.mjs), and [descriptors and watchers](../../examples/runtime/09-virtual-fs-descriptors-and-watchers.mjs).

## npm package installation

`PackageInstaller` fetches registry metadata and HTTPS tarballs, enforces configured size/package limits, verifies SRI, rejects traversal paths and extracts regular files. It resolves regular and optional dependency trees with a bounded semver subset, performs basic peer checks and writes lock metadata. This is not npm Arborist or a complete npm client: aliases, workspaces, complete peer placement, lockfile parity, all tar/PAX/GNU variants, signatures/provenance and full semver are missing.

Lifecycle scripts are disabled by default. Opt-in requires an application-supplied trusted `lifecycleRunner`; CrossJS does not interpret lifecycle shell commands. Package code is never evaluated by the installer.

Example: [package installation](../../examples/runtime/04-package-install.mjs). This example requires network access and is not part of the default offline example run.

## CLI and sandbox

`runBin` requires a trusted application runner. `runBinInSandbox` sends an explicit module contract to the configured sandbox; it is not a general Node CLI engine. It does not provide Node `require`, `process`, subprocesses, shell commands, native modules or all package module formats. Do not assume arbitrary npm packages will run.

Host `sandbox/index.html` on a dedicated HTTPS origin. Configure the exact parent origin and HTTP response CSP headers. The bridge validates `event.source` and exact `event.origin`, uses a handshake and request timeout, and applies source-size limits. This does not guarantee browser process isolation or prevent resource-exhaustion attacks; use host-level resource limits and a security review for untrusted workloads.

Example: [trusted CLI runner boundary](../../examples/runtime/05-cli-runner.mjs). See [sandbox security](SECURITY.md).

## Other adapters

- `createCrypto`: delegates to a native Web Crypto provider; it implements no custom cryptographic algorithms.
- `compress` / `decompress`: delegates to native CompressionStream/DecompressionStream; no fallback codec is bundled.
- `createWorkerClient`: correlated request/reply messaging with pending-request cleanup; the worker-side protocol is application-defined.
- `transfer`: delegates to native `structuredClone` transfer semantics.

Example: [crypto and compression](../../examples/runtime/06-crypto-and-compression.mjs).

## Still missing

Persistent IndexedDB/OPFS storage, complete Node `fs` behavior, all descriptor overloads and streams, comprehensive mount forwarding, npm Arborist parity, complete CLI execution, sandbox resource quotas, robust cross-browser security verification and full WPT/Test262 coverage are not included. See the root [README support matrix](../../README.md#api-and-support-matrix) and [limitations inventory](../LIMITATIONS.md) for the full list.
