# Utility component documentation

The `util` component is CrossJS's platform-neutral foundation for shared data, numerical operations, geometry and reusable runtime abstractions. Its longer-term direction is a common data and compute layer for scientific computing, machine learning, geospatial processing, visualization and 3D graphics.

## Start here

- [Component guide](GUIDE.md) — current capabilities, import strategy, data/storage behavior, portability and security boundaries.
- [API reference](API.md) — generated from public JSDoc in `src/util`; authoritative for shipped utility exports. Do not edit directly.
- [Examples](../examples/README.md) — maintained runnable examples and their runtime requirements.
- [Compute and interoperability architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) — canonical target architecture, shared dtype/memory/backend contracts, milestones and acceptance gates.
- [Utility expansion roadmap](../../../docs/UTIL-EXPANSION-ROADMAP.md) — research references and candidate algorithms, subordinate to the architecture.
- [Data, math and geometry roadmap](../../../docs/UTIL-DATA-MATH-GEOMETRY-ROADMAP.md) — domain capabilities and implementation candidates, subordinate to the architecture.

## Architectural direction

CrossJS should own one coherent set of data types, storage semantics and execution contracts. Numerical arrays, tensors, columns/tables, sparse and ragged structures, image data and geometry buffers should compose over shared storage where practical rather than introducing independent allocation and conversion systems.

The implementation order is deliberate:

1. Stabilize canonical dtypes, storage ownership, views, lifetime and transfer semantics.
2. Add capability-described backend contracts and deterministic, explainable execution planning.
3. Build composable numerical, scientific and geometry kernels on the shared data model.
4. Add optional ecosystem and file-format adapters with explicit conversion, copy and lifetime guarantees.
5. Connect visualization and rendering to shared buffers while keeping graphics resources and synchronization in host-specific adapters.
6. Consider advanced autodiff, distributed execution and adaptive scheduling only when their contracts and validation can be demonstrated.

JavaScript remains the portable correctness baseline. WebAssembly, WebGPU, WebGL and Node native providers are optional execution or integration paths; availability of a provider does not imply that every operation or dtype is supported or accelerated. Avoiding unnecessary copies is a design goal, not a blanket zero-copy claim across incompatible memory domains.

The architecture layers are responsibilities within the existing `es`, `node`, `web` and `util` source components, not a proposal to create a parallel set of top-level packages. Shared data and compute contracts belong in `util`; browser- and Node-specific bindings remain in their respective host components.

## Platform boundaries

Utilities are platform-independent building blocks. Keep Node-only and browser-only behavior in the corresponding component adapters. Prefer focused subpath imports over the aggregate when only a small set of helpers is needed.

The Node-only `crossjs/util/bigeasy` subpath is a deliberate exception to the platform-independent aggregate. It exposes internalized storage, queue, MVCC and lifecycle modules without affecting browser imports of `crossjs/util`. See the [Bigeasy guide](../bigeasy/README.md), [consolidated license](../bigeasy/LICENSE) and [runnable samples](../examples/README.md).

## Documentation and implementation status

The current generated API reference, source exports, declarations and tests define what is shipped. Architecture and roadmap documents describe intended direction; they do not make proposed types, backends, integrations or guarantees available.

In particular, do not infer GPU-resident tensors, automatic differentiation, distributed DataFrames, full NumPy/SciPy compatibility, ONNX execution, Apache Arrow IPC or universal zero-copy behavior from roadmap descriptions. Document each capability as implemented only after its public API, runtime behavior and relevant tests exist. Update source JSDoc and regenerate `API.md` when public exports change.
