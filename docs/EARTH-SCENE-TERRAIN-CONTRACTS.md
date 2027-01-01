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

- Design-only declarations: conformance/earth/scene-terrain-contracts.d.ts
- Compile-time usage fixture: conformance/earth/scene-terrain-contracts.mts
- Machine-readable decisions: conformance/earth/scene-terrain-decisions.json

These are proposals, not implemented or published APIs.
