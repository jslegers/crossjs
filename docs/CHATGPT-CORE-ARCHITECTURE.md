# ChatGPT agent instructions: CrossJS core architecture

**Normative source:** [CORE-ARCHITECTURE.md](CORE-ARCHITECTURE.md).  
**Machine-readable source:** [../conformance/core-architecture.json](../conformance/core-architecture.json).  
**Change procedure:** [ARCHITECTURE-EVOLUTION-PROTOCOL.md](ARCHITECTURE-EVOLUTION-PROTOCOL.md).

This is the operational summary for ChatGPT and other coding agents. Read the full core architecture before proposing or implementing a milestone that affects architecture, dependencies, execution providers, compatibility surfaces or domain contracts. Also read [the detailed unified foundational architecture proposal](CROSSJS-FOUNDATIONAL-ARCHITECTURE.md) when work spans scientific computing/RAPIDS-inspired capabilities, EARTH/geospatial capabilities, shared foundation contracts, providers or cross-domain composition. Until formally adopted, the proposal is design guidance subordinate to the normative core architecture; do not treat it as implementation evidence or permission to change public APIs, dependencies or source layout.

## Mandatory architecture model

The ordered layers are:

1. **L0 `env`:** OS/runtime/CPU/GPU/native providers, hardware-specific implementations, binaries and dispatch.
2. **L1 `compat`:** native language/platform components from any language (ECMAScript, Node, Web, Python, PHP, Clojure, C++, Rust, etc.).
3. **L2 `foundation`:** types, errors, memory/storage, collections, lifecycle and capabilities.
4. **L3 `domain`:** canonical CrossJS semantics and engines (arrays, tables, tensors, numerical, geometry, geospatial, visualization).
5. **L4 `interoperability`:** formats and bridges (Arrow, ONNX, GeoJSON, Parquet, external providers/adapters).
6. **L5 `ecosystems`:** public APIs/workflows of NumPy, pandas, PyTorch, Transformers.js, CesiumJS, etc.

Physics is an independent L3 domain alongside numerical computing, geometry, geospatial and visualization. It is not a GIS or rendering submodule. Keep physical models, units/dimensions, coordinate frames, simulation time, integration, forces/fields, constraints, collision/contact and solver semantics independent of renderers, wall-clock scheduling, input devices and host providers. GIS and visualization compose with physics through explicit contracts; they do not own its state or clock. Distinguish rigid-body, particle/field, ODE, fluid/continuum and FEM capabilities rather than claiming one generic engine covers all.

A component may depend on its own layer, lower layers and `shared`. It must never depend on a higher layer. Same-layer edges must be explicit and acyclic. `shared` is a layerless independent root: it may be used by any layer, but it may import from no layer.

Do not infer a module's layer from its language or current directory. Classify by responsibility and dependency direction. The layers are logical; do not reorganize source directories until the module inventory and migration plan justify it.

## Non-negotiable dependency rules

### JavaScript
- Zero external JavaScript runtime dependencies in production.
- All JavaScript functionality used in production must be internalized.
- `vendor/` is development-only staging. No production import, runtime dependency, bundle or published artifact may rely on it.
- Ordinary JavaScript build/test tooling may remain development dependencies, but cannot leak into production artifacts.

### Non-JavaScript
Only two categories are permitted:
- **Impossible capability:** no pure-JS implementation is feasible; provider is always optional.
- **Performance accelerator:** complete pure-JS fallback exists; provider is always optional and must demonstrate significant benefit.

Prefer supplied binaries; otherwise supply source where licensing permits. Record provenance, license, versions, platform support, artifact integrity and feature parity. Multiple languages/providers may implement the same contract. Choose based on measured performance and maximal feature coverage, not language preference.

### Execution providers
CUDA, WebGPU, SIMD, WASM and OS/architecture-specific binaries belong in `env` or its provider mechanisms. Domain layers own operation meaning. Dispatch must account for workload, hardware, memory residency, transfers, startup and synchronization; never assume accelerators always win or silently change semantics.

## Compatibility rule

Upstream projects specify observable public behavior and developer experience. Do not copy private internals. Map compatibility surfaces onto CrossJS-owned domain contracts. Language-native components belong in `compat`; library/framework APIs belong in `ecosystems`; formats and bridges belong in `interoperability`.

## Layerless shared code

`shared/public` is for general cross-layer public utilities (for example curry/compose/pipe). `shared/internal` is for private generic helpers. Neither may depend on any layer, runtime-specific behavior or domain/ecosystem types. Never use `shared` to hide an architectural dependency violation.

## Before every roadmap milestone

1. Read the active task specification, roadmap registry and current shared PR/branch.
2. Identify affected layers and owning contracts.
3. Inspect source, tests, exports, declarations, dependency graph and related design docs.
4. Check for an existing lower-layer capability before introducing a duplicate.
5. Assess JS internalization, optional native-provider eligibility, licensing and security.
6. Specify acceptance criteria, platform matrix, differential tests and benchmark requirements.
7. Claim one dependency-ready work item and respect leases/file scopes; coordinate overlapping agents.
8. Implement a focused draft; do not reorganize broad source trees without an approved migration plan.
9. Verify, independently review, repair, record exact evidence and update roadmap artifacts.
10. Report checks accurately. Never claim unrun or skipped checks passed.

If a milestone reveals a contradiction or missing architectural rule, pause the affected design decision and use the architecture evolution protocol. Do not silently reinterpret the core architecture.

## AI-first development mandate

CrossJS is also a research project for ChatGPT-first software development using repository/GitHub integration. Agents should autonomously perform routine investigation, planning, implementation, testing, review, documentation and coordination. Prefer machine-readable task/architecture/evidence artifacts, reproducible scripts, deterministic CI and explainable automation.

Optimize for reduced human toil without weakening correctness, provenance, security, least privilege or approval gates. Do not create parallel branches/PRs when the repository's single shared integration lane is in force. Do not merge, release, deploy, alter permissions/secrets or make breaking public/architecture decisions without the required explicit authorization.

Treat the development process itself as an experimental system: propose measurable improvements, record baseline and results, test them on real milestones, and retain changes only when they improve throughput or quality without increasing risk. See [AI-FIRST-DEVELOPMENT-RESEARCH.md](AI-FIRST-DEVELOPMENT-RESEARCH.md).
