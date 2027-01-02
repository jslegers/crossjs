# Earth Core and Geodesy contract draft

**Status:** Draft for implementation-led refinement · 2027-01-01

This document narrows the component architecture to the first contract boundary: shared core values and geodesy. It is a proposed design, not a declaration that these APIs are implemented or stable.

## 1. Core contract

### 1.1 Coordinates are CRS-bound

A coordinate is not an unlabelled pair or triple. Every coordinate value is associated with a coordinate reference system (CRS), whose ordered axes declare:

- axis direction and meaning;
- unit and dimension;
- whether the axis is angular, linear or dimensionless;
- optional valid range and wrapping semantics.

The coordinate's ordinate order follows the CRS axis order exactly. No API silently swaps axes, assumes longitude/latitude, or infers a CRS from numeric ranges.

### 1.2 Units are explicit

Use canonical unit identifiers rather than free-form strings. The first contract vocabulary includes radians, degrees, metres, kilometres and feet. Additional units can be added without changing existing identifiers.

A CRS axis carries its unit. A coordinate does not repeat units on every ordinate. Convenience types such as longitude/latitude still carry a CRS and may additionally carry an explicit angular-unit tag because they are not generic CRS coordinate tuples.

### 1.3 Dimensions are preserved

Coordinates support 2D, 3D and 4D ordinate tuples. A transform declares its dimensional policy: preserve, drop, supply, or reject. It must not silently discard height or time.

### 1.4 Numeric validity

Core validation rejects non-finite ordinates. CRS-specific domain validation is a geodesy responsibility. Longitude wrapping is a normalization operation, not generic coordinate validation.

### 1.5 Ownership and views

Immutable value tuples are the default public representation. Typed-array views are supported for bulk operations, but their stride, offset, length, element type and ownership/aliasing contract must be explicit. A read-only TypeScript property does not make an underlying typed array immutable; APIs must document this limitation.

## 2. CRS contract

A CRS descriptor has:

- stable identifier and human-readable name;
- kind: geographic, geocentric, projected, engineering/local or temporal;
- ordered axis descriptors;
- datum/reference-frame identifier where applicable;
- coordinate epoch where required;
- optional area of use and coordinate validity domain;
- optional metadata extension bag for non-core definitions.

The initial contract should not attempt to embed a complete authority database. CRS construction and registry lookup are separate capabilities. An unknown authority identifier must produce a clear lookup failure, not a guessed definition.

## 3. Ellipsoid contract

An ellipsoid is defined by a positive semi-major axis and exactly one of:
- inverse flattening (with a documented sphere representation); or
- semi-minor axis.

Derived values (flattening, eccentricity squared, semi-minor axis) are computed consistently. Invalid or numerically degenerate parameter combinations are rejected. The linear unit is explicit.

Named ellipsoids are registry entries, not special cases embedded throughout algorithms.

## 4. Transformation contract

A transformation is an explicit mapping from a source CRS to a target CRS. It must:

- validate the source coordinate against source dimension and axis definitions;
- report unsupported CRS pairs and out-of-domain coordinates distinctly;
- declare dimension handling and height/time behaviour;
- document accuracy or tolerance when known;
- avoid mutating input;
- preserve input order in batch transforms;
- support cancellation for asynchronous/batched work where meaningful.

The first synchronous primitive can be a single-coordinate transform. Batch APIs should have a separate bulk representation so allocation and partial-failure behaviour can be specified precisely.

## 5. Projection contract

A projection maps between a geographic CRS and a projected CRS. Its API exposes:

- forward and inverse capability independently;
- a domain predicate;
- explicit failure for coordinates outside the mathematical or configured domain;
- parameter metadata and units;
- numerical accuracy expectations and singularity behaviour.

Inverse support must not be inferred from forward support. A projection that is not globally invertible must expose that limitation.

## 6. Failure model

Errors are classified by stable machine-readable codes and component identity. The initial categories are:

- invalid input / invalid CRS definition;
- unknown or unsupported CRS;
- unsupported transformation;
- outside operation domain;
- numerical non-convergence;
- unavailable optional provider;
- cancelled operation.

Callers should be able to branch on error codes without parsing messages. Error messages remain explanatory and are not part of the compatibility contract.

## 7. First acceptance tests

1. Reject NaN and infinite ordinates.
2. Reject coordinate/CRS dimensional mismatches.
3. Preserve axis order exactly; no implicit longitude/latitude swap.
4. Distinguish degrees from radians at API boundaries.
5. Reject invalid ellipsoid parameters; verify derived parameters.
6. Verify known geodetic/cartesian round trips within documented tolerance.
7. Verify unsupported CRS pairs and projection-domain failures are distinguishable.
8. Verify height is preserved or handled according to the declared dimensional policy.
9. Verify batch ordering and failure semantics.
10. Verify input values are not mutated.

## 8. Deliberately unresolved

- Whether public coordinate tuples should be arrays, fixed tuples, or named objects in ergonomic APIs.
- Initial authority registry and supported CRS subset.
- Exact epoch and dynamic reference-frame semantics.
- Whether transformation pipelines are immutable reusable plans or simple callable values.
- Whether partial batch success is permitted; default recommendation is all-or-error for the first API.
- Exact projection set, chosen from target workflows and acceptance fixtures.

These decisions should be settled through small executable examples and tests. Do not expand the public surface merely to cover hypothetical use cases.


## 9. TypeScript contract mapping

The focused design-only declarations are in
`conformance/earth/core-geodesy-contracts.d.ts`. They refine the concepts
above into the following boundaries:

- `EarthCRSDefinition` owns the ordered axis descriptors. Coordinate ordinates
  follow that order exactly; an axis name or coordinate range never authorizes
  an implicit swap.
- `EarthCoordinateValue` is the scalar value representation. Its tuple length
  must equal the CRS axis count, and every ordinate must be finite.
- `EarthEllipsoidDefinition` and `EarthEllipsoidParameters` separate defining
  parameters from derived parameters. Validation must reject ambiguous or
  physically invalid combinations; the current optional-property shape is
  provisional and should become a discriminated definition before it is
  treated as stable.
- `EarthTransformDefinition` declares source, target, dimensional policy and
  optional accuracy metadata. Scalar transforms are synchronous; batch
  transforms are asynchronous and accept cancellation.
- `EarthProjection` exposes domain membership and a structured result for
  forward and inverse operations. Inverse availability is explicit and must
  agree with the projection definition.
- CRS and ellipsoid registries are explicit services. Unknown identifiers
  return no definition; they must never trigger guessed fallback definitions.

### 9.1 Required contract refinements before implementation

The declarations are a working draft, not yet internally final. Before
implementation begins, the following points must be resolved:

1. Make ellipsoid defining parameters mutually exclusive with a discriminated
   union, including an explicit sphere case.
2. Validate axis-kind/unit compatibility (angular with angular units, linear
   with length units, temporal with time units, scale with unity).
3. Make the batch transform failure policy explicit. The initial recommendation
   remains all-or-error, with no partially successful result.
4. Define whether a projection's structured failure result or stable typed
   errors are the canonical failure surface; avoid maintaining two competing
   error taxonomies.
5. Define how dimension policy maps source axes to target axes, especially for
   height and temporal ordinates. A list of values alone is insufficient to
   express named-axis supply safely.
6. Ensure cancellation is observable and never resolves as a successful
   transformation.
7. Define coordinate epoch validation and the policy for dynamic reference
   frames before claiming time-dependent CRS support.

These are tracked as explicit design questions rather than silently resolved
by implementation convenience.

## 10. Decision record

The machine-readable companion is
`conformance/earth/core-geodesy-decisions.json`. It records the
current provisional decisions, rationale, acceptance criteria and unresolved
questions. Both artifacts remain design-only and are not exported from the
package.

## Contract type-check

The draft declarations are type-checked through `node scripts/test-earth-typescript-contracts.cjs`; this check is included in `npm run test:types`. It validates representative CRS, coordinate, ellipsoid and geometry assignments, including negative compile-time cases. Passing this check does not imply runtime implementation or behavioural conformance.
