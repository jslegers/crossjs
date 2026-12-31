# Component examples

Each maintained component has its own runnable examples directory and a companion documentation directory:

| Component | Guide | API reference | Examples | Example command |
|---|---|---|---|---|
| ECMAScript | [Guide](../src/es/docs/GUIDE.md) | [API](../src/es/docs/API.md) | [Examples](../src/es/examples/README.md) | `npm run examples:es` |
| Node.js | [Guide](../src/node/docs/GUIDE.md) | [API](../src/node/docs/API.md) | [Examples](../src/node/examples/README.md) | `npm run examples:node` |
| Web | [Guide](../src/web/docs/GUIDE.md) | [API](../src/web/docs/API.md) | [Examples](../src/web/examples/README.md) | `npm run examples:web` |
| Utilities | [Guide](../src/util/docs/GUIDE.md) | [API](../src/util/docs/API.md) | [Examples](../src/util/examples/README.md) | `npm run examples:util` |

Run the configured example suite with:

```sh
npm run test:examples
```

The suite runs the examples wired into the component scripts. It does not run every individually documented sample: in particular, the utility package-install example contacts the public npm registry and must be started explicitly (see the [utility example guide](../src/util/examples/README.md)).

Examples are designed to run from the repository root on Node.js 18 or newer. Browser-only examples may require a browser host; examples that need optional native backends or external services document those requirements in their component README.

The component folders own their API references and examples. This file is only the cross-component index.

Examples are executable illustrations of the APIs they import, not demonstrations of every capability described in architecture or roadmap documents. In particular, do not infer general GPU acceleration, cross-device zero-copy, complete standards conformance or full ecosystem compatibility from an adapter import or a successful sample. Optional providers, hardware, runtime versions and native dependencies must be stated by the owning example. The shared compute roadmap is documented separately in [the compute and interoperability architecture](./COMPUTE-INTEROPERABILITY-ARCHITECTURE.md).

## Bigeasy utility namespace

The Node-only `crossjs/util/bigeasy` package has focused runnable samples for the public components:

| Topic | Example | Run |
|---|---|---|
| Stable keys, hashing and cleanup | [bigeasy.mjs](../src/util/examples/bigeasy.mjs) | `node src/util/examples/bigeasy.mjs` |
| Async queue consumption | [bigeasy-queue.mjs](../src/util/examples/bigeasy-queue.mjs) | `node src/util/examples/bigeasy-queue.mjs` |
| Typed errors | [bigeasy-errors.mjs](../src/util/examples/bigeasy-errors.mjs) | `node src/util/examples/bigeasy-errors.mjs` |
| Linked-list operations | [bigeasy-list.mjs](../src/util/examples/bigeasy-list.mjs) | `node src/util/examples/bigeasy-list.mjs` |

Read the [Bigeasy component guide](../src/util/bigeasy/README.md) for the module groups, dependency boundaries and consolidated licensing. The [generated utility API reference](../src/util/docs/API.md) embeds the sample source and links back to each file.
