import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import geodesy from '../../src/util/geodesy.mjs';

const require = createRequire(import.meta.url);
const commonjsGeodesy = require('../../src/util/geodesy.cjs');

function registerGeodesySuite(label, api) {
  const {
    ELLIPSOIDS, CRS, createEllipsoid, createGeographicCRS, createGeocentricCRS,
    geodeticToGeocentric, geocentricToGeodetic, parseWKT, serializeWKT, transformCoordinates,
    createProjection, createUTMProjection, createTransformPipeline, transformWithPipeline
  } = api;

  test(label + ': ellipsoid metadata validates dimensions and derives eccentricity', () => {
    assert.equal(ELLIPSOIDS.WGS84.semiMajorAxis, 6378137);
    assert.ok(Math.abs(ELLIPSOIDS.WGS84.flattening - 1 / 298.257223563) < 1e-16);
    assert.equal(createEllipsoid({ semiMajorAxis: 10, inverseFlattening: 0 }).semiMinorAxis, 10);
    assert.throws(() => createEllipsoid({ semiMajorAxis: -1, inverseFlattening: 300 }), RangeError);
    assert.throws(() => createEllipsoid({ semiMajorAxis: 10, inverseFlattening: 1 }), RangeError);
  });

  test(label + ': CRS constructors preserve explicit units, axes and authority identifiers', () => {
    assert.equal(CRS.WGS84.authority, 'EPSG');
    assert.equal(CRS.WGS84.axisOrder, 'latitude-longitude');
    assert.equal(CRS.WGS84_3D.axisOrder, 'latitude-longitude-height');
    assert.equal(CRS.WGS84.code, '4326');
    assert.equal(CRS.WGS84_GEOCENTRIC.type, 'GeocentricCRS');
    assert.equal(createGeographicCRS({ unit: 'radian' }).angularUnit, 'radian');
    assert.equal(createGeocentricCRS({ linearUnit: 'foot' }).linearUnit, 'foot');
    assert.throws(() => createGeographicCRS({ unit: 'grad' }), TypeError);
  });

  test(label + ': geodetic and geocentric conversions round-trip representative coordinates', () => {
    const cases = [[0, 0, 0], [4.3517, 50.8503, 35], [-73.9857, 40.7484, 125], [120, -35, 1000]];
    for (const coordinate of cases) {
      const xyz = geodeticToGeocentric(coordinate);
      const result = geocentricToGeodetic(xyz);
      assert.ok(Math.abs(result[0] - coordinate[0]) < 1e-9);
      assert.ok(Math.abs(result[1] - coordinate[1]) < 1e-9);
      assert.ok(Math.abs(result[2] - coordinate[2]) < 1e-5);
    }
    const radians = geodeticToGeocentric([Math.PI / 4, Math.PI / 6, 0], { unit: 'radian' });
    const back = geocentricToGeodetic(radians, { unit: 'radian' });
    assert.ok(Math.abs(back[0] - Math.PI / 4) < 1e-12);
    assert.ok(Math.abs(back[1] - Math.PI / 6) < 1e-12);
    assert.throws(() => geodeticToGeocentric([0, 91]), RangeError);
    assert.throws(() => geocentricToGeodetic([0, 0, 0]), RangeError);
  });

  test(label + ': WKT parser and serializer preserve nested WKT1 and WKT2 structures', () => {
    const wkt1 = 'GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]]';
    const parsed1 = parseWKT(wkt1);
    assert.equal(parsed1.type, 'GEOGCS');
    assert.equal(parsed1.args[0], 'WGS 84');
    assert.equal(parseWKT(serializeWKT(parsed1)).args[1].type, 'DATUM');
    const wkt2 = 'GEOGCRS["WGS 84",DATUM["World Geodetic System 1984",ELLIPSOID["WGS 84",6378137,298.257223563,LENGTHUNIT["metre",1]]],CS[ellipsoidal,2],AXIS["geodetic longitude (Lon)",east,ORDER[1]],ANGLEUNIT["degree",0.0174532925199433]]';
    assert.equal(parseWKT(wkt2).type, 'GEOGCRS');
    assert.equal(parseWKT('GEOGCRS["Quoted ""name""",ID["EPSG",4326]]').args[0], 'Quoted "name"');
    assert.throws(() => parseWKT('POINT[1,2]'), SyntaxError);
    assert.throws(() => parseWKT('GEOGCRS["broken"'), SyntaxError);
    assert.throws(() => parseWKT('GEOGCRS["ok"] trailing'), SyntaxError);
  });

  test(label + ': coordinate transformation honors axis order and validates compatibility', () => {
    const xyz = transformCoordinates([50.8503, 4.3517, 35], CRS.WGS84_3D, CRS.WGS84_GEOCENTRIC);
    const back = transformCoordinates(xyz, CRS.WGS84_GEOCENTRIC, CRS.WGS84_3D);
    assert.ok(Math.abs(back[0] - 50.8503) < 1e-9);
    assert.ok(Math.abs(back[1] - 4.3517) < 1e-9);
    assert.equal(transformCoordinates([50.8503, 4.3517], CRS.WGS84, CRS.WGS84_GEOCENTRIC).length, 3);
    assert.throws(() => transformCoordinates([91, 0], CRS.WGS84, CRS.WGS84_GEOCENTRIC), RangeError);
    assert.throws(() => transformCoordinates([2, 1, 3], CRS.WGS84, createGeocentricCRS({ datum: 'other' })), RangeError);
    assert.throws(() => transformCoordinates([2, 1, 3], CRS.WGS84, createGeocentricCRS({ linearUnit: 'foot', datum: CRS.WGS84.datum })), RangeError);
  });
}

registerGeodesySuite('ESM', geodesy);
registerGeodesySuite('CJS', commonjsGeodesy);

test('CommonJS and ESM geodesy entry points expose the same API', () => {
  assert.deepEqual(Object.keys(commonjsGeodesy).sort(), Object.keys(geodesy).sort());
  assert.equal(commonjsGeodesy.CRS.WGS84.code, geodesy.CRS.WGS84.code);
});

registerGeodesySuite('projection API', {
  ELLIPSOIDS: geodesy.ELLIPSOIDS, CRS: geodesy.CRS,
  createEllipsoid: geodesy.createEllipsoid, createGeographicCRS: geodesy.createGeographicCRS,
  createGeocentricCRS: geodesy.createGeocentricCRS, geodeticToGeocentric: geodesy.geodeticToGeocentric,
  geocentricToGeodetic: geodesy.geocentricToGeodetic, parseWKT: geodesy.parseWKT,
  serializeWKT: geodesy.serializeWKT, transformCoordinates: geodesy.transformCoordinates,
  createProjection: geodesy.createProjection, createUTMProjection: geodesy.createUTMProjection,
  createTransformPipeline: geodesy.createTransformPipeline, transformWithPipeline: geodesy.transformWithPipeline
});

test('Mercator and equirectangular projections round-trip coordinates', () => {
  for (const method of ['mercator', 'equirectangular']) {
    const projection = geodesy.createProjection({ method, centralMeridian: 3, latitudeOfOrigin: 0, standardParallel: 50 });
    const projected = projection.forward([4.3517, 50.8503]);
    const restored = projection.inverse(projected);
    assert.ok(Math.abs(restored[0] - 4.3517) < 1e-8);
    assert.ok(Math.abs(restored[1] - 50.8503) < 1e-8);
  }
  assert.throws(() => geodesy.createProjection({ method: 'mercator' }).forward([0, 90]), RangeError);
});

test('Transverse Mercator and UTM use ellipsoidal parameters and round-trip', () => {
  const utm = geodesy.createUTMProjection(31);
  const projected = utm.project([4.3517, 50.8503]);
  assert.ok(Math.abs(projected[0] - 594000) < 2000);
  assert.ok(Math.abs(projected[1] - 5630000) < 2000);
  const restored = utm.unproject(projected);
  assert.ok(Math.abs(restored[0] - 4.3517) < 1e-7);
  assert.ok(Math.abs(restored[1] - 50.8503) < 1e-7);
  assert.throws(() => geodesy.createUTMProjection(0), RangeError);
  assert.throws(() => geodesy.createUTMProjection(61), RangeError);
  assert.throws(() => geodesy.createUTMProjection(31, { hemisphere: 'east' }), TypeError);
});

test('coordinate transform pipelines compose forward and inverse steps', () => {
  const first = geodesy.createProjection({ method: 'equirectangular', centralMeridian: 0 });
  const second = geodesy.createProjection({ method: 'mercator', centralMeridian: 0 });
  const pipeline = geodesy.createTransformPipeline([first, second]);
  const projected = geodesy.transformWithPipeline([4, 50], pipeline);
  const restored = geodesy.transformWithPipeline(projected, pipeline, { direction: 'inverse' });
  assert.ok(Math.abs(restored[0] - 4) < 1e-8);
  assert.ok(Math.abs(restored[1] - 50) < 1e-8);
  assert.throws(() => geodesy.createTransformPipeline([]), TypeError);
  assert.throws(() => geodesy.transformWithPipeline([0, 0], pipeline, { direction: 'sideways' }), TypeError);
});
