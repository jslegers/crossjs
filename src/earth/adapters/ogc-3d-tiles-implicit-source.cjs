'use strict';

const {
  expandOgcImplicitUriTemplate,
  getOgcImplicitTileAvailabilityIndex,
  getOgcChildSubtreeAvailabilityIndex,
  readOgcSubtreeAvailability
} = require('./ogc-3d-tiles-implicit.cjs');
const { parseOgcSubtree, EarthSubtreeError } = require('./ogc-3d-tiles-subtree.cjs');

function fail(code, message, details) {
  throw new EarthSubtreeError(code, message, details);
}
function validateAddress(address, scheme) {
  if (!address || address.subdivisionScheme !== scheme ||
      !Number.isSafeInteger(address.level) || address.level < 0 ||
      !Number.isSafeInteger(address.x) || address.x < 0 ||
      !Number.isSafeInteger(address.y) || address.y < 0 ||
      (scheme === 'octree' && (!Number.isSafeInteger(address.z) || address.z < 0)) ||
      (scheme === 'quadtree' && address.z !== undefined)) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS', 'Address does not match the source subdivision scheme.');
  }
  const limit = 2 ** address.level;
  if (!Number.isSafeInteger(limit) || address.x >= limit || address.y >= limit ||
      (scheme === 'octree' && address.z >= limit)) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS', 'Address coordinates exceed their level bounds.');
  }
}
function subtreeAndLocalAddress(address, subtreeLevels) {
  const localLevel = address.level % subtreeLevels;
  const scale = 2 ** localLevel;
  const root = {
    subdivisionScheme: address.subdivisionScheme,
    level: address.level - localLevel,
    x: Math.floor(address.x / scale),
    y: Math.floor(address.y / scale),
    ...(address.subdivisionScheme === 'octree' ? { z: Math.floor(address.z / scale) } : {})
  };
  return {
    root,
    local: {
      subdivisionScheme: address.subdivisionScheme,
      level: localLevel,
      x: address.x - root.x * scale,
      y: address.y - root.y * scale,
      ...(address.subdivisionScheme === 'octree' ? { z: address.z - root.z * scale } : {})
    }
  };
}
function childAddresses(address) {
  const children = [];
  const zCount = address.subdivisionScheme === 'octree' ? 2 : 1;
  for (let z = 0; z < zCount; z++) {
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        children.push({
          subdivisionScheme: address.subdivisionScheme,
          level: address.level + 1,
          x: address.x * 2 + x,
          y: address.y * 2 + y,
          ...(zCount === 2 ? { z: address.z * 2 + z } : {})
        });
      }
    }
  }
  return children;
}
function cloneAvailability(value) {
  return value.kind === 'constant'
    ? { kind: 'constant', available: value.available }
    : { kind: 'bitstream', bytes: value.bytes.slice(), bitOffset: value.bitOffset, bitLength: value.bitLength };
}
function cloneSubtree(value) {
  return {
    address: { ...value.address },
    tileAvailability: cloneAvailability(value.tileAvailability),
    contentAvailability: value.contentAvailability.map(cloneAvailability),
    childSubtreeAvailability: cloneAvailability(value.childSubtreeAvailability),
    ...(value.propertyTables ? { propertyTables: JSON.parse(JSON.stringify(value.propertyTables)) } : {}),
    ...(value.tileMetadata !== undefined ? { tileMetadata: value.tileMetadata } : {}),
    ...(value.contentMetadata ? { contentMetadata: value.contentMetadata.slice() } : {}),
    ...(value.subtreeMetadata ? { subtreeMetadata: JSON.parse(JSON.stringify(value.subtreeMetadata)) } : {})
  };
}
function createOgcImplicitTileSource(options = {}) {
  const tiling = options.implicitTiling;
  if (!tiling || !['quadtree', 'octree'].includes(tiling.subdivisionScheme) ||
      !Number.isSafeInteger(tiling.subtreeLevels) || tiling.subtreeLevels < 1 || tiling.subtreeLevels > 52 ||
      !Number.isSafeInteger(tiling.availableLevels) || tiling.availableLevels < 1 ||
      typeof tiling.subtreeUriTemplate !== 'string' || tiling.subtreeUriTemplate.length === 0 ||
      !Array.isArray(tiling.contentUriTemplates) || tiling.contentUriTemplates.some(uri => typeof uri !== 'string' || uri.length === 0)) {
    fail('EARTH_3DTILES_INVALID_IMPLICIT_TILING', 'A valid implicit tiling descriptor is required.');
  }
  const templateProbe = {
    subdivisionScheme: tiling.subdivisionScheme, level: 0, x: 0, y: 0,
    ...(tiling.subdivisionScheme === 'octree' ? { z: 0 } : {})
  };
  expandOgcImplicitUriTemplate(tiling.subtreeUriTemplate, templateProbe);
  for (const uri of tiling.contentUriTemplates) expandOgcImplicitUriTemplate(uri, templateProbe);
  if (typeof options.fetch !== 'function') fail('EARTH_3DTILES_FETCH_UNAVAILABLE', 'Implicit tile traversal requires an injected fetch implementation.');
  if (typeof options.createTileDescriptor !== 'function') {
    fail('EARTH_3DTILES_TILE_DESCRIPTOR_FACTORY_REQUIRED', 'Traversal requires an explicit tile descriptor factory for CRS-aware bounds and tile semantics.');
  }
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const rootWorldTransform = (options.rootWorldTransform || identity).slice();
  if (!Array.isArray(rootWorldTransform) || rootWorldTransform.length !== 16 || !rootWorldTransform.every(Number.isFinite)) {
    fail('EARTH_3DTILES_INVALID_ROOT_WORLD_TRANSFORM', 'Implicit source root world transform must contain sixteen finite column-major values.');
  }
  const cache = new Map();
  function resolve(uri, baseUrl, context) {
    try {
      const result = typeof options.resolveUri === 'function'
        ? options.resolveUri(uri, { baseUrl, ...context })
        : (baseUrl ? new URL(uri, baseUrl).href : uri);
      if (typeof result !== 'string' || result.length === 0) fail('EARTH_3DTILES_INVALID_RESOLVED_URI', 'Resolved URI must be a non-empty string.', context);
      return result;
    } catch (error) {
      if (error instanceof EarthSubtreeError) throw error;
      fail('EARTH_3DTILES_INVALID_URI', 'Implicit resource URI resolution failed.', { ...context, cause: error.message });
    }
  }
  async function requestBytes(url, signal, kind) {
    if (signal && signal.aborted) fail('EARTH_CANCELLED', kind + ' retrieval was cancelled.');
    let response;
    try { response = await options.fetch(url, { signal }); }
    catch (error) {
      if (signal && signal.aborted) fail('EARTH_CANCELLED', kind + ' retrieval was cancelled.');
      fail('EARTH_3DTILES_RESOURCE_FETCH_FAILED', 'Fetching an implicit resource failed.', { kind, url, cause: error.message });
    }
    if (!response || response.ok !== true || typeof response.arrayBuffer !== 'function') {
      fail('EARTH_3DTILES_RESOURCE_HTTP_ERROR', 'Implicit resource response was unsuccessful.', { kind, url, status: response && response.status });
    }
    let bytes;
    try { bytes = await response.arrayBuffer(); }
    catch (error) {
      if (signal && signal.aborted) fail('EARTH_CANCELLED', kind + ' retrieval was cancelled.');
      fail('EARTH_3DTILES_RESOURCE_READ_FAILED', 'Reading an implicit resource failed.', { kind, url, cause: error.message });
    }
    if (signal && signal.aborted) fail('EARTH_CANCELLED', kind + ' retrieval was cancelled.');
    return { bytes, response };
  }
  async function getSubtree(address, requestOptions = {}) {
    validateAddress(address, tiling.subdivisionScheme);
    if (address.level >= tiling.availableLevels) return undefined;
    const { root } = subtreeAndLocalAddress(address, tiling.subtreeLevels);
    const key = [root.subdivisionScheme, root.level, root.x, root.y, root.z].join('/');
    if (requestOptions.signal && requestOptions.signal.aborted) fail('EARTH_CANCELLED', 'Subtree retrieval was cancelled.');
    if (cache.has(key)) return cloneSubtree(cache.get(key));
    const uri = expandOgcImplicitUriTemplate(tiling.subtreeUriTemplate, root);
    const url = resolve(uri, options.baseUrl, { kind: 'subtree', address: root });
    const { bytes } = await requestBytes(url, requestOptions.signal, 'subtree');
    const subtree = await parseOgcSubtree(bytes, {
      address: root,
      subdivisionScheme: tiling.subdivisionScheme,
      subtreeLevels: tiling.subtreeLevels,
      contentCount: tiling.contentUriTemplates.length,
      baseUrl: url,
      resolveUri: options.resolveUri,
      fetch: options.fetch,
      signal: requestOptions.signal,
      maxAvailabilityBits: options.maxAvailabilityBits,
      maxBufferByteLength: options.maxBufferByteLength
    });
    cache.set(key, subtree);
    return cloneSubtree(subtree);
  }
  async function getTile(address, requestOptions = {}) {
    validateAddress(address, tiling.subdivisionScheme);
    if (address.level >= tiling.availableLevels) return undefined;
    const subtree = await getSubtree(address, requestOptions);
    if (!subtree) return undefined;
    const { local } = subtreeAndLocalAddress(address, tiling.subtreeLevels);
    const index = getOgcImplicitTileAvailabilityIndex(local, tiling.subtreeLevels);
    if (!readOgcSubtreeAvailability(subtree.tileAvailability, index)) return undefined;
    const descriptor = await options.createTileDescriptor(address, { subtree, localAddress: local, tileAvailabilityIndex: index, worldTransform: rootWorldTransform.slice() });
    if (!descriptor || typeof descriptor.id !== 'string' || !Array.isArray(descriptor.contents) ||
        !Array.isArray(descriptor.worldTransform) || descriptor.worldTransform.length !== 16 || !descriptor.worldTransform.every(Number.isFinite) ||
        !descriptor.worldTransform.every((value, index) => value === rootWorldTransform[index])) {
      fail('EARTH_3DTILES_INVALID_TILE_DESCRIPTOR', 'Tile descriptor factory must return an Earth scene tile descriptor with the implicit root\'s composed world transform.');
    }
    return descriptor;
  }
  async function getChildren(address, requestOptions = {}) {
    const parent = await getTile(address, requestOptions);
    if (!parent || address.level + 1 >= tiling.availableLevels) return [];
    const { local } = subtreeAndLocalAddress(address, tiling.subtreeLevels);
    const parentSubtree = await getSubtree(address, requestOptions);
    const candidates = childAddresses(address);
    const result = [];
    for (let i = 0; i < candidates.length; i++) {
      const child = candidates[i];
      if (local.level + 1 < tiling.subtreeLevels) {
        const descriptor = await getTile(child, requestOptions);
        if (descriptor) result.push(descriptor);
      } else {
        const childLocal = {
          subdivisionScheme: tiling.subdivisionScheme,
          level: tiling.subtreeLevels,
          x: local.x * 2 + (child.x - address.x * 2),
          y: local.y * 2 + (child.y - address.y * 2),
          ...(tiling.subdivisionScheme === 'octree'
            ? { z: local.z * 2 + (child.z - address.z * 2) } : {})
        };
        const index = getOgcChildSubtreeAvailabilityIndex(childLocal, tiling.subtreeLevels);
        if (!readOgcSubtreeAvailability(parentSubtree.childSubtreeAvailability, index)) continue;
        const descriptor = await getTile(child, requestOptions);
        if (descriptor) result.push(descriptor);
      }
    }
    return result;
  }
  async function getContent(address, contentIndex, requestOptions = {}) {
    if (!Number.isSafeInteger(contentIndex) || contentIndex < 0 || contentIndex >= tiling.contentUriTemplates.length) {
      fail('EARTH_3DTILES_INVALID_CONTENT_INDEX', 'contentIndex must reference an implicit content template.');
    }
    const descriptor = await getTile(address, requestOptions);
    if (!descriptor) return undefined;
    const { local } = subtreeAndLocalAddress(address, tiling.subtreeLevels);
    const subtree = await getSubtree(address, requestOptions);
    const availability = subtree.contentAvailability[contentIndex];
    if (!availability) return undefined;
    const index = getOgcImplicitTileAvailabilityIndex(local, tiling.subtreeLevels);
    if (!readOgcSubtreeAvailability(availability, index)) return undefined;
    const content = descriptor.contents[contentIndex];
    if (!content) fail('EARTH_3DTILES_CONTENT_DESCRIPTOR_MISSING', 'Tile descriptor factory omitted a content entry required by the implicit template.', { contentIndex });
    const uri = expandOgcImplicitUriTemplate(tiling.contentUriTemplates[contentIndex], address);
    const url = resolve(uri, options.baseUrl, { kind: 'content', address, contentIndex });
    const { bytes, response } = await requestBytes(url, requestOptions.signal, 'content');
    const headerType = response.headers && typeof response.headers.get === 'function' ? response.headers.get('content-type') : undefined;
    const mediaType = (headerType || content.mediaType || '').split(';')[0].trim().toLowerCase();
    if (!mediaType) fail('EARTH_3DTILES_CONTENT_MEDIA_TYPE_MISSING', 'Implicit content response and descriptor do not declare a media type.', { address, contentIndex });
    const etag = response.headers && typeof response.headers.get === 'function' ? response.headers.get('etag') || undefined : undefined;
    return {
      tileId: descriptor.id,
      contentId: content.id,
      mediaType,
      data: bytes,
      ...(content.bounds ? { bounds: content.bounds } : {}),
      ...(etag ? { etag } : {})
    };
  }
  return Object.freeze({ getSubtree, getTile, getChildren, getContent });
}
module.exports = { createOgcImplicitTileSource, subtreeAndLocalAddress };
