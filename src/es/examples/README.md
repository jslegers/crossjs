# ECMAScript examples

Run from the repository root:

```sh
node src/es/examples/01-polyfills.mjs
```

| File | Demonstrates |
|---|---|
| `01-polyfills.mjs` | Selective feature installation into an isolated target and capability reporting |

The example uses a local CommonJS entry so it can run directly from a source checkout. In an application, install the package and replace the relative entry with `require('crossjs')`.
