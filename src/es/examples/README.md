# ECMAScript examples

Run from the repository root:

```sh
node src/es/examples/01-polyfills.mjs
```

| File | Demonstrates |
|---|---|
| `01-polyfills.mjs` | Standalone Array.at, Object.hasOwn and String.replaceAll fallbacks without modifying globals |

The example imports the component's standalone fallback functions directly. It does not patch the host realm. ES examples focus on ECMAScript built-ins; shared data structures and numerical algorithms belong in `src/util`, not in this compatibility layer.
