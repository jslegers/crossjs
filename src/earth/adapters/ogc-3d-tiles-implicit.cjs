'use strict';

class EarthImplicitTilingError extends Error {
  constructor(code, message, details) {
    super(message);
    this.name = 'EarthImplicitTilingError';
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}
function fail(code, message, details) {
  throw new EarthImplicitTilingError(code, message, details);
}
function schemeArity(scheme) {
  if (scheme === 'quadtree') return 2;
  if (scheme === 'octree') return 3;
  fail('EARTH_3DTILES_INVALID_SUBDIVISION_SCHEME', 'Subdivision scheme must be quadtree or octree.');
}
function validateAddress(address) {
  if (!address || !Number.isSafeInteger(address.level) || address.level < 0 ||
      !Number.isSafeInteger(address.x) || address.x < 0 ||
      !Number.isSafeInteger(address.y) || address.y < 0) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS', 'Implicit tile address requires non-negative safe integer level, x and y.');
  }
  const arity = schemeArity(address.subdivisionScheme);
  if (arity === 3 && (!Number.isSafeInteger(address.z) || address.z < 0)) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS', 'Octree address requires a non-negative safe integer z coordinate.');
  }
  if (arity === 2 && address.z !== undefined) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS', 'Quadtree address must not contain z.');
  }
  const limit = 2 ** address.level;
  if (!Number.isSafeInteger(limit) || address.x >= limit || address.y >= limit ||
      (arity === 3 && address.z >= limit)) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS', 'Tile coordinates must be within the declared level.');
  }
  return arity;
}
function expandOgcImplicitUriTemplate(template, address) {
  const arity = validateAddress(address);
  if (typeof template !== 'string' || template.length === 0) {
    fail('EARTH_3DTILES_INVALID_URI_TEMPLATE', 'URI template must be a non-empty string.');
  }
  const placeholders = Array.from(template.matchAll(/\{([^{}]+)\}/g), match => match[1]);
  const allowed = new Set(['level', 'x', 'y', 'z']);
  if (placeholders.some(name => !allowed.has(name)) ||
      ['level', 'x', 'y'].some(name => !placeholders.includes(name))) {
    fail('EARTH_3DTILES_INVALID_URI_TEMPLATE', 'URI templates must include {level}, {x}, {y} and only supported coordinate placeholders.');
  }
  if (arity === 2 && placeholders.includes('z')) {
    fail('EARTH_3DTILES_INVALID_URI_TEMPLATE', 'A quadtree URI template cannot contain {z}.');
  }
  if (arity === 3 && !placeholders.includes('z')) {
    fail('EARTH_3DTILES_INVALID_URI_TEMPLATE', 'An octree URI template must include {z}.');
  }
  return template
    .replaceAll('{level}', String(address.level))
    .replaceAll('{x}', String(address.x))
    .replaceAll('{y}', String(address.y))
    .replaceAll('{z}', address.z === undefined ? '' : String(address.z));
}
function mortonIndex(address) {
  const arity = validateAddress(address);
  let result = 0n;
  for (let bit = 0; bit < address.level; bit++) {
    result |= (((BigInt(address.x) >> BigInt(bit)) & 1n) << BigInt(arity * bit));
    result |= (((BigInt(address.y) >> BigInt(bit)) & 1n) << BigInt(arity * bit + 1));
    if (arity === 3) result |= (((BigInt(address.z) >> BigInt(bit)) & 1n) << BigInt(arity * bit + 2));
  }
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) {
    fail('EARTH_3DTILES_AVAILABILITY_INDEX_OVERFLOW', 'Morton index exceeds the safe integer range.');
  }
  return Number(result);
}
function getOgcImplicitTileAvailabilityIndex(address, subtreeLevels) {
  validateAddress(address);
  if (!Number.isSafeInteger(subtreeLevels) || subtreeLevels < 1 || subtreeLevels > 52 || address.level >= subtreeLevels) {
    fail('EARTH_3DTILES_INVALID_SUBTREE_LEVEL', 'Tile level must be within a positive subtreeLevels range.');
  }
  const n = address.subdivisionScheme === 'quadtree' ? 4n : 8n;
  const level = BigInt(address.level);
  const offset = (n ** level - 1n) / (n - 1n);
  const index = offset + BigInt(mortonIndex(address));
  if (index > BigInt(Number.MAX_SAFE_INTEGER)) fail('EARTH_3DTILES_AVAILABILITY_INDEX_OVERFLOW', 'Availability index exceeds the safe integer range.');
  return Number(index);
}
function getOgcChildSubtreeAvailabilityIndex(address, subtreeLevels) {
  validateAddress(address);
  if (!Number.isSafeInteger(subtreeLevels) || subtreeLevels < 1 || subtreeLevels > 52 || address.level !== subtreeLevels) {
    fail('EARTH_3DTILES_INVALID_SUBTREE_LEVEL', 'Child subtree address level must equal subtreeLevels.');
  }
  return mortonIndex(address);
}
function readOgcSubtreeAvailability(availability, index) {
  if (!availability || !Number.isSafeInteger(index) || index < 0) {
    fail('EARTH_3DTILES_INVALID_AVAILABILITY', 'Availability descriptor and non-negative index are required.');
  }
  if (availability.kind === 'constant') {
    if (typeof availability.available !== 'boolean') {
      fail('EARTH_3DTILES_INVALID_AVAILABILITY', 'Constant availability must contain a boolean.');
    }
    return availability.available;
  }
  if (availability.kind !== 'bitstream' || !(availability.bytes instanceof Uint8Array) ||
      !Number.isSafeInteger(availability.bitOffset) || availability.bitOffset < 0 ||
      !Number.isSafeInteger(availability.bitLength) || availability.bitLength < 0 ||
      index >= availability.bitLength) {
    fail('EARTH_3DTILES_INVALID_AVAILABILITY', 'Bitstream availability requires bytes, valid bit range and an in-range index.');
  }
  const absoluteBit = availability.bitOffset + index;
  if (!Number.isSafeInteger(absoluteBit)) {
    fail('EARTH_3DTILES_INVALID_AVAILABILITY', 'Availability bit offset exceeds the safe integer range.');
  }
  const byteIndex = Math.floor(absoluteBit / 8);
  if (byteIndex >= availability.bytes.length) {
    fail('EARTH_3DTILES_INVALID_AVAILABILITY', 'Availability bit range exceeds the supplied byte buffer.');
  }
  const bitIndex = absoluteBit % 8;
  return ((availability.bytes[byteIndex] >> bitIndex) & 1) === 1;
}
module.exports = {
  EarthImplicitTilingError,
  expandOgcImplicitUriTemplate,
  getOgcImplicitTileAvailabilityIndex,
  getOgcChildSubtreeAvailabilityIndex,
  readOgcSubtreeAvailability
};
