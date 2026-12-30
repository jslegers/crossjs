# Utility component documentation

- [API reference](API.md) — generated from public JSDoc in `src/util`, with runnable examples embedded and linked to their source files.
- [Examples](../examples/README.md) — runnable cross-platform utility examples.

Utilities are platform-independent building blocks. Keep Node-only and browser-only behavior in the corresponding component adapters.

The Node-only `crossjs/util/bigeasy` subpath is a deliberate exception to the platform-independent utility aggregate; it exposes the internalized Alan Gutierrez storage, queue, MVCC and lifecycle modules without affecting browser imports of `crossjs/util`. See the [Bigeasy guide](../bigeasy/README.md), [consolidated license](../bigeasy/LICENSE), and [runnable samples](../examples/README.md).
