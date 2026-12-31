import {
  CRS, geodeticToGeocentric, geocentricToGeodetic, parseWKT
} from '../geodesy.mjs';

const position = [4.3517, 50.8503, 35];
const ecef = geodeticToGeocentric(position);
const restored = geocentricToGeodetic(ecef);
const wkt = parseWKT('GEOGCRS["WGS 84",DATUM["World Geodetic System 1984",ELLIPSOID["WGS 84",6378137,298.257223563]]]');
if (Math.abs(restored[0] - position[0]) > 1e-9 || Math.abs(restored[1] - position[1]) > 1e-9) {
  throw new Error('Geodetic conversion round-trip failed');
}
if (wkt.type !== 'GEOGCRS' || CRS.WGS84.code !== '4326') throw new Error('CRS/WKT example failed');
console.log({ ecef, restored, wktType: wkt.type });

import { createUTMProjection, createTransformPipeline } from '../geodesy.mjs';
const utm31 = createUTMProjection(31);
const pipeline = createTransformPipeline([utm31]);
const projected = pipeline.forward([4.3517, 50.8503]);
const unprojected = pipeline.inverse(projected);
if (Math.abs(unprojected[0] - 4.3517) > 1e-7 || Math.abs(unprojected[1] - 50.8503) > 1e-7) {
  throw new Error('UTM projection pipeline round-trip failed');
}
console.log({ utm31: projected, unprojected });
