# ECMAScript component documentation

- [API reference](API.md) — generated from public JSDoc in `src/es`.
- [ECMAScript compatibility inventory](../../../docs/ECMASCRIPT-COMPATIBILITY.md) — specification mapping, implementation status, Test262 coverage and audit priorities.
- [Examples](../examples/README.md) — runnable installation and feature examples.

## Implementation architecture

CrossJS ECMAScript support is organized around independently importable feature modules. Each feature has a CommonJS source module, a generated ESM counterpart, explicit native-capability detection, and an opt-in installer. Imports never patch globals.

The feature registry in `src/util/runtime/feature-registry.json` is the runtime loading contract. `compatibility.json` records standards and conformance status. The two registries serve different purposes: runtime routing versus standards evidence.

### core-js compatibility bundle

The optional core-js 3.51.0 bundle is kept as a single, isolated aggregate at `src/es/core-js.bundle.js`, with its upstream MIT license alongside it. It is not imported by individual CrossJS feature modules and is excluded from default installation. This avoids duplicating core-js algorithms, keeps feature imports tree-shakeable, and makes the upstream provenance visible within the ES component.

Use `crossjs/es/core-js` only when broad, realm-global compatibility is explicitly desired. Its installer patches the current `globalThis`; it cannot install into an arbitrary realm. Prefer focused `crossjs/es/*` feature modules for selective compatibility.

### Contribution rules

- Add or improve one spec feature at a time; avoid expanding broad `classic` aggregates.
- Keep the CJS module canonical and regenerate its ESM counterpart with `npm run generate`.
- Add native-presence detection separately from behavioral conformance tests.
- Link every feature to its normative ECMAScript clause and Test262 directory in `compatibility.json`.
- Mark a feature `partial` until the tested behavior covers the intended normative surface.
- Do not copy core-js implementation fragments into CrossJS modules. Reimplement against the specification and cite the relevant Test262 coverage instead.

Cross-platform helpers belong in `src/util`; browser and Node adapters belong in their respective components.
