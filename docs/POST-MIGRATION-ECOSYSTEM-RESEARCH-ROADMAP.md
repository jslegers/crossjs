# Post-migration ecosystem research roadmap

**Status:** Planned; research execution is deferred until architecture migration closeout.  
**Program ID:** ECO-POST-001  
**Integration lane:** `dev/architecture-audit-quality` → PR #197 → `main`  
**Start gate:** `ARCH-MIG-014` is complete, exact-head validation passes, migration risks are closed or explicitly accepted, and the human–AI production-readiness review agrees that migration is finished.

## Purpose

Conduct a distinct, evidence-led research programme into selected external projects, organizations and real integration examples. Its purpose is to improve CrossJS's architecture, portability, interoperability, capability contracts, engineering workflows and ecosystem strategy after the foundational migration—not to expand the migration itself.

The programme must derive an independent CrossJS design. External projects are behavioral, architectural and engineering references only. Their implementation internals, private APIs, source code and dependency trees are not adoption targets. No source copying, dependency addition, API-parity promise or implementation commitment follows from inclusion in this roadmap.

The normative CrossJS architecture remains:

`env → compat → foundation → domain → interoperability → ecosystems`, plus the layerless `shared` area. Research must respect the six-layer dependency direction, CrossJS's JavaScript-internalization policy, and the optional-provider rules for non-JavaScript implementations.

## Explicit sequencing and non-goals

- This roadmap is **not part of ARCH-MIG-001–014** and must not delay, compete with, or change migration acceptance criteria.
- No detailed target-specific implementation, source relocation, new compatibility surface, provider, public API or dependency is authorized before the start gate.
- The current migration branch may contain this roadmap as planning documentation only. Research execution begins after `ARCH-MIG-014`.
- The physics architecture programme remains a separate post-migration roadmap. This programme may identify shared requirements but must not absorb physics design or implementation.
- Existing RAPIDS-informed CI, documentation, memory-provider and GPU-algorithm work remains governed by its own migration/engineering work items. Reuse its evidence where relevant; do not duplicate or silently supersede it.
- A target is not automatically relevant just because it is listed. Repository inventory and evidence-based relevance filtering precede deep audits.
- Do not infer cross-platform support from language bindings or README claims. Verify build targets, runtime paths, CI matrices, codecs, native dependencies and published artifacts independently.

## Research targets

### A. Geospatial, numerical, data and integration references

| Target | Initial research focus |
|---|---|
| [CesiumGS](https://github.com/CesiumGS) | CesiumJS, Cesium Native, 3D Tiles and related format/tooling repositories; math/geometry ownership, streaming, asynchronous execution, rendering separation, native portability, open geospatial formats and JS/C++ boundary design. |
| [TensorFlow](https://github.com/tensorflow) | TensorFlow core and TensorFlow.js; tensor semantics, device/backend abstraction, CPU/WebGL/WASM/WebGPU/Node/native execution, model conversion, distributed execution, interoperability and runtime-specific conformance. |
| [mljs](https://github.com/mljs) | Organization-wide inventory followed by focused numerical/ML packages such as matrices, PCA, distances, clustering, optimization, signal processing and model algorithms; modularity, browser/Node support, API consistency and package maintenance. |
| [Eduardo Leão](https://github.com/eduardoleao052) | Inventory the public repository portfolio first; select only repositories with demonstrable relevance to CrossJS architecture, interoperability, numerical/geospatial computing, portability or engineering automation. |
| [Felipe Carrillo](https://github.com/felipecarrillo100?tab=repositories) | Inventory the complete public repository portfolio first; examine relevant wrappers, cross-platform bridges, React/UI integrations, standards-based symbol/data work and small focused libraries without assuming all repositories are relevant. |
| [luciadria-react-app](https://github.com/jslegers/luciadria-react-app) | Inspect the actual source, declarations, dependency versions, React integration, build setup and compatibility assumptions. Treat the current repository as an integration example, not as evidence of a maintained production architecture until verified. |

### B. Hugging Face ecosystem

[Hugging Face](https://github.com/huggingface) is an additional first-class research target. Begin with a complete public organization repository inventory and classify repositories by domain, language, runtime, maturity, license, maintenance and architectural relevance. Deep-audit a representative set, including (but not limited to):

- **Model APIs and task surfaces:** [Transformers](https://github.com/huggingface/transformers), [Transformers.js](https://github.com/huggingface/transformers.js), [Diffusers](https://github.com/huggingface/diffusers), [timm](https://github.com/huggingface/pytorch-image-models), Sentence Transformers and task-specific libraries.
- **Hub, artifacts and transport:** [huggingface_hub](https://github.com/huggingface/huggingface_hub), [Xet Core](https://github.com/huggingface/xet-core), [hf_transfer](https://github.com/huggingface/hf_transfer), Hub APIs/CLI and repository metadata/versioning.
- **Data and serialization:** [Datasets](https://github.com/huggingface/datasets), [Tokenizers](https://github.com/huggingface/tokenizers), [Safetensors](https://github.com/huggingface/safetensors), Arrow/Parquet integration, sharding, streaming, cache and dataset/model cards.
- **Execution, training and optimization:** [Accelerate](https://github.com/huggingface/accelerate), [Optimum](https://github.com/huggingface/optimum), [PEFT](https://github.com/huggingface/peft), [Kernels](https://github.com/huggingface/kernels), hardware-specific Optimum backends, exporters and inference engines.
- **Evaluation, serving and applications:** Evaluate, Text Embeddings Inference, Gradio, smolagents, Spaces, inference-provider abstractions, endpoint interfaces and relevant deployment tools.
- **Engineering and documentation:** organization-wide CI/release practices, multi-language build/test matrices, documentation generation, model integration contracts, contribution automation and agent-facing repository guidance. Give [transformers-mic](https://github.com/huggingface/transformers-mic) special attention as a proposed executable model-integration-contract pattern: version-pinned Hub contracts and slim fixtures run in framework CI, with reviewed expected outputs and full-checkpoint/nightly validation kept distinct from fast PR smoke checks.

The Hugging Face review must explicitly investigate:
1. Model and dataset repository contracts: immutable revisions, branches/tags, commit identity, cards/metadata, provenance, gated/private access and reproducible retrieval.
2. Large-artifact storage and transport: Git LFS compatibility, Xet chunking/deduplication, sharding, resumable transfer, caching, integrity verification and resource limits.
3. Data and tensor interchange: Arrow/Parquet, tokenizer assets, tensor naming/layout/dtype, safetensors metadata and validation, quantization and conversion loss.
4. Model/task contracts: preprocessing, tokenization, model configuration, task-specific inputs/outputs, multimodal payloads, generation/streaming and version compatibility.
5. Execution abstraction: CPU/GPU/accelerator backends, device placement, provider capability discovery, compilation/export, batching, memory pressure and observable fallback behavior.
6. Cross-runtime delivery: Python, JavaScript, browser, Node, WASM, mobile/edge and native implementations; distinguish shared semantics from runtime-specific implementations.
7. Trust and security: safe model loading, serialization attack surface, remote code execution opt-ins, supply-chain provenance, licenses, model/dataset usage restrictions and artifact verification.
8. Quality systems: model integration tests, backend conformance, numerical tolerances, golden fixtures, performance reporting, reproducible CI, release compatibility and documentation traceability.

Initial public evidence already indicates several promising seams: Datasets documents Arrow-backed processing, memory-mapped data, streaming and multi-framework conversion; Transformers.js provides browser inference and selects environment-appropriate ONNX Runtime packages for Node versus browsers; Tokenizers spans Rust and multiple language/runtime surfaces; Optimum separates hardware-specific optimization from higher-level model APIs; Xet Core supplies chunk-based storage and backwards-compatible Hub integration; and Hugging Face's documentation exposes multiple inference providers and local/managed execution choices. The separate `transformers-mic` prototype is particularly relevant to CrossJS conformance engineering: it proposes executable, version-pinned model usage contracts, slim fixtures for fast CI, reviewed output expectations and separate full-checkpoint/nightly validation. These are research leads, not completed audit conclusions.

## Milestones and dependencies

All milestones below are post-migration. They may be parallelized only when their evidence and file scopes are disjoint.

| ID | Milestone | Dependencies | Exit criteria |
|---|---|---|---|
| ECO-POST-001 | Establish target inventory and evidence register | ARCH-MIG-014 | Enumerate relevant repositories, default branches, languages, licenses, maintenance signals, release/build systems, runtime targets and source links. Individual profiles are inventoried before relevance filtering. Every selected repository has a reason for inclusion; excluded repositories and exclusions are recorded. |
| ECO-POST-002 | Complete target-specific architecture and portability audits | ECO-POST-001 | For each selected target, map public responsibilities, data models, module boundaries, platform/runtime matrix, native/optional dependencies, execution providers, lifecycle and failure semantics, build/release/test/docs practices, security and license provenance. Separate verified behavior from documentation claims and unknowns. |
| ECO-POST-003 | Cross-target contract and interoperability synthesis | ECO-POST-002 | Compare common concepts and incompatible semantics across targets. Produce a capability matrix and candidate contracts for tensors, arrays, tables, geometry, CRS, model artifacts, datasets, tokenization, execution providers, memory, streaming, serialization, versioning and error/fallback behavior. Do not flatten incompatible abstractions into a lowest-common-denominator API. |
| ECO-POST-004 | Map findings onto CrossJS layers and resolve architectural choices | ECO-POST-003 | For each finding, identify the appropriate CrossJS layer and dependency direction; record adopt/adapt/reject decisions with evidence, costs, risks, alternatives and unresolved questions. Preserve independent internals and JavaScript baseline policy. Identify where optional non-JS providers are justified and where a JS fallback is mandatory. |
| ECO-POST-005 | Produce prioritized domain/ecosystem roadmaps | ECO-POST-004 | Publish separate, dependency-ordered proposals for high-value capability areas, each with scope, non-goals, milestones, public contracts, compatibility profiles, test/conformance plan, benchmark plan, licensing/provenance checks, risks and acceptance criteria. No implementation is implied. |
| ECO-POST-006 | Human–AI review and research closeout | ECO-POST-005 | Review conflicting evidence and trade-offs, resolve or explicitly defer open decisions, validate source links and claims, record limitations, and obtain explicit human approval before any resulting implementation work is registered. |

## Required audit method

For every selected repository or subsystem:

1. Pin the examined branch/commit and capture source URLs, dates and relevant release versions.
2. Inspect source, package/build manifests, lockfiles, CI workflows, tests, declarations, generated artifacts, documentation and licenses—not README claims alone.
3. Build a capability/runtime matrix covering browser, Node, workers, WASM, native/mobile, OS/CPU architecture and accelerators where applicable.
4. Trace real dependency and data-flow boundaries, including dynamic loading, optional integrations, codecs, native binaries and distribution constraints.
5. Record observable API/semantic behavior and executable fixtures. Distinguish specification, implementation behavior, tests and marketing/documentation claims.
6. Evaluate correctness, numerical stability, determinism, precision, performance, memory ownership, copies/transfers, streaming, concurrency, error handling and fallback behavior.
7. Evaluate maintainability: release cadence, supported versions, CI coverage, test quality, issue/PR health, documentation automation and migration policy.
8. Evaluate security, license compatibility, attribution, model/dataset licenses, provenance and whether any code or data can legally be reused. Default to reference-only.
9. Record findings as **verified**, **partially verified**, **unverified** or **rejected**; attach evidence and confidence. Do not promote unknowns to facts.
10. Derive CrossJS contracts independently. Use differential tests against upstream behavior only where a public compatibility profile is intentionally proposed.

## CrossJS decision criteria

Every recommendation must be scored or explicitly discussed against:

- Correctness and semantic clarity.
- Portability across browser, Node, workers, WASM and supported native runtimes.
- Interoperability with existing formats and ecosystems.
- Performance on representative workloads, including transfer/copy overhead and cold-start costs.
- Memory ownership, lifecycle, concurrency and resource observability.
- Layer fit and dependency direction.
- Extensibility without vendor lock-in or monolithic abstractions.
- Maintainability, testability and documentation quality.
- Security, provenance and license compatibility.
- Implementation cost, migration risk and measurable user value.

No recommendation may weaken the following invariants: no external JavaScript production dependency; optional non-JavaScript acceleration only under the approved policy; no silent semantic conversion, data copy, device transfer or fallback; no claims of parity without executable evidence; and no upward/circular layer dependency.

## Deliverables

- A repository inventory and source/evidence register.
- Individual target audit reports and machine-readable capability/runtime matrices.
- A cross-target comparison and interoperability contract proposal.
- An architecture decision record for each material adopt/adapt/reject choice.
- Prioritized, independent implementation roadmaps for approved capability areas.
- Conformance fixtures and benchmark proposals, with clear distinction between research evidence and implemented support.
- A final limitations, risks, provenance and unresolved-questions report.

## Registration and ownership

The canonical work registry is `docs/ROADMAP-WORK-REGISTRY.json`. This roadmap is deliberately stored separately from the active migration plan. Its registry entry (`ECO-POST-001`, dependent on `ARCH-MIG-014`) must be added after the current documentation/registry owners release their active claims on that file. Do not edit or overwrite their claimed registry scope to register this work prematurely.

## Initial source set

- https://github.com/CesiumGS
- https://github.com/tensorflow
- https://github.com/mljs
- https://github.com/eduardoleao052
- https://github.com/felipecarrillo100?tab=repositories
- https://github.com/jslegers/luciadria-react-app
- https://github.com/huggingface
- https://huggingface.co/docs
- https://huggingface.co/docs/datasets
- https://huggingface.co/docs/transformers.js
- https://huggingface.co/docs/huggingface_hub
