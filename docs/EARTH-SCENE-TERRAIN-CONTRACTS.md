# Earth Scene, View and Terrain contract draft

**Status:** Draft · cross-platform contract design · 2027-01-02

## Scope

These contracts cover capabilities shared by geospatial clients and visualization engines: camera/view state, map-to-screen transformations, layer composition and terrain tile access. They do not define a browser widget, DOM event system, rendering backend or server deployment API.

## View and camera

- A view explicitly declares its 2D, 2.5D or 3D mode, CRS and viewport dimensions.
- Viewport dimensions and screen coordinates declare CSS-pixel or device-pixel space. Device-pixel ratio is explicit.
- Camera position is a CRS-bound coordinate. Orientation uses a quaternion relative to a named local east-north-up frame; no unlabelled Euler-angle convention is assumed. The quaternion maps the camera-local frame into local ENU.
- Perspective and orthographic clipping distances and extents declare a linear unit. The view and camera positions must be transformable into the declared view CRS; no implicit CRS guessing is permitted.
- Perspective and orthographic projections are distinct discriminated contracts with explicit clipping planes.
- Screen coordinates declare a top-left origin and pixel space. Map-to-screen and screen-to-map operations return discriminated outcomes for visibility, camera occlusion, projection-domain failure and missing surface intersection. Depth is normalized rather than an undocumented backend depth-buffer value.
- These operations are independent of DOM, WebGL, WebGPU and a specific map widget.

## Scene and layer composition

- A scene is an ordered collection of portable layer descriptors and independent layer state.
- Source descriptors remain separate from mutable presentation state such as visibility, opacity and order.
- Optional presentation metadata includes scale range, temporal range and a small blend-mode vocabulary. Ecosystem-specific styling remains in adapters until a genuinely portable style contract is established.
- Scene changes are submitted as operations and applied atomically. A successful batch increments the snapshot version once; invalid operations must not expose partial state. Layer IDs must match their descriptors, layer order is stable, and the default state uses the descriptor visibility with full opacity.
- A scene model owns no renderer or GPU resources. Renderers consume snapshots through a separate backend-neutral boundary.

## Hierarchical scene tiles

- Tile descriptors carry a stable neutral identity, an explicit CRS-bound spatial volume, non-negative geometric error in metres, resolved refinement (children inherit the parent value when omitted in the source), child identities and zero or more content descriptors.
- Tile-wide bounds and per-content bounds remain separate. Each content descriptor preserves its URI and optional declared media type; retrieval resolves the actual response media type and returns an opaque payload addressed by tile and content identity.
- Bounds, spheres and oriented boxes are represented as distinct volume variants. The oriented-box half-axis tuple is row-major 3×3 and its unit is explicit; the sphere radius also declares its unit.
- Child discovery and content retrieval are asynchronous and accept cancellation. The source contract does not impose a renderer, GPU resource, cache policy or view-dependent selection algorithm.
- Source geometric error is kept distinct from screen-space error. Screen-space refinement needs camera and viewport inputs and remains a separate policy.
- Tile-local transforms are retained as column-major 4×4 matrices, tagged as tileset-relative for an implicit/explicit root or parent-relative for children. The adapter computes each normalized descriptor's world transform as parent-world × local, using identity for omitted local transforms. Implicit descendants inherit the implicit root's composed world transform. Applying that matrix to spatial bounds/content geometry remains a renderer/geodesy integration boundary.
- Implicit tiling has a separate contract for quadtree/octree addressing, subtree URI templates and constant/bitstream availability descriptors. The adapter parses JSON and binary subtree containers, resolves external buffers relative to the subtree resource, validates buffer views and availability lengths/counts, and connects tile/content/child-subtree availability to asynchronous `getTile`, `getChildren` and `getContent` traversal. Sparse tile hierarchies are validated; subtree property-table references are preserved but their binary values are not decoded.
- Viewer request volumes are retained separately from tile bounds and can be evaluated through an injected CRS-aware point-in-volume predicate. The caller remains responsible for supplying the camera position in the volume's world/reference frame and applying the composed transform.
- Tileset schemas, groups, tileset/tile/content metadata entities, subtree property-table references and stable content-local feature identities have neutral contracts. Property-table value decoding and extraction of feature-ID sets from individual content formats remain adapter-specific work.

## Recorded implementation decisions

The machine-readable decision record is `conformance/earth/scene-terrain-decisions.json`; the corresponding rationale is summarized here.

- **EARTH-SCENE-013 — Subtree resource parsing:** Parse JSON and binary subtree containers behind injected transport. Resolve external buffer URIs relative to the subtree resource, not the tileset URL.
- **EARTH-SCENE-014 — Availability-driven traversal:** Tile, content and child-subtree availability controls `getTile`, `getChildren` and `getContent`. An explicit descriptor factory supplies CRS-aware bounds and geometric semantics rather than deriving them from tile coordinates without a declared spatial contract.
- **EARTH-SCENE-015 — Viewer request gating:** Preserve viewer request volumes separately and delegate point containment to a CRS-aware predicate. The caller supplies camera coordinates in the correct reference frame.
- **EARTH-SCENE-016 — Metadata and feature identity:** Preserve metadata entities and subtree property-table references without pretending to decode binary tables. Namespace feature IDs by content and feature-ID-set identity.
- **EARTH-SCENE-017 — Availability validation:** Validate bit lengths, available counts, parent-child consistency and content-to-tile availability before exposing traversal results.

## Terrain

- A terrain source declares its CRS, tile matrix set, vertical unit and optional vertical reference.
- Terrain tiles are addressed using the shared tile-address contract. This lets terrain use the same tiling vocabulary as imagery and other geospatial content.
- Height samples are row-major typed arrays with exactly width × height values and explicit dimensions and vertical semantics. Tile bounds use the descriptor CRS; minimum/maximum heights use the declared vertical unit. No-data is explicit; min/max values are optional metadata and must not be used as substitutes for sample validation.
- Missing tiles are represented by an absent result; transport, decoding, cancellation and invalid-address failures remain distinguishable errors.
- Terrain sampling and tile selection policies are separate from rendering and camera navigation.

## Cross-ecosystem rationale

These boundaries are useful across CesiumJS, LuciadRIA and LuciadLightspeed because each combines views, camera/navigation, layers and terrain with geospatial sources. LuciadFusion informs the terrain/data-delivery side only where it exposes reusable tile, elevation or coverage resources. Its server-specific operations remain out of scope.

The interfaces intentionally avoid translating vendor-specific camera, map, layer-tree or terrain-provider classes. Compatibility adapters map their observable semantics into these neutral contracts and record unsupported or lossy mappings explicitly.

## TypeScript artifacts

- Scene and terrain declarations: `conformance/earth/scene-terrain-contracts.d.ts`
- Transform extension and fixture: `conformance/earth/scene-tile-transform-contracts.d.ts`, `conformance/earth/scene-tile-transform-contracts.mts`
- Implicit-tiling extension and fixture: `conformance/earth/implicit-tiling-contracts.d.ts`, `conformance/earth/implicit-tiling-contracts.mts`
- 3D Tiles metadata and feature-identity extension and fixture: `conformance/earth/ogc-3d-tiles-metadata-contracts.d.ts`, `conformance/earth/ogc-3d-tiles-metadata-contracts.mts`
- Scene and terrain compile-time fixture: `conformance/earth/scene-terrain-contracts.mts`
- Machine-readable decisions: `conformance/earth/scene-terrain-decisions.json`

These are design contracts; the initial adapter helpers are implemented independently of the proposed published APIs.
