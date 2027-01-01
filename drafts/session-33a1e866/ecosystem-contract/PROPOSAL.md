# AI-first black-box ecosystem compatibility contract

> Generated from `proposal.json` and `contract.ts`. Status: **provisional-design**. This is a draft, not an accepted architecture decision or compatibility claim.

## Purpose

Give any authorized coding agent a reproducible, evidence-led contract for observing selected upstream ecosystem behavior and implementing compatible CrossJS facades after the layered migration.

## Task specification

**Problem:** CrossJS needs a common machine-readable way to describe upstream observable behavior, layer ownership, implementation approach, evidence, and test coverage without treating an architecture proposal or API name as proof of compatibility.

**Intended outcome:** A versioned TypeScript contract schema and pilot specification usable by agents to gather black-box observations, plan conformance tests, and choose clean-room, licensed-source, or hybrid implementations.

### Affected platforms

- The contract is platform-neutral; each target profile must pin runtime and runtime version, module format, and applicable OS, architecture, and provider.

### Compatibility constraints

- Claims are scoped to an exact upstream version, supported CrossJS platform profile, and explicit in-scope surface.
- CrossJS runtime behavior is authoritative; TypeScript contracts alone do not establish compatibility.
- Preserve CrossJS domain semantics, dependency direction, side-effect-free imports, and the prohibition on external JavaScript production dependencies.
- Observe only lawfully accessible public behavior and reuse source only with verified license permission and provenance.
- Do not copy upstream private implementation details or convert unverified assumptions into compatibility claims.

### Scope

- Describe version- and platform-scoped ecosystem APIs and workflows.
- Assign each component to the normative env, compat, foundation, domain, interoperability, or ecosystems layer, or the layerless shared root.
- Capture reproducible inputs, invocation steps, outcomes, errors, side effects, tolerances, and evidence references.
- Require license permission, provenance, notices, integrity, and architectural-fit evidence for every copied source component.
- Define one small cross-domain pilot workflow to exercise the contract.

### Non-goals

- Move production source directories or establish new package exports.
- Claim compatibility with any ecosystem or release version.
- Copy upstream source or reverse-engineer private implementation details.
- Define one universal API that erases differences among ecosystems.
- Choose production dependencies, native providers, or accelerator policies.

### Acceptance criteria

- [ ] The contract maps upstream API symbols and type references to CrossJS surfaces, and captures behavior, semantics, platform, runtime, interoperability, lifecycle, and performance claims separately.
- [ ] Every compatibility claim can link to evidence and reproducible conformance cases.
- [ ] A dependency-free runtime validator checks profile references, status-specific evidence, layer direction, same-layer acyclicity, and source-reuse provenance.
- [ ] Behavioral evidence is scoped to the pinned upstream version and a declared runtime/platform profile; supported API mappings identify both CrossJS runtime and type surfaces.
- [ ] The declared claim source class agrees with at least one referenced evidence kind.
- [ ] Layer dependency direction is explicit; same-layer acyclicity and semantic ownership are delegated to validators.
- [ ] Source reuse is tracked per implementation component and requires license, provenance, notices, integrity, and layer-fit evidence.
- [ ] The pilot includes exact target versions, platforms, fixtures, and comparison policies before implementation begins.
- [ ] The generated Markdown is reproducible from this JSON record and contract.ts.

### Test plan

- Run focused deterministic tests for proposal validation, generated Markdown freshness, and positive and negative schema constraints.
- Exercise the runtime profile validator with valid profiles and invalid claim evidence, version/platform scope, API/type traceability, layer dependency graphs, and source-reuse records.
- Parse the machine-readable JSON and execute or typecheck the TypeScript contract with the repository-pinned TypeScript compiler when available and authorized.
- Before promoting any target claim, add pinned reference runs, CrossJS runtime tests, differential fixtures, and positive and negative TypeScript contract fixtures as applicable.

**Risk:** medium.

**Public API impact:** None. This is a draft research and conformance artifact, not a package API or published declaration.

**Migration/release impact:** Deferred until the shared architecture and documentation migrations complete and a maintainer accepts the contract.

## Layer ownership

| Layer | Order | Owns | Examples |
|---|---:|---|---|
| `env` | 0 | runtime; os; cpu; gpu; native providers; loading and dispatch | Node; browser; WebGPU; WASM SIMD; CUDA; native binaries |
| `compat` | 1 | language builtins; language standard libraries; platform APIs | ECMAScript; Node APIs; Web APIs; Python language APIs; C++ standard library |
| `foundation` | 2 | types; errors; dtype; memory; storage; collections; lifecycle; capability contracts | typed storage; resource ownership; shared capability descriptors |
| `domain` | 3 | CrossJS canonical models and semantics | arrays; tables; tensors; geometry; CRS; spatial operations |
| `interoperability` | 4 | formats; bridges; external runtime and service adapters | GeoJSON; Arrow; ONNX; Parquet; service clients |
| `ecosystems` | 5 | selected upstream public APIs and user workflows | NumPy; GeoPandas; Shapely; pyproj; PyTorch; Luciad SDKs |
| `shared` | — | layerless generic helpers | May be imported by any layer and may import no layer. |

### Dependency rules

- A layer may depend only on lower-numbered layers and explicitly acyclic same-layer components.
- No component may depend upward.
- shared is layerless, may be imported by all layers, and imports no layer.
- A format, runtime provider, service bridge, and ecosystem API are different architectural kinds.

### Ownership examples

- **CrossJS array shape, strides, dtype and missing-value meaning:** owner — domain; support — foundation.
- **RFC 7946 GeoJSON encoding and decoding:** owner — interoperability; support — domain.
- **GeoPandas API and workflow compatibility:** owner — ecosystems; support — domain and interoperability.
- **WebGPU or CUDA device lifecycle and provider dispatch:** owner — env; support — foundation contracts, domain operation semantics.
- **LuciadFusion server API facade versus a client for Fusion-published services:** owner — ecosystems for a reproduced SDK API; interoperability for a service client; support — domain and lower layers.

## Ecosystem targets in scope

### node-rapids / RAPIDS.ai for Node.js

- **Layer/status:** `ecosystems` / `candidate`
- **Priority assessment:** High research priority because its documented data-frame, machine-learning, graph, and geospatial surfaces overlap strongly with CrossJS goals. Implementation priority is conditional: treat its CUDA-backed path as an optional accelerator/provider, not as the portable base implementation.
- **Repository:** https://github.com/rapidsai/node
- **API reference:** https://rapidsai.github.io/node/
- **Research snapshot:** 2027-01-01
- **Source commit:** [`bbf91961c9f074dceb8974d3f890443ed2c05f81`](https://github.com/rapidsai/node/commit/bbf91961c9f074dceb8974d3f890443ed2c05f81) (2026-09-10T18:48:07Z)

Research references:

- [repository](https://github.com/rapidsai/node)
- [apiReference](https://rapidsai.github.io/node/)
- [readme](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/README.md)
- [bindingsInventory](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/BINDINGS.md)
- [usageGuide](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/USAGE.md)
- [license](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/LICENSE)
- [package manifest](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/modules/cudf/package.json)
- [package manifest](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/modules/cuml/package.json)
- [package manifest](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/modules/cugraph/package.json)
- [package manifest](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/modules/cuspatial/package.json)
- [package manifest](https://github.com/rapidsai/node/blob/bbf91961c9f074dceb8974d3f890443ed2c05f81/modules/rmm/package.json)

- The upstream README describes node-rapids as Node.js native addons for GPU-accelerated data science and ETL on Linux and WSL2.
- The README lists @rapidsai/rmm, @rapidsai/cudf, @rapidsai/cuml, @rapidsai/cugraph, and @rapidsai/cuspatial, plus CUDA, GLFW, and WebGL bindings.
- The README identifies Node-API through node-addon-api and documents Node/Electron use without recompilation for the ABI-stable addon boundary.
- The project is TypeScript/JavaScript at its public package layer, but its package build scripts compile C++ native addons; it is not a pure-JavaScript implementation.
- USAGE.md says pre-packaged builds are distributed through public Docker images and documents CUDA, Node, and Ubuntu versioned runtime images.
- At the pinned repository commit, the inspected @rapidsai/rmm, @rapidsai/cudf, @rapidsai/cuml, @rapidsai/cugraph, and @rapidsai/cuspatial package manifests report version 26.4.0 and Apache-2.0; this does not establish licensing for every file or transitive dependency.
- The inspected @rapidsai/cudf manifest uses @rapidsai/cuda, @rapidsai/rmm, and apache-arrow as runtime dependencies, and runs native-module installation; a JavaScript port alone would not reproduce its runtime.
- BINDINGS.md is a concrete partial-coverage inventory, not evidence of full upstream API parity.

**Provisional priority scores (0-1, where 1 is the highest relative priority; confidence: low):** Interim task-selection signal only; not comparable to the strategy's full ecosystem ranking until the same evidence rubric is applied across candidates.

| Milestone signal | Score | Rationale |
|---|---:|---|
| `research-profile` | 0.90 | High cross-domain overlap and a pinned, inspectable Node binding inventory make a scoped compatibility profile valuable soon. |
| `public-api-compatibility` | 0.65 | Useful existing APIs, but binding coverage is selective and needs individual contracts and conformance evidence. |
| `licensed-source-reuse` | 0.50 | TypeScript/JavaScript wrappers and Apache-2.0 package metadata are promising, while file-level licensing, generated status, and dependency boundaries remain unaudited. |
| `native-provider-adoption` | 0.40 | CUDA-backed native execution can accelerate selected workloads but increases deployment constraints and cannot replace portable base behavior. |

**Overlap conclusion:** RAPIDS aligns strongly with CrossJS capability goals at the domain level. The public Node bindings are a selective compatibility surface, and native GPU execution is a provider concern. Prioritize a versioned API/profile and interoperability study before estimating port volume or claiming that much code can be reused.

Binding inventory observations:

- **cuDF:** The inventory marks many numeric Series operations, while many DataFrame operations are left blank and GroupBy shows only nth as marked in its table. Good surface and implementation-pattern overlap, but substantial dataframe/groupby contract work remains; verify each operation and overload.
- **cuSpatial:** The inventory marks a subset including polygon/polyline bounding boxes, quadtree construction, quadtree/bounding-box intersection, points-in-polygons, and nearest-polyline operations; several listed operations remain blank. Strong GIS/spatial overlap and a useful targeted compatibility profile, not full cuSpatial parity.
- **cuML:** The inspected inventory marks UMAP fit/transform/refine variants and trustworthiness functions; most other listed clustering, dimensionality-reduction, and model APIs are blank. Useful ML API reference with a narrow confirmed Node binding subset in this inventory.
- **cuGraph:** The inventory lists many graph APIs but shows only a small marked subset in the inspected table, including node and edge counts. High CrossJS domain overlap, but the inspected Node binding table does not establish broad cuGraph API coverage.

| Public surface | Package | Scope | CrossJS layer | Lower-layer ownership |
|---|---|---|---|---|
| `rapidsai-rmm` | `@rapidsai/rmm` | GPU memory/resource manager API workflows | `ecosystems` | `env`, `foundation` |
| `rapidsai-cudf` | `@rapidsai/cudf` | GPU DataFrame and Series APIs, type/null behavior, operations, and Arrow boundaries | `ecosystems` | `foundation`, `domain`, `interoperability`, `env` |
| `rapidsai-cuml` | `@rapidsai/cuml` | selected GPU machine-learning APIs | `ecosystems` | `domain`, `env` |
| `rapidsai-cugraph` | `@rapidsai/cugraph` | selected GPU graph analytics APIs | `ecosystems` | `domain`, `env` |
| `rapidsai-cuspatial` | `@rapidsai/cuspatial` | selected GPU spatial and spatiotemporal analytics APIs | `ecosystems` | `domain`, `interoperability`, `env` |

Related bindings:

- `@rapidsai/cuda`: public facade in `ecosystems`; provider ownership in `env` — CUDA runtime binding/provider boundary.
- `@rapidsai/glfw`: public facade in `ecosystems`; provider ownership in `env` — Native window and OpenGL context integration.
- `@rapidsai/webgl`: public facade in `ecosystems`; provider ownership in `env` — WebGL2-style surface backed by native OpenGL ES.

CrossJS overlap:

- DataFrame/Series, columnar types, nulls, and table operations
- GPU memory, resource lifetime, and execution-provider capability contracts
- Machine-learning algorithms and inference
- Graph analytics
- Geometry, spatial joins, point-in-polygon and spatiotemporal processing
- Arrow and other data interchange boundaries
- GPU visualization and rendering integration

Repository license identified in the checked metadata: `Apache-2.0`. This is not a blanket file-level reuse clearance.

Reuse potential and cautions:

- Potentially high for isolated TypeScript/JavaScript API facades, type declarations, and independently licensed test fixtures after per-file and dependency review.
- A repository-level Apache-2.0 license does not establish the license or provenance of every file, generated artifact, bundled native dependency, or third-party component.
- Copying wrapper code does not remove its native CUDA/RAPIDS dependencies or make those dependencies portable.
- The sampled @rapidsai/cudf manifest has runtime dependencies on @rapidsai/cuda, @rapidsai/rmm, and apache-arrow; inspect every package graph and source boundary before selecting reusable units.
- The Node-API addon and CUDA-specific mechanisms are provider implementations, not portable CrossJS domain semantics.

Required before copying source:

- Pin an exact upstream commit and package version for each copied unit.
- Review file-level license, notices, provenance, generated status, transitive dependencies, and patent/redistribution terms.
- Internalize any reused JavaScript/TypeScript production code; do not retain external JavaScript runtime dependencies.
- Keep CUDA/RAPIDS native providers optional and implement/retain complete pure-JavaScript fallback behavior for each promised operation.
- Preserve CrossJS-owned semantics and map upstream workflows at L5; place native provider mechanics in env.

**Pilot disposition:** Do not add GPU execution to the initial deterministic CPU vector-to-inference pilot. Add a later optional RAPIDS comparison/provider slice only after CPU behavior, conversion costs, absence behavior, and fallback semantics are tested.

### Next executable slice

**Pinned cuDF public API and Arrow interchange research slice** (proposed)

Define and test the smallest evidence-led cuDF-compatible slice without introducing a CUDA dependency or converting RAPIDS native behavior into CrossJS semantics.

Scope:

- Series construction from JSON and Arrow fixtures
- cast
- head
- dropNulls
- nansToNulls
- isNull
- sortValues
- DataFrame construction
- drop
- head
- toArrow
- toCSV
- toParquet
- explicit null, NaN, ordering, dtype, copy, and resource-lifetime observations

Non-goals:

- CUDA execution
- RMM allocation implementation
- cuML and cuGraph operations
- cuSpatial geometry operations
- full cuDF API parity
- using @rapidsai packages as mandatory production dependencies

Dependency order:

1. foundation memory/dtype/null contracts
2. domain table/series semantics
3. interoperability Arrow and optional Parquet/CSV boundaries
4. ecosystems RAPIDS profile mapping
5. env optional CUDA/RAPIDS provider only after pure-JavaScript semantics pass

Acceptance criteria:

- [ ] Exact package and repository commits are pinned.
- [ ] Every scoped operation has public-symbol and CrossJS-surface mappings.
- [ ] Ordinary, null, NaN, empty, duplicate, ordering, and invalid-input fixtures exist.
- [ ] Upstream behavior is observed only through documented public calls or installed reference runs.
- [ ] CrossJS conformance is implemented against lower-layer contracts before provider selection.
- [ ] Copy, allocation, transfer, and mutation effects are documented separately.
- [ ] A CPU-only fallback remains complete for every accepted public slice.
- [ ] No source reuse claim is promoted without per-file license, provenance, notice, and digest evidence.

Expected artifacts:

- profile JSON with exact cuDF package and commit
- API mapping table
- deterministic fixtures and digests
- positive and negative TypeScript contract fixtures
- Node/runtime conformance tests
- CJS/ESM and browser suitability matrix
- benchmark plan with conversion, copy, transfer, and fallback costs
- known differences and unsupported operations

## Claim and verification vocabulary

- `MUST_MATCH`: Required observable behavior for the named target version and declared platform subset.
- `DOCUMENTED_DIFFERENCE`: Intentional, visible behavior divergence with rationale and migration impact.
- `CROSSJS_EXTENSION`: Additional CrossJS behavior that is not attributed to the upstream target.
- `UNSUPPORTED`: Explicitly outside the claimed implementation scope.
- `UNVERIFIED`: No adequate evidence yet; never treat as passing.

Claim source classes: `official-documentation`, `upstream-source-observation`, `differential-experiment`, `independent-fixture`, `crossjs-design-decision`.

Verification states: `not-tested`, `reference-observed`, `crossjs-tested`, `differentially-verified`, `blocked`.

## Evidence and black-box observation protocol

Record these fields for each observation:

- target name and exact version
- runtime, OS/architecture where relevant, module format, and provider
- fixture identity and content digest
- operation sequence and exact input
- raw return or error and observable effects
- capture date and repeatable procedure
- comparison policy, including numeric tolerances where applicable

Evidence kinds: `official-doc`, `black-box-run`, `reference-fixture`, `crossjs-test`, `design-decision`, `source-review`, `license-review`, `benchmark`.

- Capture only public and lawfully accessible behavior.
- Do not copy proprietary documentation prose, private source, internal structures, or protected implementation details into fixtures.
- Keep opaque values as summaries plus references to permitted artifacts.
- Distinguish official documentation claims, observed behavior, inferred behavior, and unverified assumptions.
- An upstream package may be a differential oracle without becoming a CrossJS production dependency.

## Source reuse and implementation selection

- **clean-room:** Reproduce public observable behavior without copying implementation expression.
- **licensed-source:** Reuse only specifically identified source components after verifying permission for the intended use and redistribution.
- **hybrid:** Use licensed source for listed components and clean-room implementations for the remaining components.

Reuse requirements:

- Record upstream project and exact version or commit.
- Identify source and copied paths at component granularity.
- Record license identifier and license-review evidence that permits intended use and redistribution.
- Record provenance and preserve required notices.
- Record integrity digest for reused source and copied result.
- Explain why the code fits the owning layer, public contract, supported platforms, interoperability requirements, and performance goals.
- Rework or reject reuse when license permission, provenance, layer fit, or maintenance/security posture is uncertain.

Implementation mode is selected at this granularity: Choose implementation mode per component or source unit, not for an entire ecosystem by default.

Selection factors:

- observable correctness
- cross-component interoperability
- platform coverage
- performance including conversion, copy, transfer, setup, and synchronization costs
- license and provenance
- security and supply-chain risk
- maintenance and AI-agent auditability

## Pilot: vector-to-inference

1. Load a small GeoJSON FeatureCollection and retain stable feature IDs and source order.
2. Declare source CRS explicitly, transform to an explicitly selected analysis CRS, and spatially filter features.
3. Build a numerically ordered feature matrix with explicit dtype and null/missing/NaN policy.
4. Pass the matrix through a deterministic CPU inference boundary.
5. Attach results to their original feature IDs without losing geometry or CRS metadata.

| Target | Layer | Contract slice |
|---|---|---|
| `geopandas` | `ecosystems` | GeoDataFrame/GeoSeries selection and CRS workflows |
| `shapely` | `ecosystems` | geometry predicates and boundary behavior |
| `pyproj` | `ecosystems` | CRS and coordinate transformation API behavior |
| `numpy` | `ecosystems` | array shape, dtype, order, and copy/layout boundary |
| `pytorch` | `ecosystems` | deterministic inference input/output convention only; no training API scope |
| `geojson-rfc7946` | `interoperability` | feature interchange, CRS and coordinate encoding |
| `apache-arrow` | `interoperability` | optional tabular interchange boundary, not a library-API parity target |

Initial black-box cases:

- ordinary transform and point-in-polygon filtering
- invalid or missing CRS
- axis order and unit interpretation
- boundary-touching geometry
- empty selection
- duplicate or missing feature IDs
- null, undefined/missing, NaN and infinity in feature fields
- feature order and numeric column order
- dtype, shape, strides, offset and copy/alias behavior
- inference batch dimension and result-to-feature mapping
- model output length or shape mismatch
- observable errors, mutation and resource cleanup

Comparison policy:

- Compare IDs, ordering, schema and declared exact semantics exactly.
- Use explicit absolute and relative tolerances only for numeric computations where the contract permits them.
- Keep geometric tolerance, CRS transformation tolerance, and model-output tolerance separate.
- Use a deterministic CPU model or stub before adding accelerator providers.

Deferred pilot scope:

- raster input
- GPU execution
- model training
- distributed execution
- full upstream API compatibility

## Agent implementation protocol

1. Pin upstream versions and platform baselines before making compatibility claims.
2. Inventory public symbols and workflows from permitted official documentation.
3. Create small reproducible black-box cases before implementation.
4. Capture both ordinary and failure behavior, including ordering, mutation, errors, lifecycle, and memory effects.
5. Map each external operation to a CrossJS semantic owner and explicit layer boundary.
6. Choose clean-room, licensed-source, or hybrid approach per implementation unit using the documented evidence and fit factors.
7. Implement against CrossJS-owned lower-layer contracts without mandatory external JavaScript runtime dependencies.
8. Run the same fixtures against the reference and CrossJS implementation; record platform/version/tolerance differences.
9. Do not promote UNVERIFIED or merely compiled declarations to compatibility claims.
10. Update the eventual canonical documentation registry and generated Markdown only after this draft is reconciled with the completed migration.

## Draft TypeScript contract

The type file is the machine-readable contract shape; this generated section is a review aid. Compile-time structure does not prove runtime behavior, legal permission, or ecosystem compatibility.

```ts
export type LayerId =
  | 'env'
  | 'compat'
  | 'foundation'
  | 'domain'
  | 'interoperability'
  | 'ecosystems';

export type LowerLayerMap = {
  env: never;
  compat: 'env';
  foundation: 'env' | 'compat';
  domain: 'env' | 'compat' | 'foundation';
  interoperability: 'env' | 'compat' | 'foundation' | 'domain';
  ecosystems:
    | 'env'
    | 'compat'
    | 'foundation'
    | 'domain'
    | 'interoperability';
};

export type NonEmpty<T> = readonly [T, ...T[]];

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type LayerContract = {
  [L in LayerId]: {
    owner: L;
    dependsOn: readonly LowerLayerMap[L][];
    sameLayerDependencies: readonly string[];
    usesShared: boolean;
  };
}[LayerId] | {
  owner: 'shared';
  dependsOn: readonly [];
  sameLayerDependencies: readonly [];
  usesShared: false;
};

export type ClaimStatus =
  | 'MUST_MATCH'
  | 'DOCUMENTED_DIFFERENCE'
  | 'CROSSJS_EXTENSION'
  | 'UNSUPPORTED'
  | 'UNVERIFIED';

export type ClaimSourceClass =
  | 'official-documentation'
  | 'upstream-source-observation'
  | 'differential-experiment'
  | 'independent-fixture'
  | 'crossjs-design-decision';

export type ClaimVerification =
  | 'not-tested'
  | 'reference-observed'
  | 'crossjs-tested'
  | 'differentially-verified'
  | 'blocked';

export type CompatibilityProfileStatus =
  | 'candidate'
  | 'draft'
  | 'implemented-subset'
  | 'deferred';

export type TargetKind =
  | 'library-api'
  | 'framework-api'
  | 'service-api';

export interface EcosystemProfile {
  schemaVersion: 1;
  id: string;
  name: string;
  kind: TargetKind;
  upstream: {
    homepage: string;
    apiReference: string;
    repository?: string;
  };
  baseline: {
    version: string;
    capturedAt: string;
    versionPolicy: string;
  };
  status: CompatibilityProfileStatus;
  scope: {
    included: NonEmpty<string>;
    excluded: readonly string[];
  };
  platforms: NonEmpty<PlatformProfile>;
  components: NonEmpty<ComponentContract>;
  claims: readonly BehaviorClaim[];
  implementation: ImplementationPlan;
}

export interface PlatformProfile {
  runtime: 'node' | 'browser' | 'worker' | 'native' | 'other';
  runtimeVersion: string;
  moduleFormat: 'cjs' | 'esm' | 'both' | 'not-applicable';
  os?: string;
  architecture?: string;
  provider?: string;
}

export interface ComponentContract {
  id: string;
  externalSurface: string;
  crossjsSurface?: string;
  layer: LayerContract;
  semanticOwner: string;
  boundary:
    | 'direct-facade'
    | 'adapter'
    | 'composition'
    | 'format-bridge';
  apiMappings?: readonly ApiMapping[];
  conversionCosts: readonly (
    | 'copy'
    | 'transfer'
    | 'materialize'
    | 'precision-loss'
  )[];
}

interface ApiMappingBase {
  upstreamSymbol: string;
  upstreamTypeReference: string;
  claimIds: NonEmpty<string>;
  conformanceCaseIds: NonEmpty<string>;
}

export type ApiMapping =
  | (ApiMappingBase & {
      mapping:
        | 'direct-facade'
        | 'adapter'
        | 'wrapper'
        | 'composition'
        | 'format-bridge';
      crossjsSymbol: string;
      crossjsTypeReference: string;
    })
  | (ApiMappingBase & {
      mapping: 'unsupported';
      reason: string;
    });

interface BehaviorClaimBase {
  id: string;
  topic:
    | 'api'
    | 'behavior'
    | 'semantics'
    | 'interoperability'
    | 'platform'
    | 'runtime'
    | 'lifecycle'
    | 'performance';
  statement: string;
  ownerComponent: string;
}

type ClaimObservationEvidence =
  | {
      verification: 'not-tested' | 'blocked';
      evidence: readonly EvidenceRef[];
      cases: readonly ConformanceCase[];
    }
  | {
      verification: 'reference-observed' | 'crossjs-tested' | 'differentially-verified';
      evidence: NonEmpty<EvidenceRef>;
      cases: NonEmpty<ConformanceCase>;
    };

export type BehaviorClaim =
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'MUST_MATCH';
      sourceClass: ClaimSourceClass;
    })
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'DOCUMENTED_DIFFERENCE';
      sourceClass: ClaimSourceClass;
      knownDifferences: NonEmpty<string>;
    })
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'CROSSJS_EXTENSION';
      sourceClass: 'crossjs-design-decision';
    })
  | (BehaviorClaimBase & ClaimObservationEvidence & {
      status: 'UNSUPPORTED';
      sourceClass: ClaimSourceClass;
    })
  | (BehaviorClaimBase & {
      status: 'UNVERIFIED';
      sourceClass: ClaimSourceClass;
      verification: 'not-tested' | 'blocked';
      evidence: readonly EvidenceRef[];
      cases: readonly ConformanceCase[];
    });

export interface ConformanceCase {
  id: string;
  purpose: string;
  inputs: NonEmpty<FixtureRef>;
  calls: NonEmpty<InvocationStep>;
  expected: Observation;
  comparison: ComparisonPolicy;
}

export type InvocationStep =
  | {
      kind: 'construct';
      target: string;
      args: readonly CapturedValue[];
    }
  | {
      kind: 'call';
      target: string;
      member: string;
      args: readonly CapturedValue[];
      options?: Readonly<Record<string, CapturedValue>>;
    }
  | { kind: 'await'; target: string }
  | { kind: 'iterate'; target: string; limit?: number }
  | { kind: 'dispose'; target: string };

export type Observation =
  | {
      kind: 'return';
      value: CapturedValue;
      effects: readonly ObservableEffect[];
    }
  | {
      kind: 'throw';
      error: ErrorObservation;
      effects: readonly ObservableEffect[];
    };

export type CapturedValue =
  | { kind: 'json'; value: JsonValue }
  | { kind: 'fixture'; fixture: FixtureRef }
  | {
      kind: 'array';
      dtype: string;
      shape: readonly number[];
      strides?: readonly number[];
      offset?: number;
      values: FixtureRef;
    }
  | {
      kind: 'opaque';
      summary: string;
      evidence: EvidenceRef;
    };

export type ComparisonPolicy =
  | { kind: 'exact' }
  | {
      kind: 'numeric';
      absoluteTolerance: number;
      relativeTolerance: number;
    }
  | { kind: 'unordered'; stableKey: string }
  | { kind: 'custom'; checker: string; rationale: string };

export interface ObservableEffect {
  kind:
    | 'mutation'
    | 'ordering'
    | 'allocation'
    | 'copy'
    | 'transfer'
    | 'resource'
    | 'io'
    | 'warning';
  description: string;
  resultingFixture?: FixtureRef;
}

export interface ErrorObservation {
  name?: string;
  code?: string;
  messagePattern?: string;
  observableFields?: Readonly<Record<string, JsonValue>>;
}

export interface FixtureRef {
  id: string;
  uri: string;
  mediaType: string;
  digest: `sha256:${string}`;
}

export interface EvidenceRef {
  kind:
    | 'official-doc'
    | 'black-box-run'
    | 'reference-fixture'
    | 'crossjs-test'
    | 'design-decision'
    | 'source-review'
    | 'license-review'
    | 'benchmark';
  uri: string;
  observedAt: string;
  targetVersion: string;
  platform: PlatformProfile;
  reproduction: string;
  digest?: `sha256:${string}`;
}

export interface ReusedSource {
  upstream: string;
  versionOrCommit: string;
  sourceFiles: NonEmpty<string>;
  copiedFiles: NonEmpty<string>;
  licenseId: string;
  licenseEvidence: EvidenceRef;
  provenanceEvidence: EvidenceRef;
  noticeFiles: NonEmpty<string>;
  integrity: {
    source: `sha256:${string}`;
    copiedResult: `sha256:${string}`;
  };
  architecturalFit: string;
  layer: LayerId;
}

export type ImplementationPlan =
  | { mode: 'clean-room'; rationale: string }
  | {
      mode: 'licensed-source';
      reused: NonEmpty<ReusedSource>;
      rationale: string;
    }
  | {
      mode: 'hybrid';
      reused: NonEmpty<ReusedSource>;
      cleanRoomComponents: NonEmpty<string>;
      rationale: string;
    };
```

## Draft runtime profile validator

The dependency-free validator in `profile-validation.mjs` checks runtime profile records against the draft invariants. Its tests are executable examples, not a substitute for target-specific conformance evidence.

```js
const layers = ['env', 'compat', 'foundation', 'domain', 'interoperability', 'ecosystems'];
const verificationStates = [
  'not-tested',
  'reference-observed',
  'crossjs-tested',
  'differentially-verified',
  'blocked'
];
const claimStatuses = [
  'MUST_MATCH',
  'DOCUMENTED_DIFFERENCE',
  'CROSSJS_EXTENSION',
  'UNSUPPORTED',
  'UNVERIFIED'
];
const sourceClasses = [
  'official-documentation',
  'upstream-source-observation',
  'differential-experiment',
  'independent-fixture',
  'crossjs-design-decision'
];
const evidenceForSourceClass = {
  'official-documentation': 'official-doc',
  'upstream-source-observation': 'source-review',
  'differential-experiment': 'black-box-run',
  'independent-fixture': 'reference-fixture',
  'crossjs-design-decision': 'design-decision'
};

function requireRecord(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${path} must be an object`);
  }
}

function requireText(value, path) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${path} must be a non-empty string`);
  }
}

function requireNonEmptyArray(value, path) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${path} must be a non-empty array`);
  }
}

function requireTextArray(value, path) {
  requireNonEmptyArray(value, path);
  value.forEach((item, index) => requireText(item, `${path}[${index}]`));
}

function validatePlatform(platform, path) {
  requireRecord(platform, path);
  requireText(platform.runtimeVersion, `${path}.runtimeVersion`);
  if (!['node', 'browser', 'worker', 'native', 'other'].includes(platform.runtime)) {
    throw new Error(`${path}.runtime is not supported`);
  }
  if (!['cjs', 'esm', 'both', 'not-applicable'].includes(platform.moduleFormat)) {
    throw new Error(`${path}.moduleFormat is not supported`);
  }
}

function validateFixture(fixture, path) {
  requireRecord(fixture, path);
  requireText(fixture.id, `${path}.id`);
  requireText(fixture.uri, `${path}.uri`);
  requireText(fixture.mediaType, `${path}.mediaType`);
  if (typeof fixture.digest !== 'string' || !/^sha256:[a-f\d]{64}$/i.test(fixture.digest)) {
    throw new Error(`${path}.digest must be a SHA-256 digest`);
  }
}

function requireUniqueIds(items, path) {
  const ids = new Set();
  for (const [index, item] of items.entries()) {
    requireRecord(item, `${path}[${index}]`);
    requireText(item.id, `${path}[${index}].id`);
    if (ids.has(item.id)) throw new Error(`${path} contains duplicate id: ${item.id}`);
    ids.add(item.id);
  }
  return ids;
}

function validateEvidence(evidence, path) {
  requireRecord(evidence, path);
  requireText(evidence.uri, `${path}.uri`);
  requireText(evidence.observedAt, `${path}.observedAt`);
  requireText(evidence.targetVersion, `${path}.targetVersion`);
  requireText(evidence.reproduction, `${path}.reproduction`);
  if (!['official-doc', 'black-box-run', 'reference-fixture', 'crossjs-test',
    'design-decision', 'source-review', 'license-review', 'benchmark'].includes(evidence.kind)) {
    throw new Error(`${path}.kind is not a supported evidence kind`);
  }
  validatePlatform(evidence.platform, `${path}.platform`);
  if (
    evidence.digest !== undefined &&
    (typeof evidence.digest !== 'string' || !/^sha256:[a-f\d]{64}$/i.test(evidence.digest))
  ) {
    throw new Error(`${path}.digest must be a SHA-256 digest`);
  }
}

function samePlatform(left, right) {
  return ['runtime', 'runtimeVersion', 'moduleFormat', 'os', 'architecture', 'provider']
    .every(key => left[key] === right[key]);
}

function validateProfileEvidenceScope(evidence, path, profile) {
  if (!['black-box-run', 'reference-fixture', 'crossjs-test', 'benchmark'].includes(evidence.kind)) {
    return;
  }
  if (evidence.targetVersion !== profile.baseline.version) {
    throw new Error(`${path}.targetVersion does not match the pinned profile baseline`);
  }
  if (!profile.platforms.some(platform => samePlatform(platform, evidence.platform))) {
    throw new Error(`${path}.platform is outside the profile platform matrix`);
  }
}

function validateJsonValue(value, path) {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  ) {
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => validateJsonValue(item, `${path}[${index}]`));
    return;
  }
  requireRecord(value, path);
  for (const [key, item] of Object.entries(value)) {
    validateJsonValue(item, `${path}.${key}`);
  }
}

function validateCapturedValue(value, path, profile) {
  requireRecord(value, path);
  if (value.kind === 'json') {
    validateJsonValue(value.value, `${path}.value`);
  } else if (value.kind === 'fixture') {
    validateFixture(value.fixture, `${path}.fixture`);
  } else if (value.kind === 'array') {
    requireText(value.dtype, `${path}.dtype`);
    if (!Array.isArray(value.shape) || value.shape.some(dimension => !Number.isInteger(dimension) || dimension < 0)) {
      throw new Error(`${path}.shape must contain non-negative integers`);
    }
    if (
      value.strides !== undefined &&
      (!Array.isArray(value.strides) || value.strides.some(stride => !Number.isInteger(stride)))
    ) {
      throw new Error(`${path}.strides must contain integers`);
    }
    if (value.offset !== undefined && (!Number.isInteger(value.offset) || value.offset < 0)) {
      throw new Error(`${path}.offset must be a non-negative integer`);
    }
    validateFixture(value.values, `${path}.values`);
  } else if (value.kind === 'opaque') {
    requireText(value.summary, `${path}.summary`);
    validateEvidence(value.evidence, `${path}.evidence`);
    validateProfileEvidenceScope(value.evidence, `${path}.evidence`, profile);
  } else {
    throw new Error(`${path}.kind is not a supported captured value`);
  }
}

function validateErrorObservation(error, path) {
  requireRecord(error, path);
  for (const field of ['name', 'code', 'messagePattern']) {
    if (error[field] !== undefined) requireText(error[field], `${path}.${field}`);
  }
  if (error.observableFields !== undefined) {
    requireRecord(error.observableFields, `${path}.observableFields`);
    for (const [key, value] of Object.entries(error.observableFields)) {
      validateJsonValue(value, `${path}.observableFields.${key}`);
    }
  }
}

function validateObservableEffect(effect, path) {
  requireRecord(effect, path);
  if (!['mutation', 'ordering', 'allocation', 'copy', 'transfer', 'resource', 'io', 'warning'].includes(effect.kind)) {
    throw new Error(`${path}.kind is not a supported observable effect`);
  }
  requireText(effect.description, `${path}.description`);
  if (effect.resultingFixture !== undefined) {
    validateFixture(effect.resultingFixture, `${path}.resultingFixture`);
  }
}

function validateInvocation(step, path, profile) {
  requireRecord(step, path);
  if (!['construct', 'call', 'await', 'iterate', 'dispose'].includes(step.kind)) {
    throw new Error(`${path}.kind is not a supported invocation step`);
  }
  requireText(step.target, `${path}.target`);
  if (step.kind === 'construct' || step.kind === 'call') {
    if (step.kind === 'call') requireText(step.member, `${path}.member`);
    if (!Array.isArray(step.args)) throw new Error(`${path}.args must be an array`);
    step.args.forEach((value, index) => validateCapturedValue(value, `${path}.args[${index}]`, profile));
    if (step.options !== undefined) {
      requireRecord(step.options, `${path}.options`);
      for (const [key, value] of Object.entries(step.options)) {
        validateCapturedValue(value, `${path}.options.${key}`, profile);
      }
    }
  }
  if (step.kind === 'iterate' && step.limit !== undefined && (!Number.isInteger(step.limit) || step.limit < 0)) {
    throw new Error(`${path}.limit must be a non-negative integer`);
  }
}

function validateCase(testCase, path, caseIds, profile) {
  requireRecord(testCase, path);
  requireText(testCase.id, `${path}.id`);
  if (caseIds.has(testCase.id)) throw new Error(`Duplicate conformance case id: ${testCase.id}`);
  requireText(testCase.purpose, `${path}.purpose`);
  requireNonEmptyArray(testCase.inputs, `${path}.inputs`);
  testCase.inputs.forEach((fixture, index) => validateFixture(fixture, `${path}.inputs[${index}]`));
  requireNonEmptyArray(testCase.calls, `${path}.calls`);
  testCase.calls.forEach((step, index) =>
    validateInvocation(step, `${path}.calls[${index}]`, profile)
  );
  requireRecord(testCase.expected, `${path}.expected`);
  if (!['return', 'throw'].includes(testCase.expected.kind)) {
    throw new Error(`${path}.expected.kind must be return or throw`);
  }
  if (!Array.isArray(testCase.expected.effects)) {
    throw new Error(`${path}.expected.effects must be an array`);
  }
  if (testCase.expected.kind === 'return') {
    if (!Object.hasOwn(testCase.expected, 'value')) {
      throw new Error(`${path}.expected.value is required for return observations`);
    }
    validateCapturedValue(testCase.expected.value, `${path}.expected.value`, profile);
  } else {
    if (!Object.hasOwn(testCase.expected, 'error')) {
      throw new Error(`${path}.expected.error is required for throw observations`);
    }
    validateErrorObservation(testCase.expected.error, `${path}.expected.error`);
  }
  testCase.expected.effects.forEach((effect, index) =>
    validateObservableEffect(effect, `${path}.expected.effects[${index}]`)
  );
  requireRecord(testCase.comparison, `${path}.comparison`);
  caseIds.add(testCase.id);

  if (testCase.comparison.kind === 'numeric') {
    for (const tolerance of ['absoluteTolerance', 'relativeTolerance']) {
      if (!Number.isFinite(testCase.comparison[tolerance]) || testCase.comparison[tolerance] < 0) {
        throw new Error(`${path}.comparison.${tolerance} must be a finite non-negative number`);
      }
    }
  } else if (testCase.comparison.kind === 'unordered') {
    requireText(testCase.comparison.stableKey, `${path}.comparison.stableKey`);
  } else if (testCase.comparison.kind === 'custom') {
    requireText(testCase.comparison.checker, `${path}.comparison.checker`);
    requireText(testCase.comparison.rationale, `${path}.comparison.rationale`);
  } else if (testCase.comparison.kind !== 'exact') {
    throw new Error(`${path}.comparison.kind is not supported`);
  }
}

function validateClaim(claim, path, componentIds, caseIds, profile) {
  requireRecord(claim, path);
  requireText(claim.statement, `${path}.statement`);
  if (!claimStatuses.includes(claim.status)) throw new Error(`${path}.status is not supported`);
  if (!verificationStates.includes(claim.verification)) {
    throw new Error(`${path}.verification is not supported`);
  }
  if (!sourceClasses.includes(claim.sourceClass)) {
    throw new Error(`${path}.sourceClass is not supported`);
  }
  if (!['api', 'behavior', 'semantics', 'interoperability', 'platform', 'runtime', 'lifecycle', 'performance'].includes(claim.topic)) {
    throw new Error(`${path}.topic is not supported`);
  }
  if (!componentIds.has(claim.ownerComponent)) {
    throw new Error(`${path}.ownerComponent does not identify a profile component`);
  }
  if (!Array.isArray(claim.evidence) || !Array.isArray(claim.cases)) {
    throw new Error(`${path}.evidence and cases must be arrays`);
  }
  claim.evidence.forEach((evidence, index) => validateEvidence(evidence, `${path}.evidence[${index}]`));
  claim.evidence.forEach((evidence, index) =>
    validateProfileEvidenceScope(evidence, `${path}.evidence[${index}]`, profile)
  );
  claim.cases.forEach((testCase, index) =>
    validateCase(testCase, `${path}.cases[${index}]`, caseIds, profile)
  );

  const requiredEvidenceKind = evidenceForSourceClass[claim.sourceClass];
  if (
    claim.evidence.length > 0 &&
    !claim.evidence.some(evidence => evidence.kind === requiredEvidenceKind)
  ) {
    throw new Error(`${path}.sourceClass requires ${requiredEvidenceKind} evidence`);
  }
  if (claim.status === 'DOCUMENTED_DIFFERENCE') {
    requireNonEmptyArray(claim.knownDifferences, `${path}.knownDifferences`);
  }
  if (claim.status === 'CROSSJS_EXTENSION' && claim.sourceClass !== 'crossjs-design-decision') {
    throw new Error(`${path} CROSSJS_EXTENSION requires crossjs-design-decision sourceClass`);
  }

  if (claim.status === 'UNVERIFIED') {
    if (!['not-tested', 'blocked'].includes(claim.verification)) {
      throw new Error(`${path} cannot verify a claim still marked UNVERIFIED`);
    }
    return;
  }

  if (claim.verification === 'not-tested' || claim.verification === 'blocked') return;

  requireNonEmptyArray(claim.evidence, `${path}.evidence`);
  requireNonEmptyArray(claim.cases, `${path}.cases`);
  const evidenceKinds = new Set(claim.evidence.map(evidence => evidence.kind));
  if (claim.topic === 'performance' && !evidenceKinds.has('benchmark')) {
    throw new Error(`${path} verified performance claims require benchmark evidence`);
  }
  if (claim.verification === 'reference-observed' && !evidenceKinds.has('black-box-run')) {
    throw new Error(`${path} reference-observed requires black-box-run evidence`);
  }
  if (claim.verification === 'crossjs-tested' && !evidenceKinds.has('crossjs-test')) {
    throw new Error(`${path} crossjs-tested requires crossjs-test evidence`);
  }
  if (
    claim.verification === 'differentially-verified' &&
    (!evidenceKinds.has('black-box-run') || !evidenceKinds.has('crossjs-test'))
  ) {
    throw new Error(`${path} differentially-verified requires black-box-run and crossjs-test evidence`);
  }
}

export function validateProfile(profile) {
  requireRecord(profile, 'profile');
  if (profile.schemaVersion !== 1) throw new Error('profile.schemaVersion must be 1');
  requireText(profile.id, 'profile.id');
  requireText(profile.name, 'profile.name');
  requireRecord(profile.upstream, 'profile.upstream');
  requireText(profile.upstream.homepage, 'profile.upstream.homepage');
  requireText(profile.upstream.apiReference, 'profile.upstream.apiReference');
  requireRecord(profile.baseline, 'profile.baseline');
  requireText(profile.baseline.version, 'profile.baseline.version');
  requireText(profile.baseline.capturedAt, 'profile.baseline.capturedAt');
  requireText(profile.baseline.versionPolicy, 'profile.baseline.versionPolicy');
  requireTextArray(profile.scope?.included, 'profile.scope.included');
  requireNonEmptyArray(profile.platforms, 'profile.platforms');
  requireNonEmptyArray(profile.components, 'profile.components');
  if (!Array.isArray(profile.claims)) throw new Error('profile.claims must be an array');
  if (!['library-api', 'framework-api', 'service-api'].includes(profile.kind)) {
    throw new Error('profile.kind is not supported');
  }
  if (!['candidate', 'draft', 'implemented-subset', 'deferred'].includes(profile.status)) {
    throw new Error('profile.status is not supported');
  }

  for (const [index, platform] of profile.platforms.entries()) {
    validatePlatform(platform, `profile.platforms[${index}]`);
  }

  const componentIds = requireUniqueIds(profile.components, 'profile.components');
  const claimIds = requireUniqueIds(profile.claims, 'profile.claims');
  const caseIds = new Set();
  const componentsById = new Map(profile.components.map(component => [component.id, component]));

  for (const [index, component] of profile.components.entries()) {
    const path = `profile.components[${index}]`;
    requireText(component.externalSurface, `${path}.externalSurface`);
    requireText(component.semanticOwner, `${path}.semanticOwner`);
    if (!['direct-facade', 'adapter', 'composition', 'format-bridge'].includes(component.boundary)) {
      throw new Error(`${path}.boundary is not supported`);
    }
    if (!Array.isArray(component.conversionCosts)) {
      throw new Error(`${path}.conversionCosts must be an array`);
    }
    requireRecord(component.layer, `${path}.layer`);
    const { owner, dependsOn, sameLayerDependencies } = component.layer;
    if (owner === 'shared') {
      if (
        !Array.isArray(dependsOn) ||
        !Array.isArray(sameLayerDependencies) ||
        dependsOn.length !== 0 ||
        sameLayerDependencies.length !== 0
      ) {
        throw new Error(`${path}.layer shared root cannot declare dependencies`);
      }
    } else {
      const ownerOrder = layers.indexOf(owner);
      if (ownerOrder < 0) throw new Error(`${path}.layer.owner is not supported`);
      if (!Array.isArray(dependsOn) || !Array.isArray(sameLayerDependencies)) {
        throw new Error(`${path}.layer dependencies must be arrays`);
      }
      for (const dependency of dependsOn) {
        if (layers.indexOf(dependency) < 0 || layers.indexOf(dependency) >= ownerOrder) {
          throw new Error(`${path}.layer has an upward or unknown dependency: ${dependency}`);
        }
      }
    }
    if (component.apiMappings !== undefined && !Array.isArray(component.apiMappings)) {
      throw new Error(`${path}.apiMappings must be an array`);
    }
  }

  for (const [index, component] of profile.components.entries()) {
    const path = `profile.components[${index}].layer.sameLayerDependencies`;
    for (const dependencyId of component.layer.sameLayerDependencies) {
      const dependency = componentsById.get(dependencyId);
      if (!dependency) throw new Error(`${path} references unknown component: ${dependencyId}`);
      if (dependency.layer.owner !== component.layer.owner) {
        throw new Error(`${path} references a component from a different layer: ${dependencyId}`);
      }
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visitSameLayer(componentId) {
    if (visiting.has(componentId)) throw new Error(`Same-layer dependency cycle includes ${componentId}`);
    if (visited.has(componentId)) return;
    visiting.add(componentId);
    for (const dependencyId of componentsById.get(componentId).layer.sameLayerDependencies) {
      visitSameLayer(dependencyId);
    }
    visiting.delete(componentId);
    visited.add(componentId);
  }
  for (const component of profile.components) visitSameLayer(component.id);

  for (const [index, claim] of profile.claims.entries()) {
    validateClaim(claim, `profile.claims[${index}]`, componentIds, caseIds, profile);
  }

  for (const [componentIndex, component] of profile.components.entries()) {
    for (const [mappingIndex, mapping] of (component.apiMappings ?? []).entries()) {
      const path = `profile.components[${componentIndex}].apiMappings[${mappingIndex}]`;
      requireText(mapping.upstreamSymbol, `${path}.upstreamSymbol`);
      requireText(mapping.upstreamTypeReference, `${path}.upstreamTypeReference`);
      requireNonEmptyArray(mapping.claimIds, `${path}.claimIds`);
      requireNonEmptyArray(mapping.conformanceCaseIds, `${path}.conformanceCaseIds`);
      if (!['direct-facade', 'adapter', 'wrapper', 'composition', 'format-bridge', 'unsupported'].includes(mapping.mapping)) {
        throw new Error(`${path}.mapping is not supported`);
      }
      if (mapping.mapping === 'unsupported') {
        requireText(mapping.reason, `${path}.reason`);
      } else {
        requireText(mapping.crossjsSymbol, `${path}.crossjsSymbol`);
        requireText(mapping.crossjsTypeReference, `${path}.crossjsTypeReference`);
      }
      for (const claimId of mapping.claimIds) {
        if (!claimIds.has(claimId)) throw new Error(`${path} references unknown claim: ${claimId}`);
      }
      for (const caseId of mapping.conformanceCaseIds) {
        if (!caseIds.has(caseId)) throw new Error(`${path} references unknown conformance case: ${caseId}`);
      }
      const referencedCaseIds = new Set(
        profile.claims
          .filter(claim => mapping.claimIds.includes(claim.id))
          .flatMap(claim => claim.cases.map(testCase => testCase.id))
      );
      for (const caseId of mapping.conformanceCaseIds) {
        if (!referencedCaseIds.has(caseId)) {
          throw new Error(`${path} case ${caseId} is not attached to one of its claims`);
        }
      }
    }
  }

  const implementation = profile.implementation;
  requireRecord(implementation, 'profile.implementation');
  requireText(implementation.rationale, 'profile.implementation.rationale');
  if (!['clean-room', 'licensed-source', 'hybrid'].includes(implementation.mode)) {
    throw new Error('profile.implementation.mode is not supported');
  }
  if (implementation.mode !== 'clean-room') {
    requireNonEmptyArray(implementation.reused, 'profile.implementation.reused');
    for (const [index, source] of implementation.reused.entries()) {
      const path = `profile.implementation.reused[${index}]`;
      requireText(source.upstream, `${path}.upstream`);
      requireText(source.versionOrCommit, `${path}.versionOrCommit`);
      requireTextArray(source.sourceFiles, `${path}.sourceFiles`);
      requireTextArray(source.copiedFiles, `${path}.copiedFiles`);
      requireText(source.licenseId, `${path}.licenseId`);
      validateEvidence(source.licenseEvidence, `${path}.licenseEvidence`);
      if (source.licenseEvidence.kind !== 'license-review') {
        throw new Error(`${path}.licenseEvidence must use license-review evidence`);
      }
      validateEvidence(source.provenanceEvidence, `${path}.provenanceEvidence`);
      if (source.provenanceEvidence.kind !== 'source-review') {
        throw new Error(`${path}.provenanceEvidence must use source-review evidence`);
      }
      requireTextArray(source.noticeFiles, `${path}.noticeFiles`);
      for (const digest of ['source', 'copiedResult']) {
        if (typeof source.integrity?.[digest] !== 'string' || !/^sha256:[a-f\d]{64}$/i.test(source.integrity[digest])) {
          throw new Error(`${path}.integrity.${digest} must be a SHA-256 digest`);
        }
      }
      requireText(source.architecturalFit, `${path}.architecturalFit`);
      if (!layers.includes(source.layer)) throw new Error(`${path}.layer is not supported`);
    }
  }
  if (implementation.mode === 'hybrid') {
    requireTextArray(implementation.cleanRoomComponents, 'profile.implementation.cleanRoomComponents');
  }

  return profile;
}
```

## Reconciliation after architecture migration

The layered architecture and documentation-generation work are concurrently changing on the shared development PR.

- Reconcile the layer schema and names with final docs/CORE-ARCHITECTURE.md and conformance/core-architecture.json.
- Move or retain these source records according to the final documentation registry and generator conventions.
- Add generated Markdown to the canonical docs path and register its source, output, generator, and checks.
- Add a compile-time contract test and validation for dependency direction, non-empty evidence for promoted claims, reuse provenance, and test traceability.

## Assumptions

- The six-layer architecture in docs/CORE-ARCHITECTURE.md remains normative.
- The draft must be reconciled with the final documentation registry and schema conventions before becoming a canonical project artifact.
- Black-box tests observe supported public behavior only and comply with license, access, and legal requirements.

**Proposal ID:** `ECOSYSTEM-CONTRACT-DRAFT-001`
