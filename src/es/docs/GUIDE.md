# ECMAScript component guide

The `es` component provides focused fallbacks for ECMAScript language and built-in features. It is not a browser API layer and does not provide Node.js-specific behavior.

## Install and import

Install the package once:

```sh
npm install crossjs
```

Prefer a focused subpath for the feature you need:

```js
import { at } from 'crossjs/es/array-at';
import { hasOwn } from 'crossjs/es/object-has-own';

console.log(at.call(['a', 'b', 'c'], -1)); // 'c'
console.log(hasOwn({ ready: true }, 'ready')); // true
```

The root installer can also select features by registry name:

```js
import { install } from 'crossjs';

const result = install({ features: ['es.array.at', 'es.object.hasOwn'] });
console.log(result);
```

Installation is explicit. Importing a fallback function alone does not modify built-ins; installers only fill missing capabilities unless their options request otherwise.

## Relationship to shared utilities

The ES component implements ECMAScript language and built-in compatibility features. It should not become a home for general numerical arrays, tensor abstractions, dataframes or host-specific acceleration. Feature-neutral algorithms and data structures belong in `crossjs/util`; runtime-specific bindings belong in `crossjs/node` or `crossjs/web`. Keep ES fallbacks independently importable and free of accidental dependencies on optional compute providers.

## Feature selection

1. Check the [generated API reference](./API.md) for the module and its exports.
2. Check the [ECMAScript compatibility inventory](../../../docs/ECMASCRIPT-COMPATIBILITY.md) for the intended specification surface and conformance evidence.
3. Import the narrowest module that meets the requirement.
4. Use the root feature installer only when you want to install into the current realm.

The optional `crossjs/es/core-js` aggregate is a separate broad-compatibility choice. It installs into the current `globalThis`; use focused CrossJS modules when you need selective, auditable behavior.

## Example

The maintained example exercises standalone implementations without patching globals:

```sh
node src/es/examples/01-polyfills.mjs
```

It covers `Array.prototype.at`, `Object.hasOwn` and `String.prototype.replaceAll`. See [the example source](../examples/01-polyfills.mjs) and [example index](../examples/README.md).

## Runtime and support boundaries

- The component targets ECMAScript built-ins, not DOM or Web APIs.
- A fallback may implement a documented subset rather than every edge case in the current standard.
- Iterator Helpers rely on host iterator primitives and a parser capable of the syntax used by the runtime.
- Native-presence detection is not the same as a complete conformance test.
- Check the compatibility inventory and test results before relying on a feature in a legacy engine.

## Contribution workflow

- Keep each feature independently importable.
- Keep CommonJS source canonical and regenerate ESM counterparts with `npm run generate`.
- Add behavioral tests for missing-native and native-present cases.
- Link features to their normative specification and relevant Test262 coverage in the compatibility metadata.
- Regenerate and verify API documentation; generated `API.md` files are not edited manually.

## Reference

- [API reference](./API.md)
- [Examples](../examples/README.md)
- [Compatibility inventory](../../../docs/ECMASCRIPT-COMPATIBILITY.md)
- [Limitations](../../../docs/LIMITATIONS.md)
