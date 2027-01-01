# RAPIDS and portable ecosystem engineering research

**Status:** Research first draft; not an implementation approval.
**Prepared:** 2027-01-01
**Scope:** RAPIDS.ai workflow, documentation, GPU/memory and portable JS/WASM opportunities; review of recovered Copilot ecosystem-contract material.

## Executive findings

The strongest near-term transfers are engineering patterns, not source-code imports:

1. Adopt a fail-closed, dependency-complete CI gate; retain CrossJS's impact planner and add validation that the final gate covers every required job.
2. Adopt reusable workflow composition, exact-commit artifact provenance/reuse, resilient transient-operation retries, compiler caching, least-privilege permissions and immutable action/workflow pins.
3. Treat documentation as a generated build product assembled from authoritative source, declarations, schemas, native API metadata and conformance evidence. Keep CrossJS contracts and registries authoritative; Sphinx is a possible publication renderer, not the contract database.
4. Use RMM as a reference for resource-based memory allocation, pools, ownership, alignment, lifetimes and stream ordering. Do not copy CUDA-specific semantics into a provider-neutral contract.
5. Use nvForest as a bounded first algorithm feasibility study: portable decision-tree inference with JS CPU, WASM CPU and optional WebGPU implementations sharing one model representation and conformance suite.
6. Treat cuCIM algorithms separately from codecs and I/O. Image operations are portable; specialized native codecs, whole-slide formats and accelerated I/O need separate feasibility and licensing work.
7. Treat Dask-CUDA as an orchestration reference for worker/device affinity, memory limits, spilling and scheduling, not as an algorithm-to-GPU compiler or a candidate for wholesale porting.
8. Keep ecosystem compatibility workflow-scoped and evidence-backed. Do not equate products or claim broad parity from a package name.

## Source repositories and evidence

### RAPIDS GitHub Actions

- [rapidsai/gha-tools](https://github.com/rapidsai/gha-tools)
- [gha-tools README](https://github.com/rapidsai/gha-tools/blob/main/README.md)
- [PR job dependency checker](https://github.com/rapidsai/gha-tools/blob/main/tools/rapids-check-pr-job-dependencies)
- [PR artifact retrieval](https://github.com/rapidsai/gha-tools/blob/main/tools/rapids-get-pr-artifact)
- [rapidsai/shared-workflows](https://github.com/rapidsai/shared-workflows)
- [changed-files workflow](https://github.com/rapidsai/shared-workflows/blob/main/.github/workflows/changed-files.yaml)
- [matrix workflow](https://github.com/rapidsai/shared-workflows/blob/main/.github/workflows/compute-matrix.yaml)
- [checks workflow](https://github.com/rapidsai/shared-workflows/blob/main/.github/workflows/checks.yaml)
- [PR builder workflow](https://github.com/rapidsai/shared-workflows/blob/main/.github/workflows/pr-builder.yaml)

**Observed patterns and CrossJS adaptation**

- A final PR-builder job aggregates all required jobs and runs even when upstream jobs fail. This prevents a newly added validation job from silently escaping the required status check.
- A dependency checker verifies that the final job depends on the expected set of jobs. CrossJS should validate this invariant automatically.
- Artifact retrieval across PRs enables integration jobs to consume artifacts built by another repository or PR. CrossJS should key artifacts to immutable source commit, target platform, toolchain, ABI and build configuration; reject ambiguous or mismatched artifacts.
- Changed-file classification and matrix generation allow a shared workflow to select relevant work. CrossJS already has impact planning; retain it and improve reusable composition rather than replacing it with RAPIDS logic.
- Retry wrappers are appropriate for transient network/package/artifact operations only. Retries must be bounded, observable and restricted to idempotent or safely repeatable operations; they must not mask deterministic test failures.
- Compiler caching such as sccache can reduce C/C++/Rust/WASM build cost. Cache keys must include compiler/toolchain, target, flags, SDK and relevant source inputs; untrusted PRs must not be able to poison trusted release caches.
- Reusable workflows reduce duplicated policy but must be pinned to immutable reviewed refs. CrossJS should not copy floating `@main` references.
- CI permissions should be least-privilege; secrets should not be exposed to untrusted fork PR code; artifacts need provenance and retention policies.

**CrossJS-specific CI gate requirements**

The existing impact-aware planner and test ledger are complementary, not substitutes for a gate. The gate should:
- depend on every mandatory job, including static checks, runtime matrices, browser tests, type/API checks, architecture and documentation governance, package/tarball qualification, conformance and security checks;
- run with an always-style condition so failures and skips are observed;
- distinguish intentionally excluded jobs from required jobs that were unexpectedly skipped;
- fail on required failure, cancellation, timeout or unexplained skip;
- consume a machine-readable expected-job policy and impact-plan evidence;
- expose one stable branch-protection check;
- validate dependency closure so every required job is an ancestor of the gate;
- record exact commit SHA, workflow run, matrix dimensions, artifacts and skip rationale.

Do not force all expensive tests on every change. The impact planner decides what is applicable; the gate decides whether every applicable mandatory check completed acceptably.

### Documentation engineering

- [rapidsai/cugraph-docs](https://github.com/rapidsai/cugraph-docs)
- [Sphinx configuration](https://github.com/rapidsai/cugraph-docs/blob/main/docs/cugraph-docs/source/conf.py)
- [documentation build script](https://github.com/rapidsai/cugraph-docs/blob/main/ci/build_docs.sh)
- [documentation PR workflow](https://github.com/rapidsai/cugraph-docs/blob/main/.github/workflows/pr.yaml)

**Observed patterns**

- Sphinx assembles the site while different language toolchains generate their own API material.
- Breathe/Doxygen XML provides C++ reference content; Python API docs use autodoc/autosummary; MyST supports Markdown and notebooks provide executable examples.
- Expensive native API generation can be separated from final site assembly by publishing XML/build artifacts as inputs.
- PR previews and versioned publication separate review from release.

**CrossJS adaptation**

Use language-specific extractors, but one canonical machine-readable contract and documentation registry:
- JavaScript: JSDoc/source API extraction.
- TypeScript: declaration and export-condition extraction.
- C/C++: Doxygen XML and native ABI metadata.
- Rust: rustdoc JSON or stable generated metadata where available.
- WASM: module imports/exports, memory/table limits, feature requirements and ABI metadata.
- JSON schemas: generated schema reference and contract diagrams.
- Tests: link API/contract claims to named conformance tests and exact evidence.
- Examples: executable examples with runtime/platform metadata.

Build in stages: extract -> normalize -> validate -> render -> link-check -> preview -> versioned publish. Sphinx, if selected, is a renderer/publication tool; it must not become the authority for layer ownership, semantic contracts, ecosystem scope or dependency rules. Coordinate with the in-flight documentation architecture work; do not create a competing registry or generator.

### GPU and native projects

#### RMM

- [rapidsai/rmm](https://github.com/rapidsai/rmm)
- [RMM README](https://github.com/rapidsai/rmm/blob/main/README.md)

RMM's resource model is a reference for allocation/deallocation interfaces, resource composition, pools/suballocation, alignment, ownership, device buffers/vectors and stream-ordered allocation.

**Portable concepts:** allocator/resource interfaces, pool policies, arena/slab strategies, allocation metadata, explicit ownership and lifetime, allocation accounting, host/shared/device memory classification, capability queries and explicit synchronization requirements.

**Not directly portable:** CUDA stream handles, CUDA memory types, peer access, device-specific allocation guarantees, and assumptions that a JS ArrayBuffer or WebGPU buffer has identical lifetime/ordering semantics.

CrossJS should separate *storage location/domain* (host/shared/device) from *execution target* (CPU/WebGPU/CUDA/WASM/provider). Operations retain provider-independent meaning. No implicit copies, readbacks, synchronization or fallback after failure. Capability and lifetime contracts must state what is guaranteed versus provider-specific.

Potential implementations:
- pure JS: ArrayBuffer/typed-array pools and reusable arenas;
- shared memory: SharedArrayBuffer pools with explicit worker synchronization;
- WASM: linear-memory arenas, slabs and free lists;
- WebGPU: GPUBuffer pools with explicit usage, mapping and queue lifecycle;
- CUDA: optional native provider only if justified by performance and distribution constraints.

#### nvForest

- [rapidsai/nvforest](https://github.com/rapidsai/nvforest)

nvForest is a bounded decision-tree inference reference with CPU and GPU execution paths and model interoperability from ecosystems such as XGBoost, LightGBM, scikit-learn, cuML and Treelite. Public operation families include prediction, probability prediction, leaf/application output and per-tree results.

A feasible CrossJS study is an independently designed portable tree representation and parser/import adapters, with:
- pure JS reference CPU implementation;
- WASM optimized CPU implementation;
- optional WebGPU implementation;
- model import fixtures and differential results against trusted reference runtimes;
- float precision, missing-value/default-branch, categorical split, feature ordering, output shape, class ordering and model-version semantics specified;
- batch-size/model-size benchmarks including upload and transfer cost.

Do not assume GPU is faster: tree traversal can be branch-divergent, and small batches may favor CPU/WASM. Training is out of scope for the first experiment. Reuse public behavior and compatible model formats, not private nvForest internals.

#### cuCIM

- [rapidsai/cucim](https://github.com/rapidsai/cucim)

Separate portable image-processing semantics from native image I/O/codecs. Candidate algorithms include convolution/filtering, morphology, resampling, color transforms, histograms, segmentation primitives and multidimensional/tiled operations.

Pure JS is viable for correctness-first implementations; WASM/SIMD is useful for CPU throughput; WebGPU is promising for large regular workloads. Codec coverage (TIFF variants, JPEG2000, SVS/whole-slide and specialized formats), tiled pyramids, metadata, random access, compression, color profiles and I/O performance require separate studies. Browser APIs and WASM ports do not automatically provide native codec parity.

The upstream tree contains native and third-party integrations; any port or source reuse requires per-component license/provenance, build and dependency review. Prefer independent algorithms and fixtures; do not transplant a large dependency tree.

#### Dask-CUDA

- [rapidsai/dask-cuda](https://github.com/rapidsai/dask-cuda)

Dask-CUDA is worker deployment/orchestration for CUDA-enabled Dask, not a generic compiler that turns arbitrary computation into GPU kernels.

Portable design ideas include one worker per device, device affinity, memory limits, spilling, worker lifecycle, topology-aware placement, communication policy and distributed scheduling. CrossJS equivalents could coordinate Node worker threads, browser Web Workers, WASM workers and WebGPU devices. This requires a scheduler/worker contract and backpressure, failure, cancellation, resource accounting and transfer semantics. It is not a first GPU algorithm port.

## Portability matrix

These are qualitative feasibility judgements, not benchmark results or promises of parity.

| Capability | Pure JS | WASM | WebGPU | Main caveat |
|---|---|---|---|---|
| Memory resource abstractions | High | High | High | Exact device/stream semantics vary |
| Decision-tree inference | High | High | Medium | Branch divergence and batch size |
| Image-processing primitives | High | High | High | Numerical parity and transfer overhead |
| Specialized image codecs | Medium | Medium | Low | Format complexity, licenses, native dependencies |
| Worker/device orchestration | Medium | Medium | Medium | Host scheduling, isolation and device APIs |
| CUDA-specific memory semantics | Low | Low | Partial mapping | No equivalent CUDA runtime in browsers |

A pure JS fallback should be the semantic reference and always available for performance accelerators. WASM and WebGPU are optional execution providers chosen only when capabilities and measured workloads justify them. Native CUDA must remain optional; CrossJS must not require NVIDIA hardware or CUDA to use the portable feature.

## Recovered Copilot ecosystem-contract draft: review

The exact path `drafts/session-33a1e866/ecosystem-contract/` is not present in the current PR branch tree, and the repository has no other branch containing it at the time of this review. A related Copilot-generated ecosystem review was recoverable from the user's Library as a pasted Markdown artifact, but it is not proven to be the contents of that exact session folder. Therefore this section records an explicitly provisional review of the recovered material, not a claim that the named folder was audited.

**Accepted design details**
- Preserve normative order `env -> compat -> foundation -> domain -> interoperability -> ecosystems` and the layerless `shared` root. Hardware/runtime providers belong in env; formats/protocols/model/service bridges belong in interoperability. Logical layers do not require separate packages.
- Model products by workflow and keep LuciadFusion (server), LuciadLightspeed (desktop/native), LuciadRIA (browser), CesiumJS and ArcGIS Maps SDK profiles distinct. Avoid false 1:1 vendor equivalence.
- Scope SciPy by submodule/workflow (for example spatial, sparse, signal, FFT, interpolation and stats), not blanket parity.
- Keep PyTorch, TensorFlow/Keras, scikit-learn and JAX distinct; prioritize model/tensor interchange and bounded inference/preprocessing before broad training API parity. TensorFlow.js is distinct from Python TensorFlow.
- Treat pandas, GeoPandas, Shapely, Rasterio and xarray as distinct data-model/workflow targets. xarray is a valuable labeled multidimensional-array candidate for earth observation and scientific workloads.
- Prioritize Arrow/Parquet interoperability before claiming Polars/DuckDB lazy query semantics or query-engine parity.
- Keep OpenLayers, MapLibre GL JS, deck.gl, Turf.js and D3-geo distinct; they cover different rendering, vector-tile, GPU visualization, geometry utility and spherical projection surfaces.
- Track C++, Julia, Rust, R and Java ecosystems initially as reference implementations, provider technologies or interoperability endpoints; promote only with user/workflow demand and conformance fixtures.
- For C++ geospatial, GDAL/PROJ/GEOS are especially important reference/provider technologies; for Rust, stable data/layout formats, WASM/native providers and selected tensor/geometry exchange are more portable than mirroring Rust ownership APIs.

**Conditions and refinements**
- These are candidate profiles, not parity commitments, ranking by popularity or implementation approvals.
- Commercial product scope, access, licensing and test-fixture availability must be established before Fusion/Lightspeed compatibility work.
- Keep provider implementations in env and translation adapters in interoperability; do not create an `interoperability/providers` bucket that mixes ownership.
- Use the exact profile identifiers and current target registries; avoid duplicate or differently spelled aliases such as `luciad ria`.
- Research claims need pinned versions, dated upstream evidence and executable behavior fixtures before promotion from watchlist to committed compatibility target.

**Not accepted without further evidence**
- Any four-layer architecture that omits env or places compat above ecosystems contrary to current normative architecture.
- Broad ecosystem/API parity inferred from package names or a shared domain.
- Treating all GIS visualization products as interchangeable.
- Treating language-specific ownership/lifetime APIs as directly portable public JS APIs.
- Treating native libraries as automatically suitable for browser/WASM or production dependency inclusion.

## Limitations and follow-up verification

- Repository links above are research pointers; exact upstream commits, release tags, supported platform matrices, current API details and per-subtree licenses must be pinned before implementation.
- No upstream code has been copied and no runtime dependencies have been added.
- The recovered Copilot artifact is related ecosystem review text, not the exact requested session directory. The exact session draft still needs to be made available or its path/branch corrected for a line-by-line audit.
- This document is a first draft. It does not claim production readiness, performance gains, complete API compatibility or completed implementation.
