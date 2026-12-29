# ECMAScript shim coverage

CrossJS keeps ECMAScript fills modular under `src/es`. Importing the package is side-effect-free; global patches occur only when the corresponding feature is selected with `install({ features })`.

## Newly covered feature groups

- **Array classic methods** — `Array.from`, `Array.of`, `Array.prototype.find`, and `findIndex`. Supports array-like inputs, iterable inputs, mapping callbacks and generic receivers.
- **Object classic methods** — `Object.assign`, `Object.is`, `Object.values`, and `Object.entries`. Assignment includes enumerable own symbol properties.
- **Number and Math** — non-coercing `Number.isNaN`, `isFinite`, `isInteger`, and `isSafeInteger`; `Math.acosh`, `asinh`, `atanh`, `cosh`, `sinh`, `tanh`, `expm1`, `log1p`, `sign`, `trunc`, `imul`, `log2`, `log10`, `cbrt`, `clz32`, `fround`, and scale-stable `hypot`.
- **String classic methods** — `String.fromCodePoint`, `codePointAt`, `trim`, `trimStart`, `trimEnd`, `startsWith`, `endsWith`, `includes`, and `repeat`.
- **Function binding** — `Function.prototype.bind` with bound arguments and constructor invocation support.

Each group has an independent installer and package subpath. Native implementations are preserved. The implementations are compatibility fallbacks, not a claim of full Test262 conformance; older host objects with restricted property-definition semantics remain limited.

## Upstream research

The API inventory was informed by [Dojo Framework's shim package](https://github.com/dojo/framework/tree/master/src/shim) (New BSD license) and [cujojs/poly](https://github.com/cujojs/poly) (MIT). Their modular array, object, string, function, number, math, iterator, collection and date coverage is a useful checklist. CrossJS implementations are maintained in its own CommonJS source modules and generated ESM adapters; no runtime dependency on either project is introduced.

Dojo's earlier shim documentation explicitly favored functional, modular shims over implicit global augmentation, with narrow exceptions for Promise and Symbol. CrossJS follows the more conservative opt-in model: each feature is registered independently and no module patches a global at import time.
