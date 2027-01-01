# Earth port architecture (from Photon)

**Status:** First-draft architecture · development-lane · 2027-01-01  
**Rename:** Luciad Photon concepts → CrossJS **`earth`** (no `photon` / `luciad` public names).  
**License presumption:** Maintainer asserts a lawful license to use the Photon sources as reference for this port.  
**Implementation rule:** **Do not ship C++.** Target **pure JavaScript** first, then optional **WebAssembly** and **WebGPU** providers behind one contract.

This is not a completion claim. It is the integration plan for agent-owned implementation on `dev/architecture-audit-quality`.

## Goals

1. Re-express Photon-class geospatial visualization capabilities as a **CrossJS domain adapter** named **earth**.
2. Keep CrossJS core (data / numerical compute / ML interop) free of mandatory native deps.
3. Match CrossJS patterns: CJS+ESM, optional providers, evidence-backed tests, clean public contracts.
4. Prefer readable pure-JS for correctness; move hot paths to WASM/WebGPU only when benchmarks justify it.

## Non-goals

- Vendoring or compiling the original C++ tree into the repo.
- Claiming LuciadRIA or Photon API compatibility.
- Making WebGPU mandatory for basic geodesy or discretization.
- Replacing existing `util` geodesy/CRS helpers overnight (extend and adapt; do not break public APIs without approval).

## Target stack

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **Contract** | Pure JS (CJS/ESM) + TypeScript declarations | Public `earth` API, types, errors |
| **CPU reference** | Pure JS | Geodesy, discretize, tessellate decisions, spatial indexes — authoritative correctness |
| **Accelerated CPU** | Optional WASM (later) | Same contracts; faster densify/tessellate/terrain |
| **GPU** | Optional WebGPU (later) | Line/area/mesh/icon techniques, terrain, post-fx (FXAA, lighting) |
| **Fallback** | WebGL2 only if required for reach | Not the primary port target |

Runtime selection follows existing CrossJS provider style: capability detect → explicit option → CPU reference always available.

## Component mapping (Photon → earth)

| Photon component | `earth` module (proposed) | Port priority | Primary target |
|------------------|---------------------------|---------------|----------------|
| base (buffers, shapes, KD/octree, color) | `earth/core` | P0 | Pure JS |
| geodesy (projections, ellipsoid) | `earth/geodesy` | P0 | Pure JS (align with `util` geodesy) |
| discretizer | `earth/discretize` | P0 | Pure JS |
| tessellator | `earth/tessellate` | P1 | Pure JS → WASM candidate |
| shapepainter techniques | `earth/paint` | P1 | WebGPU shaders + JS command buffer |
| graphics (shaders, FXAA, lighting) | `earth/gpu` | P1 | WebGPU WGSL (from GLSL ideas) |
| map / scenepainter | `earth/map` | P2 | Pure JS scene graph + GPU backend |
| terrain / grid / tiles | `earth/terrain` | P2 | JS + GPU; 3D Tiles/b3dm as optional |
| dataloader / imageio / parsers | `earth/io` | P2 | Pure JS; reuse CrossJS IO where possible |
| log | use CrossJS / host logging | — | — |

Public package surface (aspirational):

- `crossjs/earth` — aggregate
- `crossjs/earth/geodesy`, `…/discretize`, `…/tessellate`, `…/map`, `…/gpu` — subpaths as they stabilize

## Naming

| Avoid in public API | Use |
|---------------------|-----|
| `photon`, `luciad`, `LCD`, LuciadRIA types | `earth`, CrossJS vocabulary |
| GLES2-centric type names | WebGPU / neutral names |
| Internal SWIG/IDL names | JS-idiomatic classes and functions |

Internal research notes may cite Photon component names for traceability; **published** docs and exports must use `earth`.

## Design principles (from Photon docs, rephrased)

1. **Model vs world:** densify/interpolate in model (geodetic) space; transform to world/projected space carefully.
2. **Anti-meridian & projection borders:** split geometries; binary-search boundaries; never assume a single continuous chart.
3. **Discontinuity detection:** mid-point distance ratios to detect chart wraps.
4. **Painter passivity:** painting is driven by explicit updates (O(1) style batching goals); host owns data change detection.
5. **Tessellation policy:** outline/fill/extrude matrix decides when lines need tessellation vs gridded paths (encode as pure data + tests).
6. **CPU authority:** GPU paths are accelerators; numerical geodesy tests run on CPU reference.

## Implementation phases

### Phase 0 — Contracts & scaffolding (this PR track)

- Architecture doc (this file)
- `docs/EARTH-ROADMAP.md` milestone list aligned with work registry style
- Empty/minimal `src/earth/` module shell exporting a version + capability probe
- Conformance note: no Luciad API claim

### Phase 1 — Geodesy + discretize (pure JS)

- Ellipsoid + common projections needed by discretizer tests (reuse/extend `util` geodesy where equivalent)
- `discretizeLine` / `discretizeRing` with meridian split and projection-domain clip
- Golden tests from **independently generated** fixtures (do not require proprietary binary assets)

### Phase 2 — Tessellate + core mesh

- Ear-clip / constrained tessellation for fills; extrude helpers
- Decision table tests (closed/extruded/line/fill combinations)

### Phase 3 — WebGPU paint backend

- WGSL ports of line, area, icon, mesh techniques (clean-room shader text under `earth` names)
- JS-side buffer layout + batching matching CrossJS buffer ownership rules
- Feature-detect `navigator.gpu`; skip tests when unavailable

### Phase 4 — Map/scene/terrain

- Camera, layer paint order, light
- Optional terrain elevation and tile pipelines

### Phase 5 — WASM acceleration (optional)

- Only after Phase 1–2 have stable tests: compile **our** C or Rust reimplementation (not the original tree) to WASM for hot loops

## CrossJS integration rules

- **Layer:** domain-adapters (see interoperability architecture)
- **Maturity:** start `planned` → `partial` with tested surfaces listed explicitly
- **Interop kinds:** `data-format-memory-interoperability`, `optional-external-runtime-adapter` only if a host GPU/WASM runtime is required; pure JS paths are `native-crossjs`
- **Memory:** use CrossJS NumericStorage / typed-array ownership vocabulary for vertex buffers
- **Agents:** implement on shared development branch; humans approve scope and production merge

## Suggested registry-style milestones

| ID | Title | Depends |
|----|-------|--------|
| EARTH-000 | Scaffold `src/earth` + docs + capability probe | — |
| EARTH-001 | Geodesy projection set + ellipsoid tests | EARTH-000 |
| EARTH-002 | Line discretizer (meridian + border) | EARTH-001 |
| EARTH-003 | Tessellation policy + fill triangulate | EARTH-002 |
| EARTH-010 | WebGPU device bootstrap + hello triangle in earth | EARTH-000 |
| EARTH-011 | WebGPU line technique | EARTH-003, EARTH-010 |
| EARTH-012 | WebGPU area/mesh techniques | EARTH-011 |
| EARTH-020 | Map camera + layer paint order | EARTH-012 |

## Risk notes

- **Scope size:** Photon is ~1.6k files; port is multi-milestone, not a single PR.
- **Shader dialect:** GLES GLSL → WGSL is a rewrite, not a copy-paste.
- **API expectation:** Users must not expect LuciadRIA drop-in behavior.
- **License hygiene:** Keep attribution files as required by the lawful license; do not reintroduce C++ sources into the JS tree.

## Immediate next implementation step

EARTH-000: add `src/earth` shell (CJS/ESM), `types/earth.d.ts` stub, capability probe (`hasWebGPU`, `backends: ['js']`), and wire a minimal test so CI can track the module without claiming geodesy parity.
