# Component documentation

CrossJS is maintained as four components with distinct responsibilities. This page is the navigation hub; each component guide explains its import model, supported use cases, runnable examples and compatibility boundaries.

| Component | Responsibility | Start here | API reference | Runnable examples |
|---|---|---|---|---|
| `es` | Selective ECMAScript compatibility features | [ES guide](../src/es/docs/GUIDE.md) | [ES API](../src/es/docs/API.md) | [ES examples](../src/es/examples/README.md) |
| `node` | Node.js APIs and Node-specific adapters | [Node guide](../src/node/docs/GUIDE.md) | [Node API](../src/node/docs/API.md) | [Node examples](../src/node/examples/README.md) |
| `web` | Browser and Web-platform APIs | [Web guide](../src/web/docs/GUIDE.md) | [Web API](../src/web/docs/API.md) | [Web examples](../src/web/examples/README.md) |
| `util` | Reusable cross-platform utilities | [Utility guide](../src/util/docs/GUIDE.md) | [Utility API](../src/util/docs/API.md) | [Utility examples](../src/util/examples/README.md) |

## Shared conventions

- **Native-first:** use a host implementation when it is available and appropriate.
- **Opt-in installation:** importing a module does not patch global objects. Call an installer explicitly when global installation is intended.
- **Focused imports:** prefer package subpaths when only one capability is needed.
- **Runtime boundaries:** browser-only and Node-only behavior belongs in the corresponding component or explicitly scoped subpath.
- **Evidence over labels:** API references describe exported surfaces; compatibility inventories and tests describe the tested subset. Do not interpret an export as a claim of full standards conformance.
- **Examples are executable contracts:** examples should use maintained entry points, state their runtime requirements and be exercised by the repository's example test scripts.

## Choosing a component

- Use `es` when you need an ECMAScript language or built-in feature fallback.
- Use `node` when adapting Node.js APIs or consuming Node-specific runtime facilities.
- Use `web` when working with browser standards, web platform primitives or explicit browser-side adapters.
- Use `util` for algorithms and data structures that do not inherently belong to one host platform.

## Current scope and planned expansion

The utility component is the cross-platform foundation for shared numerical data, storage, algorithms and interoperability contracts. Its direction includes a canonical dtype and memory model, composable arrays/tensors/columnar data, pluggable compute backends, scientific and ML adapters, geometry/spatial processing, and visualization data paths. Browser- and Node-specific backend bindings remain in `web` and `node`. See the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and the [README architecture overview](../README.md#shared-compute-data-and-interoperability-architecture). Current utility support already includes shared numerical storage, arrays/tensors, columnar tables, focused CRS/geodesy and projection foundations, and planar spatial indexes. Broader geometry/topology, arbitrary CRS operation resolution, datum-grid shifts and advanced geodesic algorithms remain roadmap work. These are roadmap responsibilities, not API guarantees: current support must be verified against implemented exports, tests and the feature registry.

## Validation

From the repository root:

```sh
npm run docs:verify
npm run docs:links
npm run test:examples
npm run test:api
npm run test:traceability
```

Generated API references are derived from source documentation. Edit source JSDoc and maintained guides, then regenerate with `npm run docs:verify`; do not hand-edit generated API reference files.
