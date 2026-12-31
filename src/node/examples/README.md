# Node.js examples

Run from the repository root:

```sh
node src/node/examples/02-node-apis.mjs
```

| File | Demonstrates |
|---|---|
| `02-node-apis.mjs` | Buffer encoding, EventEmitter, path operations and query-string parsing |

The examples exercise Node-specific APIs and adapters. Shared algorithms, numerical data structures and backend-neutral contracts belong in `src/util`; Node-native bindings and resource lifecycle remain in `src/node`. These samples do not claim native numerical acceleration or zero-copy behavior across memory domains.
