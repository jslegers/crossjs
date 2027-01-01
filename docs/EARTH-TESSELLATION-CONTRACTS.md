# Earth Tessellation contract draft

**Status:** Draft for implementation-led refinement · 2027-01-02

Tessellation converts supported polygonal geometry into triangle meshes. It is a geometry operation, not a rendering API: results contain backend-neutral typed data and allocate no GPU resources.

## Supported inputs and atomicity

The first contract covers Polygon, MultiPolygon and explicitly supported GeometryCollection members. Point and line geometries are not implicitly converted to filled surfaces. Unsupported members fail the complete operation; no partial mesh is returned as success. Exterior and hole roles come from the geometry contract. Source coordinates are never mutated.

## Winding and fill rules

Input winding is not assumed to be normalized. Output winding and fill rule (nonzero or even-odd) are explicit options. The selected fill rule determines interior classification. For the nonzero rule, ring orientation is interpreted according to the explicit exterior/hole roles; any orientation adjustment is internal to tessellation and never mutates source geometry. The output primitive is a triangle list, and every index addresses a vertex in the corresponding mesh. Identical input and options produce deterministic output within a contract version.

## Precision, dimensions and attributes

Output positions use Float32Array or Float64Array. Output dimension is explicit (2D or 3D); ordinate dropping or supplying is never inferred. Optional normals, UVs, colors and feature identifiers are named attributes. Item size, normalization, byte offset and stride describe the typed layout without renderer-specific objects.

## Degeneracy and limits

Degenerate rings, repeated vertices, zero-area triangles and numerically unstable input follow an explicit reject or ignore-with-warning policy. Vertex and index limits fail atomically. Automatic index width uses 16-bit indices only when every index is representable; otherwise it uses 32-bit indices. An explicit insufficient index type fails rather than wrapping.

## Result semantics and acceptance tests

Success includes meshes, deterministic counts, warnings and complete=true. Failure includes a stable code and complete=false with no mesh payload. Cancellation is a failure, not successful partial output.

Acceptance tests cover holes and fill rules, winding-independent ring roles, in-range indices, deterministic output, structured degeneracy warnings, atomic limits/cancellation, index-width overflow, source immutability, declared output CRS/dimension/precision and unsupported-member failure.

## Deliberately deferred

Constrained triangulation, line constraints, mesh adjacency, pathological self-touching ring robustness, arbitrary attribute interpolation, geodesic surface subdivision, incremental retessellation and mesh caching require separate acceptance fixtures.
