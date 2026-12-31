# ECMAScript component documentation

- [Component guide](GUIDE.md) — installation, focused imports, opt-in installation and conformance boundaries.
- [API reference](API.md) — generated from public JSDoc in `src/es`; do not edit directly.
- [Examples](../examples/README.md) — maintained runnable feature examples.
- [ECMAScript compatibility inventory](../../../docs/ECMASCRIPT-COMPATIBILITY.md) — specification mapping, implementation status and Test262 evidence.

## Architecture

ECMAScript support is organized around independently importable feature modules. CommonJS source is canonical, ESM counterparts are generated, native-capability detection is explicit, and global installation is opt-in. Imports do not patch globals.

The feature registry in `src/util/runtime/feature-registry.json` is the runtime loading contract. `compatibility.json` records standards and conformance status; the registries serve different purposes.

## Optional core-js bundle

The optional core-js bundle is isolated from individual CrossJS feature modules and excluded from default installation. Use `crossjs/es/core-js` only when broad, current-realm global installation is explicitly desired. Prefer focused `crossjs/es/*` modules for selective compatibility.

## Contribution rules

- Add or improve one specification feature at a time.
- Keep CommonJS canonical and regenerate ESM with `npm run generate`.
- Test native-present and fallback behavior separately.
- Link features to normative ECMAScript clauses and relevant Test262 coverage.
- Mark a feature partial until its tested behavior covers the intended normative surface.
- Do not copy upstream core-js implementation fragments into CrossJS modules.

Shared algorithms and data structures belong in `src/util`; browser and Node adapters belong in their respective components. The wider data/compute architecture does not change the ES component's scope as a focused ECMAScript compatibility layer. See the [source layout](../../../docs/SOURCE-LAYOUT.md).
