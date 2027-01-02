# TypeScript type-safety and escape-hatch policy

**Status:** Adopted working policy · 2027-01-02
**Scope:** Public declarations, package type entry points and compile-time conformance fixtures.
**Machine-readable audit:** `conformance/typescript-contracts/any-usage-audit.json`.

## Default rules

1. **Use `unknown` at untrusted or dynamically loaded boundaries.** Network payloads, JSON, plugin modules, optional providers, worker replies and dynamic registries are not safe to treat as fully typed.
2. **Use generics when the caller supplies the type relationship.** Preserve input/output relationships with `T`, `Parameters<T>`, `ReturnType<T>`, `Awaited<T>` and tuple inference instead of erasing values to `any`.
3. **Use structural interfaces for supported behavior.** Model the methods and properties CrossJS actually uses; do not claim a complete external API merely because a provider returns an object.
4. **Use conditional and mapped types to preserve relationships, not to simulate runtime validation.** A type guard or parser must establish the runtime fact before an unknown value is narrowed.
5. **Use `object` or a generic realm type for injected global targets.** Do not use `any` merely because the caller may supply another realm.
6. **Keep `any` out of public values and return types by default.** A retained occurrence must be inventoried, justified, bounded to an interop edge, and have a revisit trigger. It must not silently spread into new APIs.

## Permitted, bounded escape hatches

- **Generic callable constraints:** `(...args: any[]) => any` may be used inside a generic constraint when required to capture an arbitrary function signature and the public type preserves that signature through `T`, `Parameters<T>` or `ReturnType<T>`. Do not expose the unconstrained `any` as a returned value.
- **Variadic Node callbacks and event bridges:** `any[]` may remain temporarily where the API genuinely accepts arbitrary event argument tuples and a more precise event map is not yet available. Prefer generic tuple parameters or event-name-to-argument maps when the runtime contract is known.
- **Legacy Bigeasy modules:** `LegacyBigeasyModule` is a deliberate backwards-compatibility escape hatch for dynamically typed legacy modules. New modules must have their own structural declarations.
- **Optional third-party providers:** GPU.js, WebGPU, WebGL and RealDOM boundaries must use `unknown` or narrow structural interfaces wherever possible. A remaining `any` is temporary debt, not permission to assume a complete provider API.
- **Legacy polyfill installers:** per-feature return values may remain temporarily dynamic while their actual return shape is source-audited. Realm targets should use `object` or a suitable generic realm type.

## Examples

### External values: narrow `unknown`

```ts
function readId(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null || !('id' in value)) return undefined;
  return typeof value.id === 'string' ? value.id : undefined;
}
```

### Preserve caller relationships with generics

```ts
function identity<T>(value: T): T { return value; }
function preserve<F extends (...args: any[]) => any>(fn: F): F { return fn; }
```

The second example is an allowed generic constraint: the public result is exactly `F`; it does not return an arbitrary `any`.

### Dynamic module records

```ts
declare const moduleExports: Record<string, unknown>;
const candidate: unknown = moduleExports['default'];
// Narrow candidate before calling or reading members.
```

### Conditional types preserve, but do not invent, a relationship

```ts
type AsyncResult<T> = T extends PromiseLike<infer R> ? Awaited<R> : T;
```

## Review checklist

- Identify the runtime implementation and package export condition before changing a declaration.
- Prefer `unknown` for opaque values, `object` for injected realm targets, and generics for caller-defined relationships.
- Add a positive fixture proving intended inference and a negative `@ts-expect-error` fixture proving unsafe operations are rejected.
- Use structural interfaces only for behavior supported by source and tests; distinguish a supported subset from full ecosystem compatibility.
- Retain `any` only with a specific category, reason, bounded surface and revisit trigger in the machine-readable audit.
- Do not use `as any` to silence an incompatibility or weaken a contract. Fix the contract or keep the value unknown and narrow it.
- Re-run `npm run test:types`, public API accuracy, declaration/runtime parity and documentation inventory checks on the exact shared-development head.

## Baseline audit and current disposition

The initial source-backed scan covered all 150 declaration files under `types/`. It found actual `any` type keywords on 232 declaration lines in 48 files. Five other token-bearing lines were excluded because they name the `Promise.any` export or occur in a comment. The machine-readable audit pins the source head, records each affected file/line, classifies every retained escape hatch, and records the safe replacements made in TS-023's first implementation slice.

The first replacement slice changed dynamic root registries and module-loader results to `unknown`, realm targets to `object`, worker/sandbox/feature-loader opaque results to `unknown`, and added positive/negative fixtures. It intentionally did not blanket-replace event callback, filesystem, stream or optional-provider declarations: those require source-backed structural contracts to avoid breaking valid compatibility signatures.

The documentation registry now owns this policy document. Regenerating `conformance/documentation-inventory.json` is deferred while its file scope is actively owned by ENG-CI-001; TS-023 does not overwrite that owner's generated output.
