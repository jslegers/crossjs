# Physics domain architecture and engine research

**Status:** First research draft; not a production-ready design or implementation commitment.

## Executive recommendation

Add physics as a first-class L3 domain. It must not be hidden inside GIS, geometry, animation or visualization. GIS and visualization are important consumers and collaborators, but physics owns physical-model and simulation semantics.

Do not adopt a single monolithic engine as the architecture. Define composable contracts and capability families, then provide one or more implementations. Start with a portable pure-JavaScript baseline. Optional WASM SIMD, WebGPU, CUDA or native providers may accelerate workloads, but must not silently change numerical semantics or make the portable baseline unavailable.

## Why this matters

Physics provides reusable capabilities for GIS (gravity and environmental fields, terrain contact, moving agents, vehicle/robot motion, erosion/hydrology and time-dependent spatial phenomena), visualization (physically plausible motion, particle/field visualizations, interactive constraints and animation), scientific/data workflows (ODE integration, parameter sweeps, sensitivity analysis, calibration and reproducible outputs), robotics, engineering, games, digital twins, astronomy and education.

These are not all the same problem. A 2D rigid-body solver does not provide fluid dynamics, FEM, electromagnetic field solvers or orbital mechanics.

## Proposed architectural placement

| Concern | Owner | Notes |
|---|---|---|
| Domain-neutral vectors, matrices, numeric storage, lifecycle and compute capabilities | L2 foundation | Keep generic math separate from physical dimensions and laws. |
| Physical quantities, dimensions, unit-aware model semantics, simulation state/time, forces, torques, constraints, contacts, integration and solver semantics | L3 domain / physics | Headless and renderer-independent. |
| Geometry primitives and collision-shape representation | L3 domain / geometry | Reuse documented contracts; avoid duplicate polygon/vector semantics. |
| GIS reference systems, terrain and spatial environmental data | L3 domain / geospatial | Explicit transform between spatial and physics frames. |
| Visualization, scene adapters, rendering and picking | L3 domain / visualization | Consume snapshots/events; do not own solver state. |
| Wall-clock, animation-frame scheduling, workers and hardware providers | L0 env | Adapters/providers; never own physical laws. |
| Familiar external engine API compatibility | L1 compat, only if explicitly required | Not the canonical CrossJS physics model. |
| Simulation file formats and third-party solver interchange | L4 interoperability | Explicitly handle unsupported/lossy features. |

Physics may depend downward on foundation and laterally only through documented same-layer domain contracts. Geospatial and visualization may depend on physics contracts; physics must not depend on either.

## Physics capability taxonomy

1. **Physical foundations:** dimensions, units, coordinate frames, simulation time, state variables, mass, inertia, force, torque, energy, momentum and boundary conditions.
2. **Kinematics and dynamics:** position/orientation, velocity/acceleration, force/torque integration and reference-frame transforms.
3. **Rigid-body mechanics:** 2D/3D bodies, compound shapes, collision broad/narrow phases, contact manifolds, friction, restitution, joints/constraints and sleeping.
4. **Particle systems:** particle state, interactions, emitters, pair forces, neighborhoods and particle-field coupling.
5. **Fields and potentials:** gravitational/electrostatic/magnetic fields, vector/scalar fields, sources, potentials and force evaluation.
6. **Numerical solvers:** ODE integrators, fixed/adaptive stepping, stability/error control, tolerances, deterministic execution and reproducibility.
7. **Specialist models:** fluids, continuum mechanics, FEM, granular materials, thermodynamics and orbital/celestial mechanics. Each needs separate validation and should not be claimed by a generic mechanics API.
8. **Coupling and orchestration:** multi-model coupling, event detection, checkpoints, parameter sweeps and deterministic replay.

A physics capability profile should state dimensionality, units, supported shape/model types, integrator/solver, precision, determinism level, tolerance, boundary conditions, time-step policy, resource limits and unsupported cases.

## Reference assessment

### Matter.js

Repository: https://github.com/liabru/matter-js  
Observed package version: **0.20.0**  
License: **MIT**.

Matter.js is an original JavaScript 2D rigid-body engine. Its README documents rigid/compound/composite bodies, convex/concave hulls, mass/area/density, restitution, broad/mid/narrow collision phases, stable stacking, momentum conservation, friction/resistance, constraints, gravity, sleeping/static bodies, raycasting/region queries, time scaling and plugins.

Its source is usefully decomposed into body, collision, constraint, core, factory, geometry and render concerns. That decomposition reinforces the need to separate mechanics from rendering and host scheduling. Its API and internals are a behavioral reference, not the architecture to copy wholesale.

**Recommended strategy: selective behavioral compatibility and independent implementation.**
- First target: 2D rigid-body behavior and fixtures.
- Reproduce selected public semantics for bodies, composites, collision filters, contacts, constraints, raycasts, friction/restitution, sleeping and engine stepping.
- Keep renderer, mouse/touch integration, demo runner and plugin loader out of the physics core.
- Evaluate determinism, stability, tunneling, high-speed collision, stacking, compound concave geometry, mass/inertia and time-step sensitivity with differential tests.
- Do not infer 3D, fluid, FEM, particle-field or general scientific solver support from Matter.js.

No external JavaScript runtime dependency should be added. MIT licensing makes selective source reuse legally simpler than copyleft alternatives, but it does not override CrossJS's production-JS internalization rule or provenance and notice requirements.

### Physics Simulation Engine (pSEngine)

Repository: https://github.com/explorablescience/PhysicsSimulationEngine  
Package metadata: version **3.1.0**; main entry **./src/app.js**.  
Latest observed source commit: **592000c6d4e9a7160b618514a7d28d1fa847f7bc** (2022-06-04).

The README presents pSEngine as an educational physics/mathematics simulation and animation library. Its workflow emphasizes abstracting the update loop, drawing, color handling and LaTeX display. It uses p5.js for canvas drawing and MathJax for mathematical notation. Examples include an electric-field visualization and a solar-system simulation.

This makes it a useful **simulation-authoring and educational-presentation reference**, not yet evidence of a general-purpose, validated physics solver. The README does not specify solver algorithms, integration order, accuracy, stability, determinism, units or quantitative validation.

**Important licensing blocker:** GitHub repository metadata identifies GPL-3.0 and the checked-in LICENSE is GNU GPL version 3. However, package.json says MIT and the README paraphrases a permissive copyright-notice-only condition. These statements conflict. Until the copyright holder clarifies the actual licensing in writing, CrossJS must conservatively treat the source as GPL-3.0 and must not copy, port or internalize it. This is a material provenance/legal review item.

The package metadata also references a legacy MecanicaScience repository URL and old webpack 4 / webpack-dev-server 3 build tooling. The latest observed commit is old enough that maintenance and compatibility should be re-evaluated before deeper adoption.

**Recommended strategy: reference-only.** Study authoring abstractions, simulation lifecycle and educational presentation. Do not use p5.js or MathJax as physics dependencies; those are presentation integrations.

## CrossJS design principles

- **Headless first:** a simulation world must run without DOM, canvas, renderer or browser animation loop.
- **Explicit simulation clock:** distinguish simulation time, wall-clock time and render cadence. Support fixed stepping first; define adaptive stepping separately.
- **Explicit units and dimensions:** avoid silently combining incompatible quantities or conflating CRS coordinates with physical distances.
- **Explicit coordinate frames:** GIS CRS, local tangent frames, body-local frames and world frames differ. Transformations must be declared and testable.
- **Numerical transparency:** document precision, integrator, tolerance, stability limits and deterministic guarantees. Never imply bitwise determinism unless measured and guaranteed.
- **No hidden transfers or fallbacks:** solver selection, storage transfers, GPU readbacks and provider failure must be observable.
- **Separate model and presentation:** renderers observe snapshots/events; they do not own canonical state or advance the simulation clock.
- **Composable models:** rigid bodies, particles, fields and specialist solvers may couple through explicit state/force/constraint interfaces.
- **Reproducibility:** define seeds, ordering, checkpoints, serialization and replay semantics where stochastic or parallel execution is involved.
- **Validation before acceleration:** pure-JS reference implementation and golden/differential fixtures precede WASM SIMD, WebGPU, CUDA or native providers.

## Suggested delivery sequence

1. Agree the physics capability taxonomy and contract boundaries (PHYS-001).
2. Audit existing CrossJS vectors, matrices, geometry, units, time, storage and compute contracts to identify reusable primitives and gaps.
3. Specify a small 2D rigid-body contract and deterministic fixture suite, using Matter.js as a behavioral reference.
4. Build a minimal independent pure-JS implementation: world/state, bodies, shapes, forces, integration, collision detection and contact resolution.
5. Qualify constraints, friction, restitution, sleeping, raycasts, serialization and numerical edge cases incrementally.
6. Add particle/field and ODE solver families as separate capabilities with their own tests.
7. Integrate GIS frames/terrain and visualization snapshots through adapters.
8. Benchmark end-to-end workloads before considering WASM SIMD/WebGPU/native providers.
9. Only then decide whether 3D, fluid, FEM or other specialist models are justified.

## Sources

- https://github.com/liabru/matter-js
- https://github.com/liabru/matter-js/blob/master/README.md
- https://github.com/liabru/matter-js/blob/master/package.json
- https://github.com/liabru/matter-js/blob/master/LICENSE
- https://github.com/explorablescience/PhysicsSimulationEngine
- https://github.com/explorablescience/PhysicsSimulationEngine/blob/master/README.md
- https://github.com/explorablescience/PhysicsSimulationEngine/blob/master/package.json
- https://github.com/explorablescience/PhysicsSimulationEngine/blob/master/LICENSE
