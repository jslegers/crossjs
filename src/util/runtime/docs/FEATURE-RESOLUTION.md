# Runtime feature resolution

CrossJS exposes one feature resolver for the `es`, `node`, `web` and `runtime` domains. A central registry owns feature identifiers, domain, implementation status and module location.

## CommonJS: transparent lazy globals

```js
const { createFeatureRuntime } = require('crossjs/runtime');
const runtime = createFeatureRuntime();
runtime.installLazyGlobals(['web.url', 'web.text-encoding']);
const url = new URL('https://example.com');
const encoder = new TextEncoder();
```

Only missing, configurable globals receive getters. Native globals are never replaced. The implementation module is loaded and installed when the property is first read.

## ESM: asynchronous resolution

ESM cannot synchronously import a module from a property getter. Resolve features before first use:

```js
import { createFeatureRuntime } from 'crossjs/runtime';
const runtime = createFeatureRuntime();
await runtime.ensureFeatures(['web.url', 'web.text-encoding']);
const url = new URL('https://example.com');
```

`loadFeature(id)` loads without installing globals; `ensureFeature(id)` loads and installs missing globals. Concurrent requests share the same in-flight import.

## Errors

- `NotImplementedError`: the registry knows the feature and CrossJS intends to support it, but no implementation is available yet.
- `OutOfScopeError`: the feature is explicitly out of scope or is not registered as a CrossJS feature.

Both expose `feature`, `domain` and a stable `code`. The registry is exported for feature-status inspection.

## Detection boundaries

JavaScript cannot intercept an unresolved lexical identifier such as `new SomeMissingGlobal()`. Registered global properties can be resolved lazily through configurable accessors, but arbitrary missing identifiers and missing prototype methods cannot be trapped this way. Prototype methods must be installed before use. Native implementations always win.

New features should be registered centrally rather than adding separate detection logic to individual polyfills. The same registry powers resolution and status reporting across all four domains.
