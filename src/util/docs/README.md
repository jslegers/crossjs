# Utility component documentation

- [API reference](API.md) — generated from public JSDoc in `src/util`.
- [Examples](../examples/README.md) — runnable cross-platform utility examples.

Utilities are platform-independent building blocks. Keep Node-only and browser-only behavior in the corresponding component adapters.

The Node-only `crossjs/util/bigeasy` subpath is a deliberate exception to the platform-independent utility aggregate; it exposes the vendored Alan Gutierrez storage, queue, MVCC and lifecycle modules without affecting browser imports of `crossjs/util`.
