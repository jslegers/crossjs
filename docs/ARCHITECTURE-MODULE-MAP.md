# CrossJS reconciled architecture module map

**Status:** Current module map with provisional evidence-backed ownership; exact dependency-edge validation and maintainer review remain gates.  
**Authority:** [Core architecture](CORE-ARCHITECTURE.md), [architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md), and the canonical [module ownership inventory](../conformance/module-ownership-inventory.json).  
**Purpose:** reconcile top-down layer contracts with bottom-up module ownership, define the dependency rules and sequence, and provide a reversible facade plan for the first source move.

## 1. Evidence baseline

The baseline inventory is pinned to source commit `0fc87c129224678bdf76169708bc92c27ee2e5a6` (root tree `0fc87c129224678bdf76169708bc92c27ee2e5a6`). Post-baseline ownership changes are recorded under `incrementalReconciliations` in the inventory; aggregate counts below remain baseline figures until a complete current-head inventory refresh.

- 1,256 tracked files under `src/`.
- 1,017 runtime modules: 970 JS/TS and 47 native source/header files.
- 238 supporting artifacts.
- 956 runtime modules have one target layer; 41 have explicit multi-layer ownership; 20 are explicit layerless composition roots.
- 1,014 runtime records are reviewed-provisional samples; 3 are explicitly marked split/composition-root cases.
- Eight top-down/bottom-up conflicts are reconciled in the canonical inventory.
- The layer-membership counts below overlap because multi-layer modules are counted in each applicable layer. They are not additive module totals.

| Target owner | Runtime module memberships | Semantic responsibility | Primary evidence-backed surfaces |
|---|---:|---|---|
| `shared` | 247 | Layer-independent generic primitives and private helpers; no host or domain semantics | Generic array/async/function/object/string helpers, selected reusable lifecycle/collection utilities |
| `env` (L0) | 230 | Runtime, OS, CPU/GPU, native provider, host binding, capability selection and lifecycle mechanics | Node built-in providers, native Canvas, WebRTC and Dawn/WebGPU loading, Web/Node host capability resolution |
| `compat` (L1) | 251 | Language and platform API behavior/facades, separated from provider mechanics | ECMAScript compatibility, Node and Web API facades, browser-compatible subsets |
| `foundation` (L2) | 25 | Domain-neutral contracts and infrastructure | Dtype metadata/promotion, NumericStorage ownership/transfer, primitive types/errors, runtime capability contracts |
| `domain` (L3) | 37 | Canonical CrossJS data and compute semantics | NDArray, Column, Table, Series, Tensor, numerical and spatial semantics |
| `interoperability` (L4) | 252 | Translation to/from formats and external protocols; no duplicate domain semantics | Arrow, glTF, protobuf, GPU.js and geospatial format adapters |
| `ecosystems` (L5) | 0 | Versioned compatibility profiles over CrossJS contracts | Reserved target root; no current runtime module is assigned to this layer |

These figures are ownership memberships, not a declaration that all dependencies have been proven legal. The report-only architecture audit remains the source of static dependency-edge evidence. No upward/shared violation is silently waived by this map. The BigEasy `memento` module is classified as `env` because its source imports Node filesystem/path facilities and composes filesystem-backed `amalgamate` and `journalist` components. Public compression aliases and cross-layer feature/Web namespace dispatchers are layerless composition roots, not shared or foundation implementations.

## 2. Semantic ownership decisions

| Contract | Authoritative owner | Implementation boundary and non-owner responsibilities |
|---|---|---|
| Domain-neutral value primitives | `foundation` | `src/foundation/primitives/index.cjs` owns Unit/Option/Result/Variant, ByteSpan, BitSet, Range, Slice, Interval and checked iterator/numeric helpers; `src/util/primitives/index.*` remains a foundation-owned legacy namespace facade. |
| Logical dtype taxonomy, typed-array recognition, promotion and casting | `foundation` | `src/foundation/dtype.cjs` is canonical; `src/util/dtype.*` remains a foundation-owned legacy facade. Storage/array/domain modules consume it; they do not redefine dtype meaning. |
| Numeric buffer storage, copy/borrow, ownership, lifetime and transfer descriptors | `foundation` | `src/foundation/storage.cjs` composes foundation dtype metadata. Host/shared storage semantics remain separate from environment device allocation and execution targets; `src/util/storage.*` remains a foundation-owned legacy facade. |
| Nullable columns, table/index behavior, Series alignment and missing/null/NaN semantics | `domain` | `Column`, `Table`/ `TableIndex`, and `Series` compose canonical domain contracts; CSV/Arrow translation is interoperability. |
| Tensor shape/dtype/operation facade and numerical metrics | `domain` | Current Tensor is a CPU NDArray facade. Compute operation meaning belongs to domain; capability and provider selection belong to foundation/env. GPU execution is not inferred from the current registry. |
| Native host capabilities and accelerated execution providers | `env` | Node-API/native Canvas, WebRTC and Dawn mechanics are optional providers. They do not own Canvas, WebRTC or WebGPU API semantics. |
| ECMAScript, Node and Web observable API behavior | `compat` | Compatibility facades call env providers where available; provider absence and browser/Node differences remain explicit. |
| Protocols, file formats, codecs and external-system bridges | `interoperability` | Adapters translate to/from CrossJS domain contracts. Lossy conversion must be explicit; formats do not own domain semantics. |
| Generic helpers | `shared` | Must import no layer and assume no host, domain, or ecosystem. Any candidate that violates this is reassigned rather than grandfathered. |
| Ecosystem-facing APIs | `ecosystems` | No current runtime implementation is assigned; future adapters must map onto domain/interoperability contracts rather than own them. |

### 2.1 Explicit multi-owner and layerless cases

Forty modules have multiple target layers because their current files combine facade, host, shared, foundation, domain or interoperability responsibilities. Keep these records explicit until each move can separate the responsibilities without changing behavior. Examples include:

- Node API facade plus host provider: `src/node/{cluster,console,constants,dgram,http,net,stream,wasi}.cjs`.
- Shared byte/text primitives plus format translation: `src/util/io/portable.cjs`.
- Foundation capability contract plus env loader: `src/util/runtime/feature-loader.cjs`.
- Compat installers and interoperability capability reporting: `src/web/install.js`.
- Node async_hooks native provider: `src/env/node/async_hooks.{cjs,mjs}` (env); the existing `src/node/async_hooks.{cjs,mjs}` public paths are compat facades.
- Compat bootstrap, interoperability WASI/Wasmtime orchestration and env provider resolution: `src/web/platform.js`.
- Foundation/provider/domain compute registry responsibilities: `src/util/ml/compute.cjs`.
- Compat API facade plus env provider: `src/web/{fetch,webgpu,webcrypto,webgl,storage,wasm}.js`.
- Shared deterministic identifier shaping plus env secure entropy: `src/shared/random.cjs` is canonical for `DEFAULT_ALPHABET` and injected-byte `customRandom`; `src/shared/random.mjs` is generated. The public `src/util/random.cjs`, generated Node ESM facade, and browser facade retain `secureBytes`, `customAlphabet`, and `nanoid` while delegating shaping to shared.

Twenty runtime records are explicitly marked `layerless-composition-root`: the root `src/index.cjs` and public aggregators/dispatchers including `src/util/index.cjs`, its generated ESM variants, `src/util/io/index.cjs`, `src/util/ml/index.cjs`, `src/util/runtime/feature-loaders.mjs`, `src/web/index.cjs`, `src/web/index.mjs`, `src/web/browser-apis.js`, `src/web/cjs/browser-apis.cjs`, `src/util/runtime/compression.{cjs,mjs}`, `src/util/runtime/feature-loader.mjs`, `src/util/runtime/index.{cjs,mjs}`, and the edge Worker smoke entry. They compose modules owned by other layers and do not claim their semantics. `src/web/api-manifest.js` is now correctly classified as a supporting `build-test-metadata` artifact, not a runtime module. Generated ESM wrappers `src/util/gpu.mjs` and `src/util/webgpu.mjs` inherit the semantic layer of their canonical CJS sources (`interoperability` and `env`) through explicit generator/source evidence. They are not unowned implementation modules. Null `targetLayer` fields on multi-layer records are explicit split ownership, not unresolved ownership; all 1,003 runtime records have an owner decision or a reasoned layerless-composition-root disposition.

The root composition file stays layerless and coordinates public installation/composition only. Generated outputs inherit the semantic owner of their source and are not separate implementations. Build/test metadata is supporting orchestration, not a runtime layer.

### 2.2 Random identifier split (ARCH-MIG-021)

The host-neutral rejection-sampling algorithm and default alphabet now live in `src/shared/random.cjs`; `src/shared/random.mjs` is generated from that source. Shared code receives an injected byte provider and performs no entropy acquisition. Node and browser public `./util/random` routes remain compatibility facades: they delegate identifier shaping to shared while `secureBytes` continues to use the host/provider crypto boundary. The browser facade has no Node crypto fallback. Existing package exports and the aggregate util namespace are unchanged. The ownership inventory records the new shared modules and the updated facade/provider split; exact-head generator, runtime and architecture checks remain required before qualification.

## 3. Dependency contract and exceptions

The normative allowed direction is:

```text
ecosystems -> interoperability -> domain -> foundation -> compat -> env
      \             \             \            \         \ 
       +-------------+-------------+------------+----------+--> shared
```

- A layer may depend on lower layers and on acyclic peers in the same layer.
- No layer may depend upward.
- `shared` has no layer dependencies at all.
- Compat facades may call env providers; env must not import compat or domain semantics.
- Domain owns meanings such as dtype, array, table, tensor and geometry semantics; interoperability and ecosystem adapters translate to those meanings.
- Cross-layer files are transitional ownership splits, not permanent dependency exceptions. Each physical split must retain a facade at the old import path until all consumers and declarations have migrated.
- No blanket exception is granted for `src/util/`, `src/node/` or `src/web/` legacy prefixes. Module-level inventory decisions override those provisional directory hints.

**Validation status:** the architecture auditor remains report-only, but 99 split-owner edges now have exact per-edge source/target owner selections in `conformance/module-architecture.json`. The auditor validates that each selected owner exists in the module inventory and applies the ordinary dependency-order rules. Three shared-to-env violations were resolved by correcting the `memento` owner to env. Potential split-owner upward/shared edges are adjudicated by source responsibility; no blanket exception is granted. Four layered-to-composition-root edges were eliminated by correctly classifying the four alias/dispatcher sources as layerless roots. The exact-head audit now reports zero unadjudicated ambiguous, upward, shared, invalid or layerless-target edges. Computed loaders and package-import aliases remain separately reviewed. Any retained edge exception must identify source, target, reason, owner, test and removal trigger in the decision record. Unknown edges remain open.

## 4. Migration order and facade/rollback policy

1. **ARCH-MIG-003:** complete provider/package evidence and lifecycle-aware consumer validation.
2. **ARCH-MIG-004:** reconcile this map with exact static dependency edges, public exports/declarations, generated relationships and data/DF/ML contracts; record explicit edge exceptions and per-move rollback.
3. **ARCH-MIG-005 — env:** extract a narrow host-provider seam first; keep Node/Web compatibility entrypoints as facades.
4. **ARCH-MIG-006 — compat:** separate language/platform behavior from host mechanics without changing API names, conditional exports or observable fallbacks.
5. **ARCH-MIG-007 — shared:** move only demonstrably layer-independent helpers; reject any helper with a layer/host dependency.
6. **ARCH-MIG-008 — foundation:** move domain-neutral dtype/storage/types/lifecycle contracts after env/shared roots are established.
7. **ARCH-MIG-009 — domain:** migrate arrays, columns, tables, series, tensors and spatial semantics over foundation contracts.
8. **ARCH-MIG-010 — interoperability:** move codecs and external protocol bridges over canonical domain contracts.
9. **ARCH-MIG-011 — ecosystems:** introduce only evidence-backed ecosystem facades over the preceding contracts.
10. **ARCH-MIG-012–014:** continuously verify CJS/ESM/browser/Node/worker/types, then ratchet architecture enforcement and qualify production.

Every move must:
- Move one coherent module or a tightly coupled pair, never a whole directory.
- Preserve the old path as a thin facade/re-export until consumer and declaration migration is complete.
- Preserve export names, export conditions, default/named export identity where observable, errors, null/missing behavior, memory ownership, timing and fallback semantics.
- Update generated-source mappings and regenerate outputs instead of hand-editing generated companions.
- Add direct new-path, old-path facade and public-consumer tests; run dependency-graph, type/API and exact-head CI checks.
- Include a one-commit revert/rollback path. Do not delete the facade until a separately reviewed compatibility change authorizes it.

## 5. Completed first foundation ownership slice

The first foundation source slice is now present on the shared development lane:

- `src/foundation/primitives/index.cjs` owns the host-neutral value/data primitives (Unit, Option, Result, Variant, ByteSpan, BitSet, Range, Slice, Interval and checked iterator/numeric helpers).
- `src/foundation/dtype.cjs` owns logical dtype metadata, typed-array recognition, promotion and cast policy.
- `src/foundation/storage.cjs` owns NumericStorage, host/shared memory-domain metadata, ownership, mutability, copy/view/clone and transferable descriptors.
- `src/foundation/feature-registry.json` owns immutable declarative capability metadata; generated CJS/ESM views are consumed by the separate runtime loader. The loader and dynamic import table remain outside foundation.
- The eight `src/util` paths remain foundation-owned legacy namespace facades; existing package export targets and declarations are unchanged. They are not classified as the language/platform `compat` layer because they add no Node/Web behavior.
- The CJS implementations for primitives/dtype/storage are canonical under `scripts/generate-esm.cjs`; the capability registry is generated from `src/foundation/feature-registry.json` by `scripts/generate-feature-registry.cjs`. Both generators emit the legacy ESM facades/mirrors. Exact generated-output comparison is byte-for-byte current.
- Focused tests assert CJS/ESM identity and preserve existing ByteSpan, dtype and NumericStorage ownership/copy/transfer behavior.

The module ownership inventory now records 1,017 runtime modules (970 JS/TS, 47 native) across 1,256 tracked `src/` files. The report-only architecture audit passed on PR merge head `03be2d392dfa250860d1aeada88af833101e61f0` (workflow `53284437331`, artifact `18460142178`) with zero upward edges and zero unclassified source files. API accuracy and full Node 18/20/22/24 CI checks remain pending before this layer is closed. Other foundation candidates (compute registry, feature loader, package installer, persistent filesystem and VirtualFS) remain in their current roots pending separate source-level decomposition; no blanket move is implied.

## 6. Open reconciliation gates

- Confirm exact-head static edge legality and classify all upward/shared/cyclic edges; report-only findings are not passes.
- Trace public package exports and type declarations for each candidate move, including CJS/ESM and browser/Node conditions.
- Reconcile generated-source relationships and computed loader/import aliases.
- Record the final per-module owner, move group, old-path facade and rollback target for every physical move.
- Carry unresolved Transformers.js/TensorFlow.js upstream revision provenance and native provider qualification gaps into their actual owners; do not let these findings block unrelated pure-JS moves once they are explicitly assigned.

**No physical source file is moved by this reconciliation document.**


## ARCH-MIG-007 first shared-root extraction

The first source slice moves the generic collections implementation (`ArrayList`, `HashMap`, `HashSet`, `Stack`, `TreeMap`, `TreeSet`) to `src/shared/collections.cjs`, with a generated `src/shared/collections.mjs` companion. The old `src/util/collections.cjs` and generated ESM path remain thin compatibility facades; package exports and declarations are unchanged. The shared implementation has no runtime imports and uses only language built-ins. Direct shared imports and old-path identity are covered by `test/shared/collections.test.mjs`, loaded by the existing utility test runner. Exact-head dependency-graph, architecture, API and full CI qualification remains pending.


### ARCH-MIG-007 second shared-root slice: bytes and object primitives

The shared root now also owns `src/shared/bytes.cjs` and `src/shared/object.cjs`. Both implementations are import-free and use only ECMAScript built-ins: byte-view normalization/concatenation/Base64, and generic object path/pick/omit/mapping/cloning/matching behavior. Their generated ESM companions are produced by `scripts/generate-esm.cjs`.

The public `crossjs/util/bytes` and `crossjs/util/object` CJS/ESM paths remain compatibility facades, and the utility aggregate, package export conditions and public names are unchanged. The shared helpers remain internal physical ownership boundaries; no `crossjs/shared` package namespace or aggregate is introduced. Direct imports, CJS/ESM identity, view offsets, Base64 round trips, object own-property semantics and immutable updates are covered by `test/shared/bytes-object.test.mjs`.
