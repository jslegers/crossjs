# Utility component documentation

- [Component guide](GUIDE.md) — import strategy, capability areas, portability and security boundaries.
- [API reference](API.md) — generated from public JSDoc in `src/util`; do not edit directly.
- [Examples](../examples/README.md) — maintained runnable cross-platform utility examples.
- [Utility expansion roadmap](../../../docs/UTIL-EXPANSION-ROADMAP.md)
- [Data, math and geometry roadmap](../../../docs/UTIL-DATA-MATH-GEOMETRY-ROADMAP.md)

## Architecture

Utilities are platform-independent building blocks. Keep Node-only and browser-only behavior in the corresponding component adapters. Prefer focused subpath imports over the aggregate when only a small set of helpers is needed.

The Node-only `crossjs/util/bigeasy` subpath is a deliberate exception to the platform-independent aggregate. It exposes internalized storage, queue, MVCC and lifecycle modules without affecting browser imports of `crossjs/util`. See the [Bigeasy guide](../bigeasy/README.md), [consolidated license](../bigeasy/LICENSE) and [runnable samples](../examples/README.md).

## Documentation rule

The current API reference is authoritative for shipped utility exports. Roadmaps describe intended work, not implemented guarantees. Do not document advanced numerical, geometry, GIS, GPU or distributed capabilities as available until the corresponding exports, declarations, tests and runtime support are present.
