# Component examples

Each maintained component has its own runnable examples directory and a companion documentation directory:

| Component | API documentation | Examples | Example command |
|---|---|---|---|
| ECMAScript | [src/es/docs](../src/es/docs/) | [src/es/examples](../src/es/examples/) | `npm run examples:es` |
| Node.js | [src/node/docs](../src/node/docs/) | [src/node/examples](../src/node/examples/) | `npm run examples:node` |
| Web | [src/web/docs](../src/web/docs/) | [src/web/examples](../src/web/examples/) | `npm run examples:web` |
| Utilities | [src/util/docs](../src/util/docs/) | [src/util/examples](../src/util/examples/) | `npm run examples:util` |

Run all examples with:

```sh
npm run test:examples
```

Examples are designed to run from the repository root on Node.js 18 or newer. Browser-only examples may require a browser host; examples that need optional native backends or external services document those requirements in their component README.

The component folders own their API references and examples. This file is only the cross-component index.
