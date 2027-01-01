import type {
  EarthCRSDefinition,
  EarthCoordinateValue,
  EarthEllipsoidDefinition,
  EarthGeographicPosition,
  EarthProjectionResult
} from './core-geodesy-contracts.js';
import type {
  EarthGeometryValidation,
  EarthPolygon
} from './geometry-contracts.js';

const geographicCRS: EarthCRSDefinition = {
  id: 'urn:earth:crs:example-geographic',
  name: 'Example geographic CRS',
  kind: 'geographic',
  axes: [
    { name: 'longitude', direction: 'east', kind: 'angular', unit: 'degree', wraps: true, wrapPeriod: 360 },
    { name: 'latitude', direction: 'north', kind: 'angular', unit: 'degree', minimum: -90, maximum: 90 }
  ]
};

const coordinate: EarthCoordinateValue = {
  crs: geographicCRS,
  ordinates: [4.35, 50.85]
};

const ellipsoid: EarthEllipsoidDefinition = {
  id: 'example-ellipsoid',
  name: 'Example ellipsoid',
  semiMajorAxis: 6378137,
  linearUnit: 'metre',
  inverseFlattening: 298.257223563
};

const geographicPosition: EarthGeographicPosition = {
  crs: geographicCRS,
  longitude: 4.35,
  latitude: 50.85,
  angularUnit: 'degree'
};

const polygon: EarthPolygon = {
  type: 'Polygon',
  crs: geographicCRS,
  dimension: 2,
  rings: [{ coordinates: [coordinate, coordinate, coordinate, coordinate] }]
};

const validation: EarthGeometryValidation = {
  structurallyValid: true,
  topologicallyValid: null,
  issues: []
};

const projectionFailure: EarthProjectionResult<never> = {
  ok: false,
  reason: 'outside-domain'
};

// @ts-expect-error An ellipsoid must not specify both alternative shape parameters.
const ambiguousEllipsoid: EarthEllipsoidDefinition = {
  id: 'ambiguous',
  name: 'Ambiguous ellipsoid',
  semiMajorAxis: 1,
  linearUnit: 'metre',
  inverseFlattening: 300,
  semiMinorAxis: 0.99
};

// @ts-expect-error An ellipsoid must provide one shape parameter.
const incompleteEllipsoid: EarthEllipsoidDefinition = {
  id: 'incomplete',
  name: 'Incomplete ellipsoid',
  semiMajorAxis: 1,
  linearUnit: 'metre'
};

void ellipsoid;
void geographicPosition;
void polygon;
void validation;
void projectionFailure;
void ambiguousEllipsoid;
void incompleteEllipsoid;
