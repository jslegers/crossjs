# Full source-draft review: ecosystem compatibility contract

**Review ID:** `ECO-CONTRACT-FULL-REVIEW-001`  
**Status:** Complete static review; corrections required before canonical adoption.  
**Source baseline:** `main` at `9da03de46fd0f42472e78da33de65b70e48383d2`  
**Reviewed:** 2027-01-01

## Executive conclusion

The source draft contains a strong foundation for an evidence-led ecosystem compatibility contract. Accept its central model: exact-version and platform-scoped profiles, observable behavior as the compatibility authority, explicit CrossJS layer and semantic ownership, atomic claims, reproducible conformance cases, evidence provenance, and implementation independence.

Do **not** promote the draft validator to a canonical compatibility gate yet. Its TypeScript model and runtime validator are useful prototypes, but several claimed invariants are not enforced. The generator also validates fewer nested fields than it renders, and the draft tests do not compile the TypeScript contract.

The adopted first-draft contract retains the sound architecture and policy, records the validator reservations, and narrows the first conformance step to a target-specific cuDF/Arrow research slice. The vector-to-inference scenario remains a later composition exercise. No upstream compatibility claim, production dependency, source reuse or provider adoption is approved by this review.

## File-by-file coverage

All seven files in `drafts/session-33a1e866/ecosystem-contract/` were read in full from the exact `main` baseline above.

| File | Source blob SHA | Disposition | Review |
|---|---|---|---|
| `PROPOSAL.md` | `2b577abdc22fb93d6eb84c140069273d8571e813` | Accepted with modifications | Narrative, architecture, target research, pilot, generated TypeScript/validator sections and migration assumptions reviewed. |
| `proposal.json` | `412eb114b81b5fc6ca748c4ed7391ab829b9eed9` | Accepted with modifications | Parsed successfully; machine-readable architecture, evidence, reuse, RAPIDS candidate and pilot records inspected. |
| `contract.ts` | `1a2fc26494d015fe02341ddda695088690956c76` | Accepted with modifications | Profile, layer, claims, observations, mappings and source reuse types reviewed. |
| `generate-markdown.mjs` | `ebec431091dd9d514b77ea324b9e2cbc5fa9200a` | Accepted with modifications | Deterministic generator and proposal validator reviewed. |
| `generate-markdown.test.mjs` | `aadfe1e7c9435ee52213149a207a2cc0ef3d2103` | Accepted with modifications | Ten tests inspected. |
| `profile-validation.mjs` | `803258ec488b57f3a7a1e238e4f7ee06c5808e2f` | Accepted with modifications | Entire dependency-free runtime validator reviewed. |
| `profile-validation.test.mjs` | `64f86f030f0e50197073c1e10eed4260a07ab79f` | Accepted with modifications | Twelve tests inspected. |

The generated `PROPOSAL.md` embeds both `contract.ts` and `profile-validation.mjs`; this was confirmed by matching the full embedded source strings. Its header currently names only `proposal.json` and `contract.ts`, so generator provenance should be corrected.

## Dispositions

### Accepted

- Versioned ecosystem profiles pinned to an exact upstream version and explicit runtime/platform matrix.
- Observable runtime behavior—not package names, API resemblance, declarations or imports—as the basis for compatibility.
- The six ordered architecture layers and the layerless `shared` root.
- Atomic compatibility claims with verification states kept separate from profile maturity.
- Reproducible cases that capture fixtures, invocation sequences, outputs/errors, side effects and comparison rules.
- Clean-room, licensed-source and hybrid implementation modes selected per component or source unit.
- Optional native and accelerator providers with an independently usable portable baseline and explicit capability absence.
- The RAPIDS Node binding work as candidate research only, not a broad compatibility promise.

### Accepted with modifications

- Clarify evidence-source semantics and link evidence to the exact cases it supports.
- Harden the profile validator before it becomes canonical.
- Require explicit rationale and impact for unsupported and documented-difference claims.
- Validate component-level dependency and semantic ownership, not only layer names.
- Expand source reuse records to cover dependency closure, generated code, notices and redistribution review.
- Compile the TypeScript contract and test its parity with runtime validation.
- Narrow the initial pilot and defer cross-domain composition.

### Deferred

- Target-specific RAPIDS profile and cuDF/Arrow conformance until exact version/platform evidence and lower-layer contracts are ready.
- GPU/RMM/native provider adoption until a portable baseline and measured benefit exist.
- Vector-to-inference composition until constituent target profiles are independently evidenced.
- Any source reuse until file-level license, provenance, dependency and redistribution review is complete.
- Promotion of compatibility claims until reference and CrossJS runtime evidence are linked to the same conformance case.

### Rejected

- Treating low-confidence draft priority scores as a cross-ecosystem ranking.
- Treating package-level license metadata as permission to copy every file or transitive dependency.
- Treating TypeScript compilation, API similarity, successful import or source inspection as proof of runtime compatibility.
- Using a multi-domain, multi-target integration as the first conformance pilot.

## Detailed reservations and alternatives

| ID | Finding | Reservation | Concrete alternative |
|---|---|---|---|
| ECO-R01 | Fixture identity and references | Fixtures are shape-checked, but duplicate IDs and dangling references are not detected. | Build a profile-wide fixture index; enforce unique IDs, canonical URI policy and resolution of every input, captured value, array-value and resulting-fixture reference. |
| ECO-R02 | Shared-root contract | `usesShared` is declared but not validated as a boolean or reconciled with actual dependencies. | Either derive it from resolved edges and remove it from authored input, or validate the boolean and cross-check actual shared references. The shared root must remain dependency-free. |
| ECO-R03 | Dependency and semantic ownership | Layer direction and same-layer cycles are partly checked, but concrete lower-layer component edges and semantic-owner references are not. | Normalize dependencies to component IDs and edge kinds; validate every owner/consumer against canonical CrossJS contracts, while retaining layer-order checks as diagnostics. |
| ECO-R04 | Claim status semantics | `UNSUPPORTED` lacks a claim-level reason/scope; `DOCUMENTED_DIFFERENCE` does not structurally require rationale and migration impact. | Require reason and excluded scope for unsupported claims; require rationale, affected behavior and migration impact for documented differences. Define an explicit status/verification matrix. |
| ECO-R05 | Evidence semantics | `upstream-source-observation` maps to `source-review`, a label that can be confused with runtime observation. Evidence is not linked to exact cases. | Rename static source inspection distinctly from upstream runtime observation; reserve `black-box-run` for runtime observations and require evidence-to-case references. |
| ECO-R06 | API mapping ownership | Mapping claims need only exist; they need not be owned by the component containing the mapping. | Require each mapping claim's `ownerComponent` to equal the containing component, or define a validated cross-component relationship. |
| ECO-R07 | Source reuse and supply chain | Dependency closure, generated/vendor status, path-to-digest mapping and explicit redistribution/patent review are missing. | Use per-source-unit records with immutable revision, exact source/copied paths and digests, license/notice evidence, generated status, SBOM/dependency closure and destination-layer rationale. |
| ECO-R08 | Profile/evidence metadata | IDs, dates, URLs, optional platform fields and `scope.excluded` are weakly validated; duplicate platform rows and unknown keys have no explicit policy. | Add a versioned structural schema and explicit rules for ID grammar, ISO timestamps, URL/repository-relative URIs, platform fields, exclusions, uniqueness and unknown keys. |
| ECO-R09 | Invocation and lifecycle | Invocation targets are arbitrary strings; await/iterate/dispose are not checked against resource existence or lifecycle transitions. | Add an invocation symbol table and resource state model, validating target references, awaitability, iteration and disposal/post-disposal behavior. |
| ECO-R10 | Array metadata and comparisons | Shape, strides and offset are checked individually but not reconciled with fixture size/layout. Numeric tolerance semantics are underspecified. | Define dtype/layout metadata and validate shape/stride/offset against fixtures; specify numeric comparison behavior for NaN, infinity, signed zero and complex values. |
| ECO-R11 | Generator validation | The proposal validator does not validate every nested field used by rendering, nor unique target IDs. The generated header omits the embedded validator source. | Validate every rendered field with a versioned schema; add negative tests and name all generator inputs in the generated provenance header. |
| ECO-R12 | TypeScript/runtime parity | The draft does not compile `contract.ts`. Existing repository type tests pin TypeScript 5.9.3 but do not include this draft file. | Add strict compile-time tests and positive/negative type fixtures for this contract; add schema-to-runtime parity tests. Retain runtime checks for finite numeric values. |
| ECO-R13 | Test coverage | Ten generator tests and twelve profile tests miss the identified fixture, ownership, unsupported-status, metadata, lifecycle, provenance and typecheck cases. | Retain current tests and add one focused regression per invariant plus table-driven status/verification matrix coverage. |
| ECO-R14 | Pilot sequencing | Vector-to-inference combines several domains and upstream targets, making failures hard to attribute. | Defer composition; begin with a pinned cuDF/Arrow CPU-baseline research slice, then compose only after independent profiles pass. |
| ECO-R15 | RAPIDS prioritization | The single candidate and low-confidence scores do not establish broad compatibility or implementation priority. | Keep candidate-research-only status; validate each operation against pinned upstream evidence and treat scores as local research signals, not rankings. |
| ECO-R16 | Public documentation boundary | The source draft contains legacy adapter-brand references inconsistent with the instruction to keep that support undocumented. The adopted public contract omits them. | Keep adapter code/support intact but omit the prohibited product naming from public documentation, examples and compatibility profiles. |

## Validation evidence and limitations

- **Passed:** `proposal.json` parsed successfully.
- **Confirmed:** `PROPOSAL.md` embeds the complete TypeScript contract and runtime validator source.
- **Inspected:** 10 generator tests and 12 profile-validator tests.
- **Not executed:** generator tests, profile-validator tests and TypeScript compilation. The source draft remains on `main`; no repository execution environment was available in this review session. No test or typecheck pass is claimed.
- **Compiler observation:** the repository's existing TypeScript test script invokes TypeScript 5.9.3 through `npx`, but does not include this draft's `contract.ts`.

## Unresolved design questions

These questions are intentionally not guessed or silently decided by the review:

1. **Evidence source-class naming:** distinguish static source inspection from runtime observation, either by renaming the source class or by explicitly constraining its meaning.
2. **`usesShared` semantics:** decide whether the field is asserted and cross-validated or derived from the dependency graph.
3. **Fixture/evidence URI policy:** choose repository-relative fixture paths with containment checks plus separately typed immutable external evidence, or a controlled immutable artifact store.
4. **Claim status/verification matrix:** define permitted combinations and required fields, or separate claim disposition from evidence-verification state.
5. **Numeric comparison semantics:** define tolerance combination and exceptional-value rules per dtype, or reference versioned executable comparator policies.
6. **Reuse review thresholds:** define minimum SBOM/dependency-closure and redistribution/patent evidence, or keep source reuse disabled pending a maintainer-approved checklist.

## Recommended next sequence

1. Resolve the schema vocabulary and status-specific claim semantics.
2. Harden fixture indexing, evidence-to-case links, component dependency/ownership validation and resource lifecycle checks.
3. Expand source reuse provenance and dependency closure.
4. Add exhaustive proposal/schema validation and correct generated provenance.
5. Compile `contract.ts` with the repository-pinned TypeScript 5.9.3 and add type/runtime parity tests.
6. Run all 22 focused source-draft tests and record exact output.
7. Only then create a narrow cuDF/Arrow target profile and collect black-box evidence.
8. Keep GPU provider work and vector-to-inference composition deferred behind their own explicit gates.

**Decision:** Accept the central proposal with modifications. The prototype is not yet a production validator, and no upstream compatibility or source-reuse claim is approved by this review.
