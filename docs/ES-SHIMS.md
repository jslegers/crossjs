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

## core-js integration

CrossJS vendors the MIT-licensed core-js 3.51.0 `/es` bundle as a broad fallback for standardized ECMAScript built-ins that are not yet covered by focused CrossJS modules. It is available through `crossjs/es/core-js` and the root registry id `es.core-js`:

```js
import crossjs from 'crossjs';

await crossjs.installAsync({ features: ['es.core-js'] });
```

The bundle is deliberately opt-in and excluded from the default installer: it patches the current `globalThis` realm and cannot honor CrossJS's arbitrary `options.global` realm contract. Selecting it with the synchronous root `install()` API is rejected with a clear instruction to use `installAsync()`. Selecting it with a different realm is rejected rather than silently patching the wrong global. Use the focused CrossJS installers when a custom realm is required. The former `crossjs/web/core-js` entry remains a compatibility alias; core-js is an ECMAScript fallback, not the implementation of CrossJS Web APIs.

The upstream `/es` entry point is the source for stable ECMAScript coverage. The broader `/actual` inventory (stable ECMAScript, Web standards and Stage 3 proposals) is used as a coverage roadmap, not loaded wholesale: Web APIs remain owned by `src/web`, and proposal support is added selectively with explicit compatibility status. Early-stage proposals are not enabled implicitly. The vendored bundle version and its exact scope are recorded here; it does not provide Temporal, Intl or Proxy.


## Modular feature installers

Every registered feature is available as an installer through the root
`featureInstallers` (also exposed as `polyfills`) registry. Individual
installers are also importable from package subpaths, for example:

```js
import arrayAt from 'crossjs/es/array-at';
import textEncoding from 'crossjs/web/polyfills/text-encoding';

arrayAt.install(globalThis); // explicit opt-in
textEncoding.install(globalThis); // explicit opt-in
```

The installer modules do not patch globals when imported. Their `install`
methods preserve an existing native implementation; call them only when you
intend to modify the supplied realm.

The root API exposes feature groups:

```js
import crossjs from 'crossjs';

crossjs.installGroup('es', { global: globalThis });
crossjs.install({ groups: ['node', 'web'], global: globalThis });
```

Supported groups are `es`, `node`, `web`, and `all`. The `es` group
contains realm-aware ECMAScript installers; the global-only `es.core-js`
bundle remains separately selectable. Group installation is opt-in and
returns the same installation report as `install()`. Use `installAsync()`
for asynchronous individual installers such as `es.core-js`.


## Standalone feature modules

The ES2023 immutable Array helpers (`toReversed`, `toSorted`, `toSpliced` and `with`) are maintained as independent modules. Each fallback contains the required array-like conversion, index normalization and copying behavior directly; importing one does not pull in `crossjs/util/array` or another shared utility aggregate. CommonJS and ESM entry points are generated from the same maintained implementation, and standalone tests cover sparse arrays, coercions, realms, descriptors and function shape. This keeps individual shims usable in small bundles and prevents unrelated utility code from becoming a hidden dependency.


## TypeScript contracts

Every concrete ECMAScript shim subpath is required to resolve to a module declaration, including wildcard-resolved subpaths. The declarations describe each shim's named helper, detection and installation entry points, and default module object. `npm run test:types` compiles the declarations and checks representative generic, callback, and Promise signatures. A successful type check does not imply Test262 or runtime behavioral parity; those remain separate evidence gates.
