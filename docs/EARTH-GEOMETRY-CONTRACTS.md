# Earth Geometry contract draft

**Status:** Draft for implementation-led refinement · 2027-01-01

Geometry is a CRS-bound model and set of operations. It does not infer coordinate meaning, perform hidden reprojection, or conflate structural shape with topological validity.

## 1. Geometry model

The initial model covers:

- Point and MultiPoint;
- LineString and MultiLineString;
- Polygon and MultiPolygon;
- GeometryCollection.

Every geometry declares a CRS and coordinate dimension. All contained coordinates must conform to that CRS and dimension. A collection must have one declared CRS at its public boundary; mixed-CRS collections require explicit transformation before construction.

Coordinate sequences preserve input order. Geometry constructors do not silently close rings, reverse winding, remove duplicate vertices or repair self-intersections. Those are explicit normalization/repair operations.

## 2. Structural versus topological validity

Structural validity checks representation-level requirements:
- supported geometry type;
- coordinate dimension and finite ordinates;
- minimum coordinate counts;
- polygon ring closure and ring structure;
- collection consistency.

Topological validity checks geometric relationships:
- self-intersection;
- hole containment;
- ring intersections;
- polygon interior/exterior relationships;
- degeneracy under a declared tolerance model.

A structurally valid geometry is not automatically topologically valid. The validation result reports both dimensions separately.

## 3. Ring semantics

A linear ring is a closed sequence with at least four positions, where the first and last positions are equal under the geometry's coordinate equality policy. Equality is exact by default for closure representation; tolerance-based closure is an explicit validation option and does not rewrite coordinates.

Ring orientation is reported but not silently changed. Polygon ring role is explicit by position: first ring is exterior, remaining rings are holes. An optional strict mode can require a selected orientation convention, but the initial constructor does not normalize winding.

## 4. Measurement semantics

Measurement methods must declare the model:

- planar/cartesian measurement in the CRS coordinate space;
- geodesic measurement on a declared ellipsoid;
- projected approximation with a documented error expectation.

Area and length units are derived from the CRS or explicitly supplied measurement context. A geographic CRS must not be measured as though angular ordinates were linear distances.

## 5. Bounds and transformations

Bounds are computed in the geometry's own CRS. A transformed bounds operation must account for projection curvature and discontinuities; transforming only the minimum and maximum corners is not generally sufficient.

Geometry transformation is explicit and returns a new geometry by default. It preserves geometry type, coordinate order and dimensional policy unless the transformation contract explicitly declares otherwise. Failed transforms must not return partially transformed geometry as success.

## 6. Mutation and ownership

The public default is immutable geometry values. Bulk coordinate storage may use typed-array-backed views, but the aliasing and ownership contract must be explicit. Mutation-oriented builders may be provided separately and must produce validated immutable snapshots on build.

## 7. First acceptance tests

1. Geometry rejects non-finite coordinate values.
2. Coordinate dimension and CRS axis count agree.
3. Mixed-CRS collections are rejected unless explicitly transformed.
4. Ring closure and minimum vertex count are checked.
5. Ring winding is preserved by construction.
6. Structural validity and topological validity are reported separately.
7. Geometry transformation preserves order and type.
8. Failed transformation does not expose a partial result.
9. Geographic measurement requires a geodesic model and ellipsoid.
10. Bounds are computed in the declared CRS and do not assume corner-only projection bounds.

## 8. Open questions

- Whether GeometryCollection should allow heterogeneous dimensions where the CRS supports them.
- Whether coordinate equality is exact-only or offers configurable tolerance for validation.
- Initial topology engine capabilities and supported robustness guarantees.
- Whether repair operations return a new geometry plus a structured change report.
- Whether linear ring closure is stored as a repeated final coordinate or represented implicitly in packed storage.

No topology-repair guarantees should be promised until the selected algorithms have independent adversarial fixtures and numerical tests.


## 9. TypeScript contract mapping

The design-only declarations are maintained in
`conformance/earth/geometry-contracts.d.ts`. They make the following
boundaries explicit:

- Every geometry has one CRS and one coordinate dimension. Every contained
  coordinate must conform to both; collection members must agree with the
  collection boundary.
- A linear ring is represented explicitly and has its own closure and minimum
  position validation. Polygon ring role is positional: first exterior,
  subsequent holes.
- Structural validity and topological validity are independent. A topological
  result of `null` means the check was not requested or is unsupported; it
  must not be interpreted as valid.
- Measurement requires a declared model. Geographic coordinates require a
  geodesic model and an ellipsoid; planar measurement is valid only in a
  linear coordinate space. Area units are distinct from length units.
- Bounds remain tied to their source CRS and can report axes that cross a
  declared wrap discontinuity. A transformed bound must not be calculated by
  transforming only two corners where the mapping is nonlinear.
- Transformations return a new geometry and fail atomically. No implicit
  reprojection, ring repair, winding normalization or coordinate reordering is
  performed by construction.

## 10. Refinements and acceptance rules

1. Validate that the CRS axis count equals the geometry dimension and every
   coordinate tuple dimension.
2. Validate that every coordinate carries a semantically equivalent CRS
   definition; object identity is not the equality rule.
3. Require at least two positions for a line string and at least four for a
   closed linear ring. The ring's first and final positions must be equal
   under exact equality by default.
4. A tolerance-based closure check is explicit and must not rewrite the ring.
5. Ring winding is preserved by construction. Orientation checks and
   normalization are separate operations.
6. Empty geometries and degenerate geometries must be distinguished; their
   supported representation and bounds behaviour need explicit definitions
   before implementation.
7. A collection with mixed CRS or dimensions is rejected in the initial
   contract. Explicit transformation is required before collection creation.
8. Geographic measurement must not interpret angular ordinates as linear
   distances or areas.
9. Bounds across wrap discontinuities must report their wrapped axes rather
   than presenting a misleading min/max interval.
10. A geometry transform either returns a complete new geometry or fails; it
    never returns partial transformed members as success.

## 11. Deliberately deferred

- Topology repair and its change-report model.
- Exact robustness guarantees for self-intersection and ring containment.
- Heterogeneous-dimension geometry collections.
- Packed coordinate storage and zero-copy geometry views.
- Empty geometry encoding and serialization conventions.
- Geodesic area algorithms and their numerical error guarantees.

These remain deferred until independent fixtures and executable reference
implementations establish their observable behaviour.

## Contract type-check

The draft declarations are type-checked through `node scripts/test-earth-typescript-contracts.cjs`; this check is included in `npm run test:types`. It validates representative CRS, coordinate, ellipsoid and geometry assignments, including negative compile-time cases. Passing this check does not imply runtime implementation or behavioural conformance.
