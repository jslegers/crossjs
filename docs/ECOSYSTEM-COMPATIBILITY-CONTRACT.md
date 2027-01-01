# CrossJS ecosystem compatibility contract

**Status:** Proposed first-draft contract, derived from and critically reviewed against `ECOSYSTEM-CONTRACT-DRAFT-001` on `main` (2027-01-01). This document is not a compatibility claim, a production API, or a replacement for the normative [core architecture](CORE-ARCHITECTURE.md).

**Machine-readable adoption record:** [`conformance/ecosystem-compatibility-contract.json`](../conformance/ecosystem-compatibility-contract.json)  
**Related strategy:** [Ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md)  
**Roadmap proposal:** [Ecosystem contract adoption roadmap](ECOSYSTEM-CONTRACT-ADOPTION-ROADMAP.md)

## 1. Decision summary

Adopt the draft's central model: ecosystem compatibility is a versioned, platform-scoped, evidence-backed contract between an upstream public surface and CrossJS-owned behavior. A package name, API resemblance, TypeScript declaration, source-code inspection, or successful import is not proof of runtime compatibility.

The contract must describe **what users can observe**, where that behavior belongs in CrossJS, how it is verified, and which implementation approach is permitted. CrossJS owns its canonical semantics and implementation. An ecosystem facade maps selected upstream workflows onto those semantics; it must not make upstream private internals or provider-specific behavior authoritative.

This is a proposed design to be refined through a working validator and a narrow pilot. It does not authorize source relocation, new public exports, production dependencies, copied source, or a release claim.

## 2. Architectural placement

The draft's six ordered layers and separate layerless `shared` root agree with the normative architecture:

| Layer | Contract responsibility |
|---|---|
| `env` | Runtime, OS, hardware, native providers, loading, dispatch and provider lifecycle |
| `compat` | Language and platform compatibility surfaces |
| `foundation` | Types, errors, dtype, memory/storage, collections, capabilities and lifecycle primitives |
| `domain` | Canonical CrossJS models and observable domain semantics |
| `interoperability` | Format translation, runtime bridges and service integration |
| `ecosystems` | Selected upstream public APIs and user workflows |
| `shared` | Layerless generic helpers; imports no layer |

An ecosystem component is normally owned by `ecosystems`; its semantic behavior is owned by the relevant `domain` contract. Format conversion belongs to `interoperability`; provider mechanics belong to `env`. A component may depend only downward and on explicitly acyclic same-layer components. `shared` may be consumed by any layer but may depend on none.

A profile must not use a layer label as a substitute for semantic ownership. It must identify both the facade owner and the CrossJS component that owns the behavior being exposed. Existing layer contracts remain authoritative when this proposal's examples are incomplete or ambiguous.

## 3. Required profile model

Each target profile should be a machine-readable, versioned record containing:

1. **Target identity and baseline:** ecosystem, package/API identity, exact upstream version, immutable source revision where applicable, capture date, version policy, official API references and explicit included/excluded surface.
2. **Platform matrix:** runtime and version, module format, OS, architecture and provider when relevant. Evidence must identify the exact profile row it supports.
3. **Component ownership:** upstream surface, CrossJS facade surface, layer, semantic owner, boundary kind, lower-layer dependencies, same-layer dependencies and conversion costs.
4. **API/type traceability:** upstream public symbol and upstream type reference mapped to the CrossJS runtime symbol and CrossJS type reference, or explicitly marked unsupported with a reason.
5. **Claims:** small, atomic statements classified as required parity (`MUST_MATCH`), intentional divergence (`DOCUMENTED_DIFFERENCE`), CrossJS-only behavior (`CROSSJS_EXTENSION`), explicit exclusion (`UNSUPPORTED`) or unresolved (`UNVERIFIED`).
6. **Conformance cases:** deterministic fixtures with content digests; exact invocation sequence; return or error observations; observable mutation, ordering, allocation, copy, transfer, resource, I/O and warning effects; and a declared comparison policy.
7. **Evidence:** evidence kind, immutable or controlled reference, capture date, target version, platform, reproduction procedure and digest where meaningful.
8. **Implementation provenance:** clean-room, licensed-source or hybrid choice at component/source-unit granularity, with per-file permission, provenance, notices, integrity and architectural-fit records for any reused source.

A profile's status (candidate, draft, implemented subset or deferred) is separate from the verification state of each claim. Unverified claims must never be reported as passing. Runtime compatibility is authoritative; TypeScript declarations are necessary where applicable but are not sufficient.

## 4. Claim and evidence rules

The draft's vocabulary is adopted provisionally:

- `MUST_MATCH`: required observable behavior for the exact target and platform scope.
- `DOCUMENTED_DIFFERENCE`: an intentional, user-visible divergence with rationale and migration impact.
- `CROSSJS_EXTENSION`: behavior designed by CrossJS and never attributed to upstream.
- `UNSUPPORTED`: a deliberately excluded surface, with a reason.
- `UNVERIFIED`: an unresolved claim that cannot be counted as compatibility.

Verification states are `not-tested`, `reference-observed`, `crossjs-tested`, `differentially-verified` and `blocked`. Evidence classes should distinguish official documentation, public source review, black-box observation, reference fixtures, CrossJS tests, design decisions, license review and benchmarks. These are not interchangeable: documentation supports what is documented, source review supports what inspected source contains, and only suitable runtime observations/tests support behavioral claims.

For every observation, capture exact target version and platform, fixture identity/digest, operation sequence, raw result or error, observable effects, capture date, reproduction steps and comparison policy. Numeric, geometric, CRS and model-output tolerances must be separate and justified; do not silently apply one global tolerance.

## 5. Implementation and reuse policy

The three implementation modes are useful: clean-room, licensed-source and hybrid. Select them per component or source unit, not for an ecosystem wholesale.

- Prefer independent implementations that preserve observable public behavior while improving internals.
- An upstream package may be a lawful differential oracle without becoming a CrossJS production dependency.
- No external JavaScript production dependency may be introduced.
- Reuse is not approved by a repository-level license label alone. Verify the exact files, applicable license, notices, provenance, generated status, transitive dependencies, redistribution rights and integrity. Record the intended CrossJS destination layer and why the source fits it.
- Native/GPU providers remain optional environment capabilities. They must not become the only implementation of a promised operation; preserve the required portable baseline and make capability absence explicit.
- Do not copy private implementation details, internal memory layouts or proprietary material. Observe public behavior only through lawful means.

## 6. Target and pilot disposition

The draft's RAPIDS.ai for Node.js research is retained as a **candidate research profile**, not a compatibility commitment. Its own evidence describes a selective public Node binding surface backed by native/CUDA components; this is not equivalent to a pure-JavaScript implementation or full parity with every RAPIDS project. Package-level Apache-2.0 metadata is not file-level reuse clearance. Priority scores in the source draft are low-confidence research signals and must not be treated as a cross-ecosystem ranking.

The proposed first executable slice is a narrow, pinned cuDF public API and Arrow-interchange profile, initially CPU-only on the CrossJS side. It should test only selected Series/DataFrame operations, null/NaN distinctions, dtype, ordering, invalid inputs, mutation/copy behavior and Arrow/CSV/Parquet boundaries that can be observed and reproduced. Do not introduce CUDA or RMM as a prerequisite, and do not claim broad cuDF parity.

The draft's vector-to-inference pilot is a useful eventual integration scenario, but too broad as the first conformance pilot: it combines geometry, CRS, tabular semantics, array layout and ML inference across several upstream targets. That makes failures difficult to attribute and creates too many moving baselines. **Reservation / alternative:** build small independently verifiable target slices first (starting with the cuDF/Arrow slice), then compose a cross-domain vector-to-inference workflow once the constituent contracts are stable.

## 7. Audit findings and required corrections

The draft has a strong separation of schema, machine-readable profile data, generated Markdown, runtime validation and tests. Its tests cover meaningful positive and negative cases, including evidence scope, mapping traceability, layer direction, same-layer cycles and reuse metadata. The current draft is nevertheless a design prototype, not yet a production validator.

The following gaps should be addressed before canonical adoption:

| Finding | Reservation | Recommended correction |
|---|---|---|
| Fixture references are only shape-checked | Captured values/effects can refer to fixtures not declared by a case | Build a profile-wide fixture index; reject dangling references and duplicate fixture IDs; define how fixture URIs resolve within the repository |
| `usesShared` is not validated | The TypeScript contract exposes the flag but runtime validation does not enforce it | Validate it as boolean and define whether it is derived or asserted; keep `shared` dependency-free |
| Layer dependencies are only layer-name checked | Lower-layer names are checked, but component-level dependency existence and semantic ownership are not fully established | Validate a normalized component dependency graph and cross-check each edge against the layer contract |
| `UNSUPPORTED` claims are weakly specified | A claim can be unsupported without a reason; the API mapping's reason is not enough for all claim surfaces | Require an explicit rationale, scope and (where relevant) replacement/workaround for every unsupported claim |
| Evidence-source mapping is coarse | A source-class/evidence-kind mapping can overstate what a source review proves | Separate documentation, source inspection and black-box observation claims; require evidence appropriate to each claim topic and verification state |
| CrossJS extensions and documented differences need stronger semantics | A design decision alone does not demonstrate runtime behavior or migration impact | Require a design decision plus CrossJS runtime tests for extensions; require rationale, impact and conformance evidence for documented differences |
| Implementation records omit dependency closure detail | Per-file license and digest checks are necessary but not sufficient for copied code | Add dependency/provenance closure, generated-code status, notices and redistribution/patent review where applicable |
| TypeScript validation is not proven by generator tests | String inclusion checks do not prove the schema compiles or that declarations match runtime validation | Add a pinned compiler/typecheck test and schema-to-validator consistency tests |
| Pilot scope spans several domains and upstream targets | A failure can be caused by any of several unproven contracts | Split into target-specific vertical slices; compose only after independent evidence exists |

Additional validation should cover duplicate platform/profile identifiers, malformed dates and URLs, claim-to-component references, case-to-claim ownership, numeric tolerance boundaries, array shape/stride consistency, unknown or ambiguous invocation targets, resource disposal, and evidence digest/immutability rules. Do not add validation rules that assume all ecosystems share the same semantics.

## 8. Adoption and change control

The [adoption roadmap](ECOSYSTEM-CONTRACT-ADOPTION-ROADMAP.md) stages schema hardening, target profiling, reference observations, CrossJS conformance and later composition. The machine-readable adoption record is the source for this proposed sequence.

This document remains proposed until:
- the validator and TypeScript contract are executable and tested under repository-pinned tooling;
- the profile and evidence records pass deterministic validation;
- generated Markdown is reproducible and registered in the canonical documentation architecture;
- layer ownership is reconciled with bottom-up module evidence;
- legal, security and source-provenance checks are complete for any source reuse; and
- a maintainer accepts the resulting architecture/decision record.

A passing schema validator proves record consistency, not upstream compatibility. A passing conformance suite proves only its declared target version, platform and surface. Compatibility claims must remain bounded to that evidence.
