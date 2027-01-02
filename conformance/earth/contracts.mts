import type { EarthAxisDefinition, EarthCRSDefinition, EarthCoordinateTransform, EarthCoordinateValue, EarthDimensionPolicy, EarthEllipsoidDefinition, EarthGeographicPosition, EarthProjection, EarthProjectionResult } from './core-geodesy-contracts.js';
import type {
  EarthGeometryValidation,
  EarthPolygon
} from './geometry-contracts.js';

const geographicCRS = {
  id: 'urn:earth:crs:example-geographic', name: 'Example geographic CRS', kind: 'geographic',
  axes: [
    { name: 'longitude', direction: 'east', kind: 'angular', unit: 'degree', wraps: true, wrapPeriod: 360 },
    { name: 'latitude', direction: 'north', kind: 'angular', unit: 'degree', minimum: -90, maximum: 90 }
  ]
} as const satisfies EarthCRSDefinition;
const projectedCRS = {
  id: 'urn:earth:crs:example-projected', name: 'Example projected CRS', kind: 'projected',
  axes: [
    { name: 'easting', direction: 'east', kind: 'linear', unit: 'metre' },
    { name: 'northing', direction: 'north', kind: 'linear', unit: 'metre' }
  ]
} as const satisfies EarthCRSDefinition;

const coordinate: EarthCoordinateValue<typeof geographicCRS> = { crs: geographicCRS, ordinates: [4.35, 50.85] };
// Existing geometry drafts use the broad CRS-neutral coordinate contract; the
// generic Core coordinate above remains available to CRS-specific transforms.
const geometryCoordinate: EarthCoordinateValue = { crs: geographicCRS, ordinates: [4.35, 50.85] };
// @ts-expect-error this literal CRS has exactly two axes
const wrongCoordinateDimension: EarthCoordinateValue<typeof geographicCRS> = { crs: geographicCRS, ordinates: [4.35, 50.85, 100] };
// @ts-expect-error angular axes cannot use a linear unit
const invalidAngularAxis: EarthAxisDefinition = { name: 'longitude', direction: 'east', kind: 'angular', unit: 'metre' };
// @ts-expect-error linear axes cannot use an angular unit
const invalidLinearAxis: EarthAxisDefinition = { name: 'easting', direction: 'east', kind: 'linear', unit: 'degree' };
// @ts-expect-error geographic positions require a geographic CRS kind
type InvalidGeographicPosition = EarthGeographicPosition<typeof projectedCRS>;

const ellipsoid: EarthEllipsoidDefinition = {
  id: 'example-ellipsoid',
  name: 'Example ellipsoid',
  semiMajorAxis: 6378137,
  linearUnit: 'metre',
  shape: { kind: 'inverseFlattening', inverseFlattening: 298.257223563 }
};

const geographicPosition: EarthGeographicPosition<typeof geographicCRS> = { crs: geographicCRS, longitude: 4.35, latitude: 50.85, angularUnit: 'degree' };

const polygon: EarthPolygon = {
  type: 'Polygon',
  crs: geographicCRS,
  dimension: 2,
  rings: [{ coordinates: [geometryCoordinate, geometryCoordinate, geometryCoordinate, geometryCoordinate] }]
};

const validation: EarthGeometryValidation = {
  structurallyValid: true,
  topologicallyValid: null,
  issues: []
};

const projectionFailure: EarthProjectionResult<never> = { ok: false, code: 'EARTH_OUTSIDE_DOMAIN' };
const dimensionPolicy: EarthDimensionPolicy = {
  mode: 'supply',
  targetAxes: [
    { kind: 'source', targetAxis: 0, sourceAxis: 1 },
    { kind: 'constant', targetAxis: 1, value: 0 },
    { kind: 'source', targetAxis: 2, sourceAxis: 0 }
  ],
  droppedSourceAxes: []
};
// @ts-expect-error every target axis mapping must provide a source axis or a constant
const incompleteAxisMapping: EarthDimensionPolicy = { mode: 'supply', targetAxes: [{ kind: 'constant', targetAxis: 0 }], droppedSourceAxes: [] };
const projectionWithoutInverse: EarthProjection = {
  definition: { id: 'forward-only', name: 'Forward only', source: geographicCRS, target: projectedCRS, parameters: {}, inverseAvailable: false },
  hasInverse: false, contains: () => true,
  forward: () => ({ ok: true, value: { x: 0, y: 0, linearUnit: 'metre', crs: projectedCRS } })
};
// @ts-expect-error a forward-only projection has no inverse method
projectionWithoutInverse.inverse({ x: 0, y: 0, linearUnit: 'metre', crs: projectedCRS });
declare const typedTransform: EarthCoordinateTransform<typeof geographicCRS, typeof projectedCRS>;
const transformedCoordinate: EarthCoordinateValue<typeof projectedCRS> = typedTransform.transform(coordinate);
// @ts-expect-error a transform only accepts coordinates in its declared source CRS
typedTransform.transform({ crs: projectedCRS, ordinates: [1, 2] });

const ambiguousEllipsoid: EarthEllipsoidDefinition = {
  id: 'ambiguous',
  name: 'Ambiguous ellipsoid',
  semiMajorAxis: 1,
  linearUnit: 'metre',
  // @ts-expect-error One discriminated shape parameter is permitted.
  shape: { kind: 'inverseFlattening', inverseFlattening: 300, semiMinorAxis: 0.99 }
};

// @ts-expect-error An ellipsoid must provide one shape parameter.
const incompleteEllipsoid: EarthEllipsoidDefinition = {
  id: 'incomplete',
  name: 'Incomplete ellipsoid',
  semiMajorAxis: 1,
  linearUnit: 'metre'
};

void ellipsoid; void geographicPosition; void polygon; void validation; void projectionFailure; void ambiguousEllipsoid; void incompleteEllipsoid;
void wrongCoordinateDimension; void invalidAngularAxis; void invalidLinearAxis; void dimensionPolicy; void incompleteAxisMapping; void projectionWithoutInverse; void transformedCoordinate;
