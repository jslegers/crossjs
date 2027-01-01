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
