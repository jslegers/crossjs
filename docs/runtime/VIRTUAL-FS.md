# VirtualFS contract

`VirtualFS` is a deterministic, in-memory filesystem adapter with POSIX-style paths. It is useful for package extraction, isolated application state, tests and adapters that need a filesystem-shaped interface without writing to the host filesystem.

It is **not** a complete implementation of Node's `node:fs`, and its permission metadata is not a security boundary.

## Construction and path rules

```js
import { VirtualFS } from 'crossjs/runtime';

const fs = new VirtualFS({
  cwd: '/workspace',
  maxFileSize: 8 * 1024 * 1024
});

fs.mkdirSync('/workspace/cache', { recursive: true });
fs.writeFileSync('/workspace/cache/state.json', JSON.stringify({ ready: true }));
console.log(fs.readFileSync('/workspace/cache/state.json', 'utf8'));
```

- Paths are normalized as POSIX paths and resolved against the instance's `cwd`.
- The virtual root is `/`; paths do not access the host filesystem.
- Files are stored as bytes. String writes are UTF-8 encoded; reads return a copied `Uint8Array` unless an encoding is supplied.
- `maxFileSize` must be a positive safe integer and limits the size of an individual file. Zero, negative, fractional, string and unsafe values are rejected instead of silently selecting the default.
- Snapshot restoration validates each stored byte and enforces the receiving instance's `maxFileSize`; a snapshot cannot bypass the per-file resource guard.
- This is not a total filesystem quota: applications that accept untrusted content should also enforce total file-count and aggregate-byte budgets at the application layer.
- Parent directories must exist unless `mkdirSync(path, { recursive: true })` is used to create them.

## Supported API groups

The CommonJS and ESM runtime implementations expose the following documented subset. Individual methods may have narrower option/overload support than Node.js.

| Area | Methods / behavior |
|---|---|
| Directories | `mkdirSync`, `rmdirSync`, `readdirSync`, `opendirSync`, `mkdtempSync` |
| File content | `readFileSync`, `writeFileSync`, `appendFileSync`, `copyFileSync`, `truncateSync`, `unlinkSync`, `rmSync` |
| Paths and metadata | `existsSync`, `accessSync`, `statSync`, `lstatSync`, `realpathSync`, `renameSync`, `chmodSync`, `chownSync`, `utimesSync` |
| Links | `symlinkSync`, `readlinkSync`, `linkSync`; relative symbolic links resolve relative to the link's directory |
| File descriptors | `openSync`, `readSync`, `writeSync`, `closeSync`, `fstatSync`, `ftruncateSync`, `fsyncSync` and supported descriptor metadata helpers |
| Notifications | `watch` provides in-process change notifications for mutations performed through the instance |
| Mounts | `mount` / `mounts` delegate supported operations beneath a mount point to another filesystem-like backend |
| Persistence | `snapshot` and `VirtualFS.fromSnapshot` serialize and restore versioned in-memory state |
| Async surface | Promise wrappers and callback-compatible methods for the supported operations; `fs.promises` refers to the same adapter |

## Links, permissions and snapshots

```js
fs.writeFileSync('/workspace/report.txt', 'draft');
fs.linkSync('/workspace/report.txt', '/workspace/report-copy.txt');
fs.symlinkSync('report.txt', '/workspace/current-report.txt');

fs.chmodSync('/workspace/report.txt', 0o400);
console.log(fs.readlinkSync('/workspace/current-report.txt'));
console.log(fs.statSync('/workspace/report.txt').nlink);

const restored = VirtualFS.fromSnapshot(JSON.parse(JSON.stringify(fs.snapshot())));
console.log(restored.readFileSync('/workspace/current-report.txt', 'utf8'));
```

Snapshots preserve the versioned filesystem state, including supported links, modes, ownership and timestamps. Validate snapshot data before accepting it from an untrusted source; snapshots are data serialization, not authenticated backups.

## Important semantic differences

- **No host filesystem access.** VirtualFS never reads or writes real files or directories.
- **No complete Node.js compatibility.** The adapter supports a deliberate subset; not every `fs` method, flag, encoding, option object, error code or callback overload is implemented.
- **Permissions are simulated.** `chmod`, `chown` and `access` maintain/check virtual metadata. They do not enforce operating-system identity, ACLs or process privileges.
- **Watchers are in-process.** Notifications are emitted synchronously by VirtualFS mutations. They do not observe external changes and do not implement native OS watcher timing/coalescing.
- **Descriptors are lightweight.** Open flags and descriptor operations are limited; do not assume the full Node.js open mode matrix, descriptor lifecycle or stream semantics.
- **Mounts are selective delegation.** Only operations explicitly routed by the adapter are delegated to a mounted backend; this is not a general VFS kernel.
- **Snapshots are not transactions.** There is no crash consistency, locking, atomic commit protocol or automatic persistence.
- **Resource limits are per-file.** Applications that accept untrusted content should also enforce total file-count and aggregate-byte budgets at the application layer.

## Runnable demonstrations and tests

Run the runtime examples with:

```sh
npm run examples:runtime
```

The two VirtualFS examples demonstrate links/metadata and descriptors/watchers. Contract tests exercise both CommonJS and ESM implementations:

- `test/web/virtual-fs-contract.test.cjs`
- `test/web/virtual-fs-contract-esm.test.mjs`

Run them independently with:

```sh
node --test test/web/virtual-fs-contract.test.cjs test/web/virtual-fs-contract-esm.test.mjs
```

Passing these tests verifies the covered behaviors only; it does not establish full Node.js `fs` conformance.
