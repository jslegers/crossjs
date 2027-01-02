# Earth Discretization contract draft

**Status:** Design draft · implementation and numerical acceptance criteria pending

Discretization converts continuous curves and boundaries into finite coordinate sequences. Its contract must describe approximation quality, output segmentation and failure to meet configured limits without prescribing a particular subdivision algorithm.

## 1. Inputs and coordinate meaning

Every input curve or ring has a declared CRS and coordinate dimension. Evaluated positions must conform to both. The operation must not infer a CRS, swap axes, normalize longitude or reproject input unless an explicit transform is supplied by a higher-level operation.

The initial contract accepts line strings, linear rings and parameterized curve interpolators. A curve interpolator declares a finite ordered parameter domain and stable endpoint behaviour.

## 2. Approximation tolerance

A tolerance is a triple:

- numeric value;
- unit;
- measurement space: source, target or screen.

The unit and space are not optional because a value such as 0.5 has no stable meaning without them. Screen-space error uses pixel or device-pixel units and depends on a view/camera; it is therefore a separate capability and must not be silently treated as a source- or target-space tolerance.

Maximum segment length is an independent optional constraint. An operation may need to satisfy both approximation error and segment-length limits.

## 3. Discontinuities and anti-meridian

Discontinuity handling is explicit: split into separate parts or reject the operation. Anti-meridian handling is independently configured as preserve, split or reject. The implementation must not connect opposite sides of a projection discontinuity with a long segment.

When splitting, output parts retain deterministic traversal order. Adjacent parts may duplicate their shared boundary endpoint; this must be documented and tested. A closed input ring may become multiple open output parts after a discontinuity split.

## 4. Result and limit semantics

The result reports:

- output CRS and dimension;
- ordered parts and closure state per part;
- vertex count;
- maximum estimated error and its unit/space;
- whether the requested tolerance was met;
- whether processing completed or stopped at a configured depth/vertex limit.

A limit-reached result is explicitly incomplete and must never be treated as meeting the requested tolerance. Cancellation is not a successful partial result; it is an observable cancellation failure.

## 5. Resource and validation constraints

Tolerance and maximum segment length must be finite and positive. Depth and vertex limits must be positive integers within implementation-defined safe bounds. Invalid values fail before subdivision begins.

The operation does not mutate input geometry. It must not silently close rings, remove duplicate vertices, reverse winding or repair topology. Such changes belong to explicit geometry operations.

## 6. TypeScript contract

The design-only declarations are in `conformance/earth/discretization-contracts.d.ts`. They define:

- `EarthDiscretizationTolerance` and `EarthMaximumSegmentLength`;
- explicit discontinuity and anti-meridian policies;
- `EarthDiscretizedPart` and completion/limit termination states;
- output error metadata and tolerance status;
- parameterized `EarthCurveInterpolator`;
- line, ring and curve discretizer entry points.

The declarations are not exported by the package. They are included in the strict Earth declaration type-check suite.

## 7. Acceptance tests

1. Reject non-finite or non-positive tolerances and segment lengths.
2. Reject invalid depth and vertex limits.
3. Preserve CRS and coordinate dimension.
4. Verify error unit and measurement space in output.
5. Verify maximum segment length independently of approximation error.
6. Split or reject discontinuities according to policy.
7. Handle anti-meridian crossings without unintended long segments.
8. Report depth and vertex limits as incomplete output.
9. Preserve ring closure when no split is required.
10. Return correctly ordered parts when a ring is split.
11. Make cancellation observable and never report cancelled work as complete.
12. Verify deterministic output for identical input and options.

## 8. Open questions

- Which error estimators can provide a guaranteed bound rather than an estimate?
- Which metric is appropriate for source, target and screen spaces?
- Should screen-space discretization live at the scene layer?
- How should endpoint duplication across split parts be represented?
- How should a projection boundary that cannot be sampled on one side be handled?

The machine-readable decisions and acceptance list are maintained in `conformance/earth/discretization-decisions.json`.
