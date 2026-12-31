// GENERATED from src/util/geodesy.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {

/**
 * Dependency-free geodesy, coordinate reference metadata and WKT utilities.
 * @publicApi
 * @module util.geodesy
 */

const WGS84 = Object.freeze({ name: 'WGS 84', semiMajorAxis: 6378137, inverseFlattening: 298.257223563 });
const GRS80 = Object.freeze({ name: 'GRS 1980', semiMajorAxis: 6378137, inverseFlattening: 298.257222101 });
const AIRY1830 = Object.freeze({ name: 'Airy 1830', semiMajorAxis: 6377563.396, inverseFlattening: 299.3249646 });

function createEllipsoid(options) {
  if (!options || typeof options !== 'object') throw new TypeError('ellipsoid options must be an object');
  const a = Number(options.semiMajorAxis);
  const inverseFlattening = Number(options.inverseFlattening);
  if (!Number.isFinite(a) || a <= 0) throw new RangeError('semiMajorAxis must be a positive finite number');
  if (!(inverseFlattening === 0 || (Number.isFinite(inverseFlattening) && inverseFlattening > 1))) {
    throw new RangeError('inverseFlattening must be zero (sphere) or greater than one');
  }
  const flattening = inverseFlattening === 0 ? 0 : 1 / inverseFlattening;
  const b = a * (1 - flattening);
  return Object.freeze({
    name: String(options.name || 'Custom ellipsoid'),
    semiMajorAxis: a,
    semiMinorAxis: b,
    inverseFlattening,
    flattening,
    eccentricitySquared: flattening * (2 - flattening),
    secondEccentricitySquared: flattening === 0 ? 0 : (a * a - b * b) / (b * b)
  });
}

function normalizeEllipsoid(value) {
  if (value == null || value === 'WGS84' || value === 'WGS 84') return createEllipsoid(WGS84);
  if (value === 'GRS80' || value === 'GRS 80') return createEllipsoid(GRS80);
  if (value === 'AIRY1830' || value === 'Airy 1830') return createEllipsoid(AIRY1830);
  if (typeof value === 'object' && Number.isFinite(value.semiMajorAxis)) return createEllipsoid(value);
  throw new TypeError('unknown ellipsoid; provide a supported name or ellipsoid definition');
}

const ELLIPSOIDS = Object.freeze({
  WGS84: createEllipsoid(WGS84),
  GRS80: createEllipsoid(GRS80),
  AIRY1830: createEllipsoid(AIRY1830)
});

function createGeographicCRS(options) {
  const value = options || {};
  const ellipsoid = normalizeEllipsoid(value.ellipsoid);
  const unit = value.unit || 'degree';
  if (unit !== 'degree' && unit !== 'radian') throw new TypeError('angular unit must be degree or radian');
  return Object.freeze({
    type: 'GeographicCRS',
    name: String(value.name || 'Unnamed geographic CRS'),
    authority: value.authority ? String(value.authority) : null,
    code: value.code == null ? null : String(value.code),
    datum: String(value.datum || 'Unknown datum'),
    ellipsoid,
    angularUnit: unit,
    axisOrder: value.axisOrder || 'longitude-latitude'
  });
}

function createGeocentricCRS(options) {
  const value = options || {};
  return Object.freeze({
    type: 'GeocentricCRS',
    name: String(value.name || 'Unnamed geocentric CRS'),
    authority: value.authority ? String(value.authority) : null,
    code: value.code == null ? null : String(value.code),
    datum: String(value.datum || 'Unknown datum'),
    ellipsoid: normalizeEllipsoid(value.ellipsoid),
    linearUnit: value.linearUnit || 'metre',
    axisOrder: value.axisOrder || 'x-y-z'
  });
}

const CRS = Object.freeze({
  WGS84: createGeographicCRS({ name: 'WGS 84', authority: 'EPSG', code: '4326', datum: 'World Geodetic System 1984', ellipsoid: 'WGS84', axisOrder: 'latitude-longitude' }),
  WGS84_3D: createGeographicCRS({ name: 'WGS 84 (3D)', authority: 'EPSG', code: '4979', datum: 'World Geodetic System 1984', ellipsoid: 'WGS84', axisOrder: 'latitude-longitude-height' }),
  WGS84_GEOCENTRIC: createGeocentricCRS({ name: 'WGS 84 geocentric', authority: 'EPSG', code: '4978', datum: 'World Geodetic System 1984', ellipsoid: 'WGS84' })
});

function toRadians(value, unit) {
  return unit === 'radian' || unit === 'radians' ? value : value * Math.PI / 180;
}
function toDegrees(value, unit) {
  return unit === 'radian' || unit === 'radians' ? value : value * 180 / Math.PI;
}
function validateCoordinate(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(name + ' must be a finite number');
}

function geodeticToGeocentric(coordinate, options) {
  if (!Array.isArray(coordinate) || coordinate.length < 2 || coordinate.length > 3) {
    throw new TypeError('coordinate must be [longitude, latitude, height?]');
  }
  const longitude = coordinate[0], latitude = coordinate[1], height = coordinate.length > 2 ? coordinate[2] : 0;
  validateCoordinate(longitude, 'longitude'); validateCoordinate(latitude, 'latitude'); validateCoordinate(height, 'height');
  const unit = (options && options.unit) || 'degree';
  const lon = toRadians(longitude, unit), lat = toRadians(latitude, unit);
  if (Math.abs(lat) > Math.PI / 2 + 1e-14) throw new RangeError('latitude must be between -90 and 90 degrees (or ±π/2 radians)');
  const ellipsoid = normalizeEllipsoid(options && options.ellipsoid);
  const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
  const primeVertical = ellipsoid.semiMajorAxis / Math.sqrt(1 - ellipsoid.eccentricitySquared * sinLat * sinLat);
  return [
    (primeVertical + height) * cosLat * Math.cos(lon),
    (primeVertical + height) * cosLat * Math.sin(lon),
    (primeVertical * (1 - ellipsoid.eccentricitySquared) + height) * sinLat
  ];
}

function geocentricToGeodetic(coordinate, options) {
  if (!Array.isArray(coordinate) || coordinate.length !== 3) throw new TypeError('coordinate must be [x, y, z]');
  const x = coordinate[0], y = coordinate[1], z = coordinate[2];
  validateCoordinate(x, 'x'); validateCoordinate(y, 'y'); validateCoordinate(z, 'z');
  const ellipsoid = normalizeEllipsoid(options && options.ellipsoid);
  const a = ellipsoid.semiMajorAxis, b = ellipsoid.semiMinorAxis;
  const e2 = ellipsoid.eccentricitySquared;
  const p = Math.hypot(x, y);
  if (p === 0 && z === 0) throw new RangeError('geocentric origin has no defined geodetic coordinate');
  const lon = p === 0 ? 0 : Math.atan2(y, x);
  if (p < 1e-12) {
    return [toDegrees(lon, options && options.unit), toDegrees(Math.sign(z) * Math.PI / 2, options && options.unit), Math.abs(z) - b];
  }
  const ep2 = (a * a - b * b) / (b * b);
  const theta = Math.atan2(z * a, p * b);
  const sinTheta = Math.sin(theta), cosTheta = Math.cos(theta);
  let lat = Math.atan2(z + ep2 * b * sinTheta ** 3, p - e2 * a * cosTheta ** 3);
  let height = 0;
  for (let i = 0; i < 10; i++) {
    const sinLat = Math.sin(lat);
    const n = a / Math.sqrt(1 - e2 * sinLat * sinLat);
    height = Math.abs(Math.cos(lat)) > 1e-12 ? p / Math.cos(lat) - n : z / sinLat - n * (1 - e2);
    const next = Math.atan2(z, p * (1 - e2 * n / (n + height)));
    if (Math.abs(next - lat) < 1e-14) { lat = next; break; }
    lat = next;
  }
  return [toDegrees(lon, options && options.unit), toDegrees(lat, options && options.unit), height];
}

function tokenizeWKT(input) {
  if (typeof input !== 'string') throw new TypeError('WKT input must be a string');
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '[' || ch === ']' || ch === '(' || ch === ')' || ch === ',') { tokens.push(ch); i++; continue; }
    if (ch === '"') {
      i++; let value = '';
      while (i < input.length) {
        if (input[i] === '"') {
          if (input[i + 1] === '"') { value += '"'; i += 2; continue; }
          i++; break;
        }
        value += input[i++];
      }
      if (i > input.length || input[i - 1] !== '"') throw new SyntaxError('unterminated WKT string');
      tokens.push({ type: 'string', value }); continue;
    }
    const rest = input.slice(i);
    const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
    if (number) { tokens.push({ type: 'number', value: Number(number[0]) }); i += number[0].length; continue; }
    const word = /^[A-Za-z_][A-Za-z0-9_.:-]*/.exec(rest);
    if (word) { tokens.push({ type: 'word', value: word[0] }); i += word[0].length; continue; }
    throw new SyntaxError('unexpected WKT character at offset ' + i);
  }
  return tokens;
}

const WKT_ROOTS = new Set([
  'GEOGCS', 'PROJCS', 'GEOCCS', 'VERT_CS', 'COMPD_CS', 'LOCAL_CS',
  'GEODCRS', 'GEOGCRS', 'GEODETICCRS', 'GEOCENTRICCRS', 'PROJCRS',
  'VERTCRS', 'COMPOUNDCRS', 'ENGCRS', 'PARAMETRICCRS', 'TIMECRS',
  'BOUNDCRS', 'DERIVEDGEODCRS', 'DERIVEDPROJCRS'
]);

function parseWKT(input) {
  const tokens = tokenizeWKT(input);
  let index = 0;
  function take(expected) {
    const token = tokens[index++];
    if (!token || (expected && token !== expected)) throw new SyntaxError('unexpected end or token in WKT');
    return token;
  }
  function parseValue() {
    const token = tokens[index];
    if (!token) throw new SyntaxError('unexpected end of WKT');
    if (token.type === 'word' && (tokens[index + 1] === '[' || tokens[index + 1] === '(')) return parseNode();
    index++;
    if (token.type === 'string' || token.type === 'number') return token.value;
    if (token.type === 'word') return token.value;
    throw new SyntaxError('expected WKT value');
  }
  function parseNode() {
    const keyword = take();
    if (!keyword || keyword.type !== 'word') throw new SyntaxError('expected WKT keyword');
    const open = take();
    if (open !== '[' && open !== '(') throw new SyntaxError('expected [ or ( after ' + keyword.value);
    const close = open === '[' ? ']' : ')';
    const args = [];
    if (tokens[index] !== close) {
      while (true) {
        args.push(parseValue());
        if (tokens[index] === close) break;
        if (take() !== ',') throw new SyntaxError('expected comma in WKT');
      }
    }
    if (take() !== close) throw new SyntaxError('mismatched WKT delimiters');
    return { type: keyword.value, args };
  }
  const ast = parseNode();
  if (index !== tokens.length) throw new SyntaxError('trailing content after WKT root');
  if (!WKT_ROOTS.has(ast.type.toUpperCase())) throw new SyntaxError('unsupported WKT root: ' + ast.type);
  return ast;
}

function serializeWKT(ast, options) {
  if (!ast || typeof ast !== 'object' || typeof ast.type !== 'string' || !Array.isArray(ast.args)) {
    throw new TypeError('WKT AST must contain a type and args array');
  }
  const open = options && options.delimiter === 'parentheses' ? '(' : '[';
  const close = open === '[' ? ']' : ')';
  function value(item) {
    if (item && typeof item === 'object') return serializeWKT(item, options);
    if (typeof item === 'string') return '"' + item.replace(/"/g, '""') + '"';
    if (typeof item === 'number') {
      if (!Number.isFinite(item)) throw new TypeError('WKT numbers must be finite');
      return String(item);
    }
    throw new TypeError('unsupported WKT AST value');
  }
  return ast.type + open + ast.args.map(value).join(',') + close;
}

function sameCRS(source, target) {
  return source === target || (source && target && source.authority && target.authority &&
    source.authority === target.authority && String(source.code) === String(target.code));
}

function transformCoordinates(coordinate, source, target, options) {
  if (!source || !target || typeof source !== 'object' || typeof target !== 'object') {
    throw new TypeError('source and target CRS definitions are required');
  }
  if (sameCRS(source, target)) return coordinate.slice();
  const sourceGeographic = source.type === 'GeographicCRS';
  const targetGeographic = target.type === 'GeographicCRS';
  const sourceGeocentric = source.type === 'GeocentricCRS';
  const targetGeocentric = target.type === 'GeocentricCRS';
  if (!((sourceGeographic && targetGeocentric) || (sourceGeocentric && targetGeographic))) {
    throw new RangeError('only geographic ↔ geocentric transformations are currently supported');
  }
  const sourceDatum = source.datum, targetDatum = target.datum;
  if (sourceDatum !== targetDatum) throw new RangeError('datum transformation is not available for differing datums');
  const sourceEllipsoid = normalizeEllipsoid(source.ellipsoid);
  const targetEllipsoid = normalizeEllipsoid(target.ellipsoid);
  if (sourceEllipsoid.semiMajorAxis !== targetEllipsoid.semiMajorAxis ||
      sourceEllipsoid.inverseFlattening !== targetEllipsoid.inverseFlattening) {
    throw new RangeError('ellipsoid transformation is not available for differing ellipsoids');
  }
  if ((sourceGeocentric && source.linearUnit !== 'metre') || (targetGeocentric && target.linearUnit !== 'metre')) {
    throw new RangeError('geocentric transformations currently require metre units');
  }
  if (sourceGeographic) {
    if (!Array.isArray(coordinate) || coordinate.length < 2 || coordinate.length > 3) throw new TypeError('geographic coordinate must contain two or three ordinates');
    const order = String(source.axisOrder || 'longitude-latitude').toLowerCase();
    const lonLatHeight = order.startsWith('latitude-longitude')
      ? [coordinate[1], coordinate[0], coordinate.length > 2 ? coordinate[2] : 0]
      : coordinate;
    return geodeticToGeocentric(lonLatHeight, { ellipsoid: sourceEllipsoid, unit: source.angularUnit === 'radian' ? 'radian' : 'degree' });
  }
  const lonLatHeight = geocentricToGeodetic(coordinate, { ellipsoid: sourceEllipsoid, unit: target.angularUnit === 'radian' ? 'radian' : 'degree' });
  const targetOrder = String(target.axisOrder || 'longitude-latitude').toLowerCase();
  return targetOrder.startsWith('latitude-longitude')
    ? [lonLatHeight[1], lonLatHeight[0], lonLatHeight[2]]
    : lonLatHeight;
}


function meridionalArc(latitude, ellipsoid) {
  const e2 = ellipsoid.eccentricitySquared, e4 = e2 * e2, e6 = e4 * e2;
  return ellipsoid.semiMajorAxis * (
    (1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * latitude
    - (3 * e2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * latitude)
    + (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * latitude)
    - (35 * e6 / 3072) * Math.sin(6 * latitude)
  );
}

function projectionParameters(options) {
  const p = options.parameters || options;
  const number = (key, fallback) => p[key] == null ? fallback : Number(p[key]);
  const values = {
    centralMeridian: number('centralMeridian', 0),
    latitudeOfOrigin: number('latitudeOfOrigin', 0),
    scaleFactor: number('scaleFactor', 1),
    falseEasting: number('falseEasting', 0),
    falseNorthing: number('falseNorthing', 0),
    standardParallel: number('standardParallel', 0)
  };
  for (const [key, value] of Object.entries(values)) {
    if (!Number.isFinite(value)) throw new TypeError(key + ' must be finite');
  }
  if (values.scaleFactor <= 0) throw new RangeError('scaleFactor must be positive');
  if (Math.abs(values.latitudeOfOrigin) > 90 || Math.abs(values.standardParallel) >= 90) {
    throw new RangeError('projection latitude parameters must be within valid angular bounds');
  }
  return Object.freeze(values);
}

function normalizeLongitudeRadians(value) {
  let result = (value + Math.PI) % (2 * Math.PI);
  if (result < 0) result += 2 * Math.PI;
  return result - Math.PI;
}

function createProjection(options) {
  if (!options || typeof options !== 'object') throw new TypeError('projection options are required');
  const method = String(options.method || 'mercator').toLowerCase();
  if (!['mercator', 'transverse-mercator', 'equirectangular'].includes(method)) {
    throw new TypeError('unsupported projection method: ' + method);
  }
  const ellipsoid = normalizeEllipsoid(options.ellipsoid);
  const parameters = projectionParameters(options);
  const a = ellipsoid.semiMajorAxis, e2 = ellipsoid.eccentricitySquared;
  const ep2 = ellipsoid.secondEccentricitySquared;
  const lambda0 = toRadians(parameters.centralMeridian, 'degree');
  const phi0 = toRadians(parameters.latitudeOfOrigin, 'degree');
  const phi1 = toRadians(parameters.standardParallel, 'degree');
  const k0 = parameters.scaleFactor, x0 = parameters.falseEasting, y0 = parameters.falseNorthing;
  const m0 = meridionalArc(phi0, ellipsoid);
  const cos1 = Math.cos(phi1);
  const name = String(options.name || method);

  function forward(coordinate) {
    if (!Array.isArray(coordinate) || coordinate.length < 2 || coordinate.length > 3) {
      throw new TypeError('geographic coordinate must be [longitude, latitude, height?]');
    }
    const lon = toRadians(coordinate[0], options.angularUnit || 'degree');
    const lat = toRadians(coordinate[1], options.angularUnit || 'degree');
    validateCoordinate(lon, 'longitude'); validateCoordinate(lat, 'latitude');
    if (Math.abs(lat) > Math.PI / 2 + 1e-14) throw new RangeError('latitude is outside [-90, 90] degrees');
    const delta = normalizeLongitudeRadians(lon - lambda0);
    let x, y;
    if (method === 'equirectangular') {
      x = x0 + a * k0 * delta * cos1;
      y = y0 + a * k0 * (lat - phi0);
    } else if (method === 'mercator') {
      if (Math.abs(lat) >= Math.PI / 2 - 1e-12) throw new RangeError('Mercator is undefined at the poles');
      const e = Math.sqrt(e2), sin = Math.sin(lat);
      const psi = Math.log(Math.tan(Math.PI / 4 + lat / 2) *
        Math.pow((1 - e * sin) / (1 + e * sin), e / 2));
      const sin0 = Math.sin(phi0);
      const psi0 = Math.log(Math.tan(Math.PI / 4 + phi0 / 2) *
        Math.pow((1 - e * sin0) / (1 + e * sin0), e / 2));
      x = x0 + a * k0 * delta;
      y = y0 + a * k0 * (psi - psi0);
    } else {
      if (Math.abs(lat) > 89.9 * Math.PI / 180 || Math.abs(delta) > Math.PI / 6) throw new RangeError('Transverse Mercator coordinate is outside its supported domain');
      const sin = Math.sin(lat), cos = Math.cos(lat), tan = Math.tan(lat);
      const n = a / Math.sqrt(1 - e2 * sin * sin);
      const t = tan * tan, c = ep2 * cos * cos, A = cos * delta;
      const A2 = A * A, A3 = A2 * A, A4 = A2 * A2, A5 = A4 * A, A6 = A3 * A3;
      x = x0 + k0 * n * (A + (1 - t + c) * A3 / 6 +
        (5 - 18 * t + t * t + 72 * c - 58 * ep2) * A5 / 120);
      y = y0 + k0 * (meridionalArc(lat, ellipsoid) - m0 +
        n * tan * (A2 / 2 + (5 - t + 9 * c + 4 * c * c) * A4 / 24 +
        (61 - 58 * t + t * t + 600 * c - 330 * ep2) * A6 / 720));
    }
    const result = [x, y];
    if (coordinate.length > 2) result.push(coordinate[2]);
    return result;
  }

  function inverse(coordinate) {
    if (!Array.isArray(coordinate) || coordinate.length < 2 || coordinate.length > 3) {
      throw new TypeError('projected coordinate must be [easting, northing, height?]');
    }
    const x = Number(coordinate[0]), y = Number(coordinate[1]);
    validateCoordinate(x, 'easting'); validateCoordinate(y, 'northing');
    const dx = (x - x0) / (a * k0), dy = (y - y0) / (a * k0);
    let lon, lat;
    if (method === 'equirectangular') {
      lon = lambda0 + dx / cos1;
      lat = phi0 + dy;
    } else if (method === 'mercator') {
      lon = lambda0 + dx;
      const psi0 = Math.log(Math.tan(Math.PI / 4 + phi0 / 2) *
        Math.pow((1 - Math.sqrt(e2) * Math.sin(phi0)) / (1 + Math.sqrt(e2) * Math.sin(phi0)), Math.sqrt(e2) / 2));
      const t = Math.exp(-(dy + psi0));
      lat = Math.PI / 2 - 2 * Math.atan(t);
      const e = Math.sqrt(e2);
      for (let i = 0; i < 12; i++) {
        const next = Math.PI / 2 - 2 * Math.atan(t * Math.pow((1 - e * Math.sin(lat)) / (1 + e * Math.sin(lat)), e / 2));
        if (Math.abs(next - lat) < 1e-13) { lat = next; break; }
        lat = next;
      }
    } else {
      // Newton inversion of the same ellipsoidal forward series keeps the inverse
      // consistent with this implementation and avoids a second truncated series.
      lat = phi0 + dy;
      lon = lambda0 + dx / Math.max(Math.cos(lat), 1e-6);
      let converged = false;
      for (let i = 0; i < 15; i++) {
        const projected = forward([toDegrees(lon, options.angularUnit || 'degree'), toDegrees(lat, options.angularUnit || 'degree')]);
        const rx = projected[0] - x, ry = projected[1] - y;
        if (Math.max(Math.abs(rx), Math.abs(ry)) < 1e-7) { converged = true; break; }
        const h = 1e-7;
        const px = forward([toDegrees(lon + h, options.angularUnit || 'degree'), toDegrees(lat, options.angularUnit || 'degree')]);
        const py = forward([toDegrees(lon, options.angularUnit || 'degree'), toDegrees(lat + h, options.angularUnit || 'degree')]);
        const j11 = (px[0] - projected[0]) / h, j21 = (px[1] - projected[1]) / h;
        const j12 = (py[0] - projected[0]) / h, j22 = (py[1] - projected[1]) / h;
        const det = j11 * j22 - j12 * j21;
        if (!Number.isFinite(det) || Math.abs(det) < 1e-12) throw new RangeError('projection inverse did not converge');
        lon -= (rx * j22 - ry * j12) / det;
        lat -= (ry * j11 - rx * j21) / det;
      }
      if (!converged) {
        const check = forward([toDegrees(lon, options.angularUnit || 'degree'), toDegrees(lat, options.angularUnit || 'degree')]);
        if (Math.hypot(check[0] - x, check[1] - y) > 1e-5) throw new RangeError('projection inverse did not converge');
      }
    }
    if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > Math.PI / 2 + 1e-10) {
      throw new RangeError('projected coordinate is outside the inverse projection domain');
    }
    const result = [toDegrees(normalizeLongitudeRadians(lon), options.angularUnit || 'degree'),
      toDegrees(lat, options.angularUnit || 'degree')];
    if (coordinate.length > 2) result.push(coordinate[2]);
    return result;
  }

  return Object.freeze({
    type: 'Projection',
    name,
    method,
    ellipsoid,
    parameters,
    forward,
    inverse,
    project: forward,
    unproject: inverse
  });
}

function createUTMProjection(zone, options = {}) {
  if (!Number.isInteger(zone) || zone < 1 || zone > 60) throw new RangeError('UTM zone must be an integer from 1 to 60');
  const hemisphere = String(options.hemisphere || 'north').toLowerCase();
  if (hemisphere !== 'north' && hemisphere !== 'south') throw new TypeError('hemisphere must be north or south');
  return createProjection({
    name: 'UTM zone ' + zone + ' ' + hemisphere,
    method: 'transverse-mercator',
    ellipsoid: options.ellipsoid || 'WGS84',
    centralMeridian: zone * 6 - 183,
    latitudeOfOrigin: 0,
    scaleFactor: 0.9996,
    falseEasting: 500000,
    falseNorthing: hemisphere === 'south' ? 10000000 : 0
  });
}

function createTransformPipeline(steps) {
  if (!Array.isArray(steps) || steps.length === 0) throw new TypeError('pipeline steps must be a non-empty array');
  const normalized = steps.map((step, index) => {
    if (!step || typeof step !== 'object') throw new TypeError('pipeline step ' + index + ' must be an object');
    const forward = typeof step.forward === 'function' ? step.forward : step.project;
    const inverse = typeof step.inverse === 'function' ? step.inverse : step.unproject;
    if (typeof forward !== 'function' || typeof inverse !== 'function') {
      throw new TypeError('pipeline step ' + index + ' must provide forward/inverse functions');
    }
    return Object.freeze({ forward: forward.bind(step), inverse: inverse.bind(step), name: step.name || step.method || 'step-' + index });
  });
  return Object.freeze({
    type: 'CoordinateTransformPipeline',
    steps: Object.freeze(normalized),
    forward(coordinate) {
      return normalized.reduce((value, step) => step.forward(value), coordinate.slice());
    },
    inverse(coordinate) {
      return normalized.reduceRight((value, step) => step.inverse(value), coordinate.slice());
    }
  });
}

function transformWithPipeline(coordinate, pipeline, options = {}) {
  if (!pipeline || pipeline.type !== 'CoordinateTransformPipeline') throw new TypeError('pipeline must be created by createTransformPipeline');
  const direction = options.direction || 'forward';
  if (direction === 'forward') return pipeline.forward(coordinate);
  if (direction === 'inverse') return pipeline.inverse(coordinate);
  throw new TypeError('pipeline direction must be forward or inverse');
}

module.exports = {
  ELLIPSOIDS,
  CRS,
  createEllipsoid,
  createGeographicCRS,
  createGeocentricCRS,
  geodeticToGeocentric,
  geocentricToGeodetic,
  parseWKT,
  serializeWKT,
  transformCoordinates,
  createProjection,
  createUTMProjection,
  createTransformPipeline,
  transformWithPipeline
};
})(module, module.exports);

export default module.exports;
export const { ELLIPSOIDS, CRS, createEllipsoid, createGeographicCRS, createGeocentricCRS, geodeticToGeocentric, geocentricToGeodetic, parseWKT, serializeWKT, transformCoordinates, createProjection, createUTMProjection, createTransformPipeline, transformWithPipeline } = module.exports;
