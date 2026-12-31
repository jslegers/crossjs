# CrossJS utility expansion roadmap

## Scope alignment

This research roadmap now sits beneath the [compute and interoperability architecture](COMPUTE-INTEROPERABILITY-ARCHITECTURE.md). Its purpose is to record useful upstream references and candidate algorithms—not to define a competing architecture or imply that staged packages are dependencies.

The implementation strategy is to extend the existing CrossJS-owned foundations:

1. **Canonical data and memory first:** evolve `NumericStorage`, `NDArray`, `Column` and `Table` around consistent dtype, ownership, view and transfer semantics.
2. **Backend contracts next:** define capability-described providers and deterministic planning before moving kernels to accelerators.
3. **Composable numerical and geometry kernels:** build on shared storage for math, sparse/ragged data, geometry and spatial operations.
4. **Adapters at explicit boundaries:** add optional ecosystem and file-format adapters with documented copy, conversion, lifetime and conformance guarantees.
5. **Visualization consumes shared buffers:** keep renderer-specific resources and synchronization in host adapters rather than introducing a second data model.

The architecture's canonical roadmap and acceptance gates take precedence over the historical stages below. Preserve the existing four-component source tree (`es`, `node`, `web`, `util`); the architecture layers are responsibilities, not new top-level packages. WebAssembly, WebGPU, WebGL and Node native execution remain optional providers. JavaScript remains the portable correctness baseline.


This roadmap records how the staged reference packages will inform CrossJS-owned utility modules. Staging is for source inspection, compatibility tests and license review only; it does not make a package a CrossJS runtime dependency.

## Non-negotiable architecture

- Implement production functionality as native JavaScript owned by CrossJS.
- Keep the root package free of required third-party JavaScript dependencies.
- Keep Node.js support at \`>=18\`; do not adopt syntax or runtime APIs that raise the minimum.
- Preserve the existing CommonJS, ESM and browser entry points and their observable behavior.
- Keep browser modules free of Node built-ins. Put host-specific adapters behind explicit module boundaries.
- Keep \`vendor/node_modules\` as a development/staging input. Do not copy staged package trees into release output.
- Generate derived ESM and export maps from canonical sources; do not hand-edit generated files.
- Retain upstream license notices and document provenance for every selectively adapted implementation.

## Staged reference families

The vendor workspace now stages the requested D3 modules and the legacy build utilities. The latter (\`requirejs\`, \`mkdirp\`, \`ncp\`, \`rimraf\`, \`uglify-js\`, \`ycssmin\`) are build/reference inputs, not runtime APIs.

D3 modules are staged as independent references. Initial utility priorities are:

1. **Array and data primitives** — \`d3-array\`: grouping, rollups, sorting, bisecting, quantiles, binning, set operations and accurate summation.
2. **Geometry and spatial indexing** — \`d3-polygon\`, \`d3-quadtree\`, \`d3-delaunay\`, \`d3-geo\` and \`d3-contour\`.
3. **Color and interpolation** — \`d3-color\` and \`d3-interpolate\`.
4. **Math and geometry primitives** — selectively adapt Three.js-style vectors, matrices, quaternions, boxes, planes, rays and triangles; do not import its scene graph or renderer.
5. **Numerical/data structures** — selectively adapt pymath2 concepts for ND arrays, broadcasting, linear algebra, statistics, signal processing and typed storage, while retaining the Node 18 floor.
6. **Visualization foundations** — scales, formatting, time, hierarchy, shapes and force simulation after the data/geometry foundations are stable. DOM interaction modules remain optional and must not become a core dependency.

The supplied \`stores-com/bloodhound\` repository is a shipment-tracking library, not the Typeahead autocomplete Bloodhound project; it is therefore not a general utility dependency.

## Implementation sequence and gates

### Stage A — vendor staging and boundaries

- Keep the reference dependency graph in \`vendor/package.json\` and its matching lockfile.
- Verify that direct vendor dependencies are represented in the lockfile.
- Verify that the published root package has no required runtime dependencies.
- Audit Node engine declarations in the staged transitive graph separately from CrossJS's own \`>=18\` runtime contract.
- Keep staging-only packages out of the generated release graph.

### Stage B — array/data foundation

- Extend the existing \`src/util/array.cjs\` API rather than introducing a competing array namespace.
- Add behavior-focused tests for empty input, typed arrays, iterables, stable ordering, ties, invalid arguments and numeric edge cases.
- Preserve all current array exports and semantics.
- Regenerate ESM/export metadata through the repository's existing generators.

### Stage C — geometry and numerical foundations

- Implement independent CrossJS-owned modules with explicit numeric conventions and validation.
- Keep planar geometry distinct from spherical/geodesic calculations.
- Test degenerate geometries, boundary cases, precision-sensitive predicates and deterministic results.
- Avoid rendering engines and DOM-only behavior in the math/geometry core.

### Stage D — broader data and visualization APIs

- Add ND-array, tensor, statistics and storage capabilities only where they fit existing module ownership.
- Introduce charting primitives in small, independently testable modules.
- Keep browser interaction adapters separate from pure data/math algorithms.

## Validation checklist

For each implementation PR:

- Run \`npm run lint\`.
- Run the focused utility tests and the complete \`npm run test:vendor\` suite.
- Run generated-file checks and API/export checks.
- Exercise CommonJS and ESM imports; test browser-safe modules without Node globals.
- Verify Node 18 compatibility.
- Verify the root package still has no required third-party dependencies.
- Verify the release build does not contain staged \`vendor/node_modules\` trees.
