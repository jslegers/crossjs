# CrossJS core architecture

**Status:** Normative architectural baseline; changes require the evolution procedure in [ARCHITECTURE-EVOLUTION-PROTOCOL.md](ARCHITECTURE-EVOLUTION-PROTOCOL.md).  
**Audience:** Maintainers, contributors, ChatGPT and other coding/research agents.  
**Scope:** All current and future roadmap milestones, implementation work, tests, packaging, integrations and research.

## 1. Mission and architectural invariants

CrossJS is both:

1. A library for complex, high-end, enterprise-quality development projects, where correctness, predictable contracts, performance, portability, security, interoperability and maintainability matter.
2. A continuing research project into highly automated, streamlined, AI-first (ChatGPT-first) software development, using the GitHub integration/plugin and repository-native artifacts to let agents investigate, plan, implement, verify, review, document and coordinate work with minimal routine human involvement.

These goals are complementary. The architecture must support sophisticated software while making the repository understandable, testable and safely operable by both humans and AI agents.

The following principles are normative:

- **Observable compatibility, independent internals.** Reproduce selected public APIs, behavior, semantics and developer experience of target libraries, standards and languages. Do not copy private implementation details merely because an upstream project uses them. CrossJS internals should be independently designed for performance, feature coverage, interoperability, portability, composability, security and maintainability.
- **Layered responsibility.** Every component has an explicit architectural owner. Dependencies flow only downward, except for the deliberately layerless `shared` root described below.
- **No external JavaScript production dependencies.** All JavaScript production functionality must be internalized in CrossJS. External JavaScript packages may be staged under `vendor/` for development research or migration only; production code, package dependencies and published artifacts must never rely on them.
- **Optional non-JavaScript acceleration or capability providers.** Non-JavaScript implementations are allowed only under the dependency policy in section 7. Their absence must not break the base package.
- **Explicit semantics and costs.** Ownership, mutability, lifetime, copying, transfer, synchronization, numeric precision, missing/null distinctions, ordering, execution location, fallback, materialization and errors are contracts, not implementation trivia.
- **Evidence before claims.** Roadmap status, compatibility, performance, feature coverage, portability and automation claims must be backed by reproducible evidence. A proposed architecture is not evidence that it is implemented.
- **Incremental evolution.** Draft a coherent contract, validate it against actual code and tests, refine it using implementation evidence, and only then enforce it more strongly. Avoid speculative mega-designs and destabilizing wholesale rewrites.
- **AI-first, accountable automation.** Agents should perform routine work autonomously within explicit scope and permission limits. Human approval remains mandatory for defined consequential decisions and actions.

## 2. Logical architecture

The architecture consists of six ordered layers plus a separate layerless shared root. Layer numbers are stable conceptual ordering, not a requirement to create six npm packages or to immediately mirror the source tree.

| Order | Name | Owns | Examples |
|---|---|---|---|
| L0 | `env` — environment and execution providers | Host, OS, CPU, GPU, native binary and runtime-specific execution capabilities | Linux, Windows, macOS, Android, CPU scalar/SIMD, CUDA, WebGPU device providers, binary loading, native bindings |
| L1 | `compat` — language and platform compatibility | Native components and compatibility surfaces from any programming language or platform | ECMAScript, Node.js, Web APIs, Python builtins/stdlib conventions, PHP core, Clojure core, C++ standard-library facilities, Rust standard-library facilities |
| L2 | `foundation` — shared technical foundations | Cross-domain primitives and infrastructure | Types, errors, dtype metadata, memory/storage abstractions, collections, resource lifecycle, capability contracts |
| L3 | `domain` — CrossJS-owned semantic engines | Authoritative meaning and implementation of domain abstractions | Numerical computing, arrays, tables, tensors, geometry, CRS/geodesy, spatial indexing, visualization |
| L4 | `interoperability` — formats and bridges | Translation and boundary integration between CrossJS contracts and external systems | Arrow, ONNX, GeoJSON, WKB/WKT, Parquet, external providers and SDK adapters |
| L5 | `ecosystems` — ecosystem-facing compatibility | Familiar public APIs and workflows of selected libraries/frameworks | NumPy, pandas, PyTorch, Transformers.js, CesiumJS, OpenLayers, Polars |

### 2.1 Dependency direction

A component in layer L*n* may depend on:
- Components in any lower-numbered layer.
- Components in its own layer, provided same-layer dependencies remain acyclic and ownership is clear.
- The layerless `shared` root, subject to its restrictions.

It must not depend on a higher-numbered layer. Dependencies must not form cycles. Same-layer dependencies should be explicit and acyclic. Cross-layer communication must use documented contracts, not private implementation reach-through.

The diagram below shows the permitted conceptual direction:

```text
L5 ecosystems
     |
L4 interoperability
     |
L3 domain
     |
L2 foundation
     |
L1 compat
     |
L0 env

shared (layerless): independent root; may be used by every layer
```

The `shared` root is not an ordinary layer and must not become a general-purpose exception mechanism. It has no upward or downward dependencies because it has no layer dependencies at all.

### 2.2 Layer ownership rules

**L0 — env**
- Detect and expose runtime, OS, architecture, CPU instruction-set, GPU and native execution capabilities.
- Own environment-specific providers, binaries, loaders, bindings, dispatch and low-level hardware optimizations.
- Keep provider-specific mechanics here; do not define domain operation semantics here.
- CUDA and OS-specific native implementations belong here or beneath its internal provider structure, not in `compat`.
- Expose explicit capabilities and lifecycle/error contracts. Do not silently pretend a capability exists.

**L1 — compat**
- Include native components and compatibility behavior originating in any language, not only JavaScript.
- Language-native modules may reproduce builtins, standard-library APIs, idioms and public conventions.
- JavaScript platform surfaces (ECMAScript, Node.js, Web APIs) are part of this layer.
- A language compatibility module may use lower layers and environment providers, but cannot import domain or ecosystem implementations.
- Do not confuse language compatibility with compatibility for a library written in that language. For example, Python language compatibility is distinct from NumPy compatibility.

**L2 — foundation**
- Own stable, domain-neutral primitives used by multiple domain areas.
- Keep logical type semantics distinct from physical storage representation and execution target.
- Keep storage location/domain (for example host/shared/device) distinct from execution target (for example CPU/WebGPU/CUDA/provider).
- Avoid embedding a single domain's semantics into generic infrastructure.

**L3 — domain**
- Own CrossJS's canonical semantic models and operations.
- Domain semantics must not be delegated to an upstream ecosystem or external provider.
- Provider choice may change implementation, but must not silently change the operation's promised meaning.
- Examples: array shape/indexing, table alignment, tensor operation semantics, geometry/CRS semantics, spatial query semantics.

**L4 — interoperability**
- Translate between CrossJS-owned contracts and external formats, runtimes or services.
- Adapters must preserve semantics where representable and explicitly reject or document lossy conversion.
- An interchange format does not own CrossJS's domain semantics. Arrow is an adapter target, not the authority for CrossJS table behavior.

**L5 — ecosystems**
- Reproduce selected public APIs, behavior and workflows of external libraries/frameworks.
- Keep target/version compatibility profiles explicit and evidence-bounded.
- Map ecosystem APIs onto CrossJS domain contracts rather than making ecosystem internals the canonical implementation.
- Distinguish compatibility APIs, CrossJS-native APIs and explicit CrossJS extensions.

### 2.3 Logical layers versus physical layout

This is a logical dependency architecture, not an instruction to create a separate package for each layer. The project may remain one distributable package with modular subpath exports. Physical source directories may evolve gradually. Do not move or rename large source trees merely to make names match this diagram.

A module's layer is determined by responsibility and dependencies, not by its programming language, file extension, directory name, or the upstream project it resembles.

## 3. Layerless shared root

The `shared` area is a deliberately narrow, layerless dependency root.

Suggested organization:

```text
src/shared/
  public/
    functional/       # curry, compose, pipe, etc.
    general/
  internal/
    assertions/
    primitives/
    iteration/
    object/
    function/
```

- `shared/public` contains general-purpose public utilities that are genuinely useful across otherwise independent layers.
- `shared/internal` contains private helpers that any layer may use.
- Shared code must not import from `env`, `compat`, `foundation`, `domain`, `interoperability` or `ecosystems`.
- Shared code must not assume a particular runtime, host, language compatibility shim, domain type or ecosystem.
- Keep shared modules small, deterministic where possible, independently testable and free of hidden initialization side effects.
- Public exports and internal helpers have different export policies. Private helpers must not leak into public package exports.
- Do not move code into `shared` merely to evade a dependency violation. If code has domain, platform or provider semantics, it belongs to its owning layer.

## 4. Compatibility ownership and implementation independence

External projects, languages, standards and frameworks are specifications of observable behavior, not blueprints for internal implementation.

For each compatibility target:
1. Identify exact target, version range and public surface.
2. Document observable API, semantics, validation, errors, ordering, mutation, lifecycle and interoperability behavior.
3. Separate required parity, documented differences, unsupported behavior, unverified behavior and CrossJS extensions.
4. Implement against CrossJS-owned domain/foundation contracts.
5. Use differential and conformance tests where practical.
6. Do not copy private fields, private classes, memory layouts, caches, execution plans, algorithms or source organization unless a genuine observable contract requires an equivalent effect.

A language's native components belong to `compat`; libraries and frameworks belong to `ecosystems`; data formats and bridges belong to `interoperability`; canonical CrossJS semantics belong to `domain`.

## 5. Environment, hardware and backend selection

Environment and hardware specialization belongs in `env` or lower-level provider infrastructure.

The architecture may support multiple implementations of the same domain contract, including:
- Pure JavaScript.
- WebAssembly modules compiled from Rust, C, C++ or another suitable language.
- WebGPU and other supported GPU execution providers.
- CUDA and platform-specific native binaries.
- Other non-JavaScript implementations where evidence justifies them.

Backend selection may consider workload size, shape, dtype, precision, data residency, transfer and dispatch overhead, available hardware, OS/runtime, memory pressure, concurrency, startup cost and measured performance.

Never assume an accelerator is always faster. Dispatch must be explainable, testable and safe. A provider must advertise capabilities; unsupported operations must fail or select an explicitly permitted alternative. No silent lossy casts, hidden materialization, unrequested readbacks or semantic changes. Fallback after provider failure must follow an explicit contract; do not silently retry with different semantics.

## 6. Dependency policy

### 6.1 JavaScript

**CrossJS must never depend on external JavaScript code in production.**

This means:
- No third-party JavaScript runtime dependency in published production package manifests or runtime import graphs.
- No production code may import from the development-only `vendor/` area.
- No published production artifact may require a staged external JavaScript package at runtime.
- JavaScript code used in production must be internalized, reviewed, licensed appropriately and maintained as CrossJS code.
- External JavaScript packages may be placed under `vendor/` only as development-time staging material for research, comparison, migration or internalization.
- Staging code must not be bundled, published as a runtime dependency, or used as a production fallback.
- Development tooling dependencies must be distinguished from production/runtime dependencies. This policy does not prohibit ordinary build/test tooling from using JavaScript packages, but no such package may leak into production runtime artifacts.

Internalization requires more than copying files: inspect license and provenance, preserve required notices, identify required behavior, remove unnecessary code, adapt to CrossJS contracts, add tests, and record upstream/version/source metadata. When licensing does not permit copying, independently implement the observable behavior without copying protected expression or code.

### 6.2 Non-JavaScript

A non-JavaScript dependency is acceptable only if it falls into one of these categories:

**Category A — capability not supportable in JavaScript.**
- The feature genuinely cannot be provided by a JavaScript-only implementation under the supported environments.
- A pure JavaScript fallback is not expected because it is impossible.
- The dependency and feature integration must always be optional.
- The unsupported capability must be detected and reported clearly when absent.

**Category B — significant performance accelerator.**
- The feature has a complete, supported pure-JavaScript implementation.
- A non-JavaScript implementation is justified by measured, significant performance or capability advantages.
- The accelerator must always be optional.
- JavaScript fallback and non-JavaScript implementation must satisfy the same observable feature contract, within explicitly declared numerical tolerances or documented differences.

For either category:
- Prefer shipping prebuilt binaries for supported target platforms.
- Alternatively ship source code when its license permits redistribution and a supported build path is available.
- Record source, version, license, notices, provenance, checksums/signatures where applicable, supported platforms, build/reproducibility details and security posture.
- Do not make the base package unusable if an optional provider is absent or fails to load.
- Do not make a non-JavaScript dependency mandatory merely for convenience.
- Choose language/toolchain(s) by measured performance, maximal feature coverage, correctness, portability, security, integration cost and maintainability.
- Multiple implementations in different languages may be supplied if they expose identical feature contracts and the cost is justified.

The word "optional" must be true at install, package-resolution and runtime levels. An optional provider must not be imported eagerly by the baseline path.

## 7. Feature parity, dispatch and conformance

When multiple implementations provide one feature:
- Define one implementation-independent contract.
- Maintain shared conformance tests and fixtures.
- Test the pure-JavaScript baseline wherever required.
- Test each optional provider independently on supported environments.
- Record unsupported cases and parity gaps explicitly.
- Benchmark realistic workloads and include setup, transfer, dispatch and synchronization costs.
- Select providers using explicit capability and workload rules.
- Preserve deterministic behavior where promised; if numerical tolerances differ, document and test them.
- Treat provider-specific extensions as distinct opt-in behavior, not silent compatibility changes.

## 8. Security, licensing and supply chain

Treat native binaries, dynamic loading, subprocesses, filesystem/network access and foreign-function interfaces as security-sensitive. Pin and verify artifacts; minimize privileges; avoid downloading and executing unverified binaries at runtime. Review licenses and redistribution obligations before internalization or bundling. Maintain notices and provenance. Do not infer that a package is safe or redistributable merely because it is publicly accessible.

## 9. Architecture conformance and gradual enforcement

The intended architecture should be machine-readable and checked by tooling. The initial enforcement sequence is:
1. Inventory source modules, public exports, runtime conditions, dependencies and ownership.
2. Classify modules by layer and responsibility with evidence.
3. Build a static dependency graph, including static and unresolved/dynamic imports.
4. Report upward dependencies, cycles, platform leaks, shared-root violations and vendor-to-production paths.
5. Distinguish confirmed violations from resolver blind spots and uncertain classifications.
6. Start CI in report-only mode; publish reproducible findings.
7. Resolve confirmed violations incrementally and preserve public exports/subpaths.
8. Ratchet toward blocking enforcement only after false positives and migration exceptions are understood.
9. Keep narrow, owner-approved, expiring exceptions with rationale and removal criteria.

No source-tree reorganization is authorized merely by this document. Architecture classification and evidence come first.

## 10. Required architecture review for every milestone

Every roadmap milestone must:
- Identify the layer(s) it changes and the layer contract it relies on.
- State dependency direction and ownership.
- Check whether a lower-layer contract should be reused rather than duplicated.
- Evaluate JavaScript dependency and non-JavaScript provider policy.
- Define public compatibility, internal semantics, resource and platform implications.
- Identify tests, differential fixtures, benchmarks and security/licensing evidence applicable to the change.
- Update the architecture registry or relevant decision record when the architecture, layer ownership, dependency policy or stable contract changes.
- Explain any temporary exception, owner, expiry and removal condition.

A milestone that cannot establish architecture fit must be narrowed, researched or marked blocked rather than silently proceeding.

## 11. Relationship to other design documents

This document is the core logical architecture. Domain documents remain authoritative for detailed semantics within their domain, provided they do not contradict these cross-project invariants.

- [Architecture evolution protocol](ARCHITECTURE-EVOLUTION-PROTOCOL.md) governs changes and additions to architecture.
- [ChatGPT core architecture instructions](CHATGPT-CORE-ARCHITECTURE.md) is the concise agent-oriented execution contract.
- [AI-first development research](AI-FIRST-DEVELOPMENT-RESEARCH.md) governs research into AI-first repository development.
- [Human–AI iterative delivery protocol](HUMAN-AI-ITERATIVE-DELIVERY-PROTOCOL.md) governs the roadmap → executable first draft → evidence-based dialogue → production-readiness cycle for all future work.
- [Architecture migration plan](ARCHITECTURE-MIGRATION-PLAN.md) defines the staged transition from legacy source layout to the normative layers.
- [Contract design procedure](CONTRACT-DESIGN-PROCEDURE.md) governs contract discovery and design.
- [Ecosystem-driven compatibility strategy](ECOSYSTEM-DRIVEN-COMPATIBILITY-STRATEGY.md) governs external target research and compatibility work.
- [Compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) governs data, memory, compute and provider semantics.
- [Geospatial compatibility architecture](GEOSPATIAL-COMPATIBILITY-ARCHITECTURE.md) governs geospatial semantics.
- `conformance/core-architecture.json` is the machine-readable architecture registry. Update it with approved architectural changes.
- [CrossJS foundational architecture](CROSSJS-FOUNDATIONAL-ARCHITECTURE.md) is the detailed unified multi-domain architecture proposal. It elaborates how scientific computing/RAPIDS-inspired capabilities, EARTH/geospatial capabilities and future domains share the six-layer platform. Until its formal adoption is recorded through the architecture evolution process, this proposal does not supersede this normative document or authorize implementation, source relocation, public exports or dependency changes.


## Physics as a first-class domain

Physics belongs in L3 domain as an independent simulation domain, alongside and interoperable with numerical computing, geometry, geospatial and visualization. It is not a submodule of GIS or rendering. It may consume foundation quantities, dtypes, storage, collections, numerical primitives, lifecycle and compute capabilities; it may compose with geometry/geospatial coordinates and visualization through explicit contracts. Those domains must not become prerequisites for the physics core.

Keep physical model semantics independent from environment clocks, browser animation frames, input devices, renderers, WebGPU/CUDA/WASM providers and native engines. Define explicit contracts for dimensions/units, coordinate frames, simulation time, state, force/field models, integration, constraints, collision/contact and solver capabilities. A physics world should be runnable headlessly and reproducibly; renderers subscribe to state or snapshots rather than owning simulation state.

Treat rigid-body mechanics, particle systems, field-based models, ordinary differential equation solvers, fluid/continuum mechanics and finite-element methods as distinct capability families. Do not promise one monolithic engine or imply that a 2D collision engine covers general scientific physics. Cross-domain integrations must state coordinate transforms, unit conversions, time bases, numerical tolerances and ownership explicitly.
