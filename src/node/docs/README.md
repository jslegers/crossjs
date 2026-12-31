# Node.js component documentation

- [Component guide](GUIDE.md) — installation, Node API selection, VirtualFS adapter and runtime boundaries.
- [API reference](API.md) — generated from public JSDoc in `src/node`; do not edit directly.
- [Examples](../examples/README.md) — maintained runnable Node API examples.
- [Node compatibility notes](../../../docs/NODE-COMPATIBILITY.md) — tested behavior and known limitations.

## Architecture

This component contains Node.js APIs and Node-specific compatibility adapters. Native passthrough modules preserve host behavior; CrossJS-owned adapters provide documented compatibility subsets. Browser and worker variants are explicit and do not emulate a complete operating system.

Shared, platform-independent algorithms and backend-neutral numerical contracts belong in `src/util`. Browser device/graphics integration and Web-platform APIs belong in `src/web`; Node-native bindings remain in `src/node`. See the [compute and interoperability architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and [performance strategy](../../../docs/PERFORMANCE.md).

## Contribution rules

- Keep Node-only imports and dependencies inside `src/node` or explicitly Node-only subpaths.
- Preserve native host behavior for passthrough modules.
- Document unavailable operations in browser and worker environments.
- Test supported behavior and explicit unsupported-runtime behavior.
- Keep CommonJS, ESM, package exports and TypeScript declarations aligned.
