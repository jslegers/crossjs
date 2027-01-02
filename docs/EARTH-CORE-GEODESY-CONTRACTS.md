# Earth Core and Geodesy contract draft

**Status:** Draft for implementation-led refinement · 2027-01-01

This document narrows the component architecture to the first contract boundary: shared core values and geodesy. It is a proposed design, not a declaration that these APIs are implemented or stable.

## 1. Core contract

### 1.1 Coordinates are CRS-bound

A coordinate is not an unlabelled pair or triple. Every coordinate value is associated with a coordinate reference system (CRS), whose ordered axes declare:

- axis direction and meaning;
- unit and dimension;
- whether the axis is angular, linear, temporal, scale or an explicitly extensible other axis;
- optional valid range and wrapping semantics.

The design-only TypeScript contract uses a discriminated axis union: angular axes use angular units and cardinal directions; linear axes use length units and spatial directions; temporal axes use time units and future/past directions; scale axes use unity. Incompatible combinations are rejected by the type checker and must also be rejected by runtime CRS validation.

The coordinate's ordinate order follows the CRS axis order exactly. No API silently swaps axes, assumes longitude/latitude, or infers a CRS from numeric ranges.

### 1.2 Units are explicit

Use canonical unit identifiers rather than free-form strings. The first contract vocabulary includes radians, degrees, metres, kilometres and feet. Additional units can be added without changing existing identifiers.

A CRS axis carries its unit. A coordinate does not repeat units on every ordinate. Convenience types such as longitude/latitude still carry a CRS and may additionally carry an explicit angular-unit tag because they are not generic CRS coordinate tuples.

### 1.3 Dimensions are preserved

Coordinates support 2D, 3D and 4D ordinate tuples. When a CRS is declared with a literal axis tuple, the TypeScript coordinate type ties ordinate tuple length to that tuple. Dynamic CRS values retain the 2D–4D union.

A transform declares its dimensional policy: preserve, drop, supply, or reject mismatch. Each policy includes an explicit target-axis map: every target axis is sourced from one source axis or a supplied constant; every intentionally omitted source axis is explicitly listed. Source axes cannot be mapped twice, target axes must be covered exactly once, and no policy may silently discard height or time.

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

A transformation is an explicit mapping from a source CRS to a target CRS. Its type parameters preserve source and target CRS identities through scalar and batch input/output types. It must:

- validate the source coordinate against source dimension and axis definitions;
- report unsupported CRS pairs and out-of-domain coordinates distinctly;
- declare dimension handling, an explicit source-to-target axis map, and height/time behaviour;
- document accuracy or tolerance when known;
- avoid mutating input;
- preserve input order in batch transforms;
- support cancellation for asynchronous/batched work where meaningful.

The first synchronous primitive can be a single-coordinate transform. Batch APIs use all-or-error semantics: preserve input order, return no partial result, and reject on cancellation or any failed coordinate. The target-axis mapping is validated as a complete, duplicate-free map; omitted source axes are explicit and supplied constants are finite.

## 5. Projection contract

A projection maps between a geographic CRS and a projected CRS. Its API exposes:

- forward and inverse capability independently; inverse-capable and forward-only projections are distinct TypeScript variants, so a forward-only projection does not expose a callable inverse method;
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

Callers should be able to branch on error codes without parsing messages. Expected projection outcomes use `EarthProjectionResult`; invalid definitions, unsupported transforms, transform failures and cancellation use `EarthGeodesyError`. These are distinct surfaces for distinct outcome classes, not competing ways to report the same failure. Error messages remain explanatory and are not part of the compatibility contract.

## 7. First acceptance tests

1. Reject NaN and infinite ordinates.
2. Reject coordinate/CRS dimensional mismatches.
3. Preserve axis order exactly; no implicit longitude/latitude swap.
4. Reject axis kind/unit and direction mismatches at construction and registration.
4. Distinguish degrees from radians at API boundaries.
5. Reject invalid ellipsoid parameters; verify derived parameters.
6. Verify known geodetic/cartesian round trips within documented tolerance.
7. Verify unsupported CRS pairs and projection-domain failures are distinguishable.
8. Verify height is preserved or handled according to the declared dimensional policy.
9. Verify batch ordering and failure semantics.
10. Verify input values are not mutated.
11. Compile-time fixtures reject incompatible axis units and literal CRS/ordinate dimension mismatches.
12. Verify target-axis maps cover each target exactly once, never reuse a source axis, and explicitly account for dropped or supplied dimensions.
13. Verify forward-only projection types do not expose inverse operations.

## 8. Deliberately unresolved

- Whether public coordinate tuples should be arrays, fixed tuples, or named objects in ergonomic APIs.
- Initial authority registry and supported CRS subset.
- Exact epoch and dynamic reference-frame semantics.
- Whether transformation pipelines are immutable reusable plans or simple callable values.
- Whether Earth Geometry contracts should propagate CRS generics so geometry-level CRS and every coordinate CRS are statically linked.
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

### 9.1 Refinements recorded in this draft

The following design gaps are now addressed in declarations and compile-time fixtures:

1. Ellipsoid defining parameters are mutually exclusive through a discriminated
   union, including an explicit sphere case.
2. Axis-kind, direction and unit compatibility is represented by discriminated
   axis types.
3. Batch transforms are asynchronous, cancellable and all-or-error.
4. Projection-domain outcomes use result values; transform/contract failures
   use stable typed errors.
5. Dimension policies carry explicit target-axis mappings and explicit lists
   of dropped source axes.
6. Cancellation must be observable and must never resolve as a successful
   transformation.
7. Literal CRS axis tuples constrain coordinate ordinate tuple length, and
   transform generics preserve source/target CRS identity.

The remaining pre-implementation questions concern the ergonomic public
coordinate form, authority/epoch scope and the first projection set. These
remain design decisions; no runtime API or package export is introduced.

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


## 11. Contract refinement — 2027-01-02

This refinement is design-only and deliberately does not alter runtime geodesy
or publish Earth types.

- Axis definitions discriminate angular, linear, temporal, scale and other
  axes, constraining unit and direction vocabularies.
- CRS definitions preserve literal axis tuples and CRS kinds. Coordinate
  ordinate tuples are dimension-checked when the CRS is statically described.
- Scalar and batch transforms are generic over source and target CRS identity.
- Dimension policies explicitly map each target axis to a source axis or a
  constant and list every intentionally dropped source axis.
- Forward-only and inverse-capable projections are distinct type variants.
- Failure semantics distinguish expected projection outcomes from typed
  transform/contract errors.

Focused strict TypeScript fixtures cover valid and invalid axis units,
coordinate dimensions, axis mappings, CRS-specific transform inputs and
projection inverse availability. These declarations remain under
`conformance/earth/` and are not part of package exports.
