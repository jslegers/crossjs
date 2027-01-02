'use strict';

const {
  getOgcImplicitTileAvailabilityIndex,
  getOgcChildSubtreeAvailabilityIndex,
  readOgcSubtreeAvailability
} = require('./ogc-3d-tiles-implicit.cjs');

class EarthSubtreeError extends Error {
  constructor(code, message, details) {
    super(message);
    this.name = 'EarthSubtreeError';
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}
function fail(code, message, details) {
  throw new EarthSubtreeError(code, message, details);
}
function asBytes(value) {
  if (value instanceof Uint8Array) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  fail('EARTH_3DTILES_INVALID_SUBTREE_BYTES', 'Subtree input must be an ArrayBuffer, typed-array view or JSON string.');
}
function decodeUtf8(bytes) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch (error) { fail('EARTH_3DTILES_INVALID_SUBTREE_UTF8', 'Subtree JSON must be valid UTF-8.', { cause: error.message }); }
}
function parseSubtreeInput(input) {
  if (typeof input === 'string') {
    try { return { json: JSON.parse(input), binaryChunk: undefined }; }
    catch (error) { fail('EARTH_3DTILES_INVALID_SUBTREE_JSON', 'Subtree JSON could not be parsed.', { cause: error.message }); }
  }
  const bytes = asBytes(input);
  if (bytes.length >= 4 && bytes[0] === 0x73 && bytes[1] === 0x75 && bytes[2] === 0x62 && bytes[3] === 0x74) {
    if (bytes.length < 24) fail('EARTH_3DTILES_INVALID_SUBTREE_HEADER', 'Binary subtree header must contain 24 bytes.');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const version = view.getUint32(4, true);
    if (version !== 1) fail('EARTH_3DTILES_UNSUPPORTED_SUBTREE_VERSION', 'Only binary subtree version 1 is supported.', { version });
    const jsonLengthBig = view.getBigUint64(8, true);
    const binaryLengthBig = view.getBigUint64(16, true);
    if (jsonLengthBig > BigInt(Number.MAX_SAFE_INTEGER) || binaryLengthBig > BigInt(Number.MAX_SAFE_INTEGER)) {
      fail('EARTH_3DTILES_SUBTREE_LENGTH_OVERFLOW', 'Binary subtree chunk length exceeds the safe integer range.');
    }
    const jsonLength = Number(jsonLengthBig), binaryLength = Number(binaryLengthBig);
    if (jsonLength % 8 !== 0 || binaryLength % 8 !== 0 ||
        24 + jsonLength + binaryLength !== bytes.length) {
      fail('EARTH_3DTILES_INVALID_SUBTREE_LENGTH', 'Binary subtree chunks must be 8-byte aligned and exactly match the file length.');
    }
    const jsonBytes = bytes.subarray(24, 24 + jsonLength);
    let json;
    try { json = JSON.parse(decodeUtf8(jsonBytes)); }
    catch (error) { fail('EARTH_3DTILES_INVALID_SUBTREE_JSON', 'Binary subtree JSON chunk could not be parsed.', { cause: error.message }); }
    return { json, binaryChunk: bytes.slice(24 + jsonLength, 24 + jsonLength + binaryLength) };
  }
  let json;
  try { json = JSON.parse(decodeUtf8(bytes)); }
  catch (error) { fail('EARTH_3DTILES_INVALID_SUBTREE_JSON', 'Subtree JSON could not be parsed.', { cause: error.message }); }
  return { json, binaryChunk: undefined };
}
function positiveInteger(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER', name + ' must be a non-negative safe integer.');
}
async function loadBuffers(json, binaryChunk, options) {
  if (json.buffers === undefined) return [];
  if (!Array.isArray(json.buffers)) fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFERS', 'buffers must be an array.');
  const result = [];
  for (let i = 0; i < json.buffers.length; i++) {
    const buffer = json.buffers[i];
    const maxBufferByteLength = options.maxBufferByteLength === undefined ? 536870912 : options.maxBufferByteLength;
    if (!Number.isSafeInteger(maxBufferByteLength) || maxBufferByteLength < 0 || !buffer || typeof buffer !== 'object' || !Number.isSafeInteger(buffer.byteLength) || buffer.byteLength < 0 || buffer.byteLength > maxBufferByteLength) {
      fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER', 'Each buffer requires a non-negative safe byteLength.', { bufferIndex: i });
    }
    let bytes;
    if (buffer.uri === undefined) {
      if (i !== 0 || binaryChunk === undefined) {
        fail('EARTH_3DTILES_MISSING_SUBTREE_BUFFER_URI', 'Only the first binary-subtree buffer may omit its URI.', { bufferIndex: i });
      }
      bytes = binaryChunk;
    } else {
      if (typeof buffer.uri !== 'string' || buffer.uri.length === 0 || /^data:/i.test(buffer.uri)) {
        fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER_URI', 'External subtree buffers require a non-empty non-data URI.', { bufferIndex: i });
      }
      if (typeof options.fetch !== 'function') {
        fail('EARTH_3DTILES_SUBTREE_FETCH_UNAVAILABLE', 'External subtree buffers require an injected fetch implementation.', { bufferIndex: i });
      }
      if (options.signal && options.signal.aborted) fail('EARTH_CANCELLED', 'Subtree buffer retrieval was cancelled.');
      let url;
      try {
        url = typeof options.resolveUri === 'function'
          ? options.resolveUri(buffer.uri, { baseUrl: options.baseUrl, bufferIndex: i })
          : (options.baseUrl ? new URL(buffer.uri, options.baseUrl).href : buffer.uri);
      } catch (error) {
        fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER_URI', 'External subtree buffer URI resolution failed.', { bufferIndex: i, cause: error.message });
      }
      if (typeof url !== 'string' || url.length === 0) fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER_URI', 'Resolved external buffer URI must be a non-empty string.', { bufferIndex: i });
      let response;
      try { response = await options.fetch(url, { signal: options.signal }); }
      catch (error) {
        if (options.signal && options.signal.aborted) fail('EARTH_CANCELLED', 'Subtree buffer retrieval was cancelled.');
        fail('EARTH_3DTILES_SUBTREE_BUFFER_FETCH_FAILED', 'Fetching an external subtree buffer failed.', { bufferIndex: i, cause: error.message });
      }
      if (!response || response.ok !== true || typeof response.arrayBuffer !== 'function') {
        fail('EARTH_3DTILES_SUBTREE_BUFFER_HTTP_ERROR', 'External subtree buffer response was unsuccessful.', { bufferIndex: i, status: response && response.status });
      }
      try { bytes = new Uint8Array(await response.arrayBuffer()); }
      catch (error) {
        if (options.signal && options.signal.aborted) fail('EARTH_CANCELLED', 'Subtree buffer retrieval was cancelled.');
        fail('EARTH_3DTILES_SUBTREE_BUFFER_READ_FAILED', 'Reading an external subtree buffer failed.', { bufferIndex: i, cause: error.message });
      }
      if (options.signal && options.signal.aborted) fail('EARTH_CANCELLED', 'Subtree buffer retrieval was cancelled.');
    }
    if (bytes.byteLength < buffer.byteLength) {
      fail('EARTH_3DTILES_SUBTREE_BUFFER_TRUNCATED', 'Subtree buffer is shorter than its declared byteLength.', { bufferIndex: i, expected: buffer.byteLength, actual: bytes.byteLength });
    }
    result.push(bytes.subarray(0, buffer.byteLength));
  }
  return result;
}
function makeAvailability(value, expectedBits, bufferViews, buffers, label) {
  if (!value || typeof value !== 'object') fail('EARTH_3DTILES_INVALID_AVAILABILITY', label + ' is required.');
  if (Object.prototype.hasOwnProperty.call(value, 'constant')) {
    if (value.constant !== 0 && value.constant !== 1) fail('EARTH_3DTILES_INVALID_AVAILABILITY', label + '.constant must be 0 or 1.');
    if (value.bitstream !== undefined) fail('EARTH_3DTILES_INVALID_AVAILABILITY', label + ' cannot declare both constant and bitstream.');
    if (value.availableCount !== undefined && value.availableCount !== (value.constant ? expectedBits : 0)) {
      fail('EARTH_3DTILES_INVALID_AVAILABLE_COUNT', label + '.availableCount conflicts with its constant value.');
    }
    return { kind: 'constant', available: value.constant === 1 };
  }
  if (!Number.isSafeInteger(value.bitstream) || value.bitstream < 0 ||
      !Array.isArray(bufferViews) || value.bitstream >= bufferViews.length) {
    fail('EARTH_3DTILES_INVALID_AVAILABILITY', label + '.bitstream must reference an existing bufferView.');
  }
  const view = bufferViews[value.bitstream];
  const byteLength = Math.ceil(expectedBits / 8);
  if (!view || view.byteLength < byteLength) fail('EARTH_3DTILES_INVALID_AVAILABILITY', label + ' bufferView is too short for the required bits.');
  const bytes = buffers[view.buffer].slice(view.byteOffset, view.byteOffset + byteLength);
  if (expectedBits % 8 !== 0) {
    const usedMask = (1 << (expectedBits % 8)) - 1;
    if ((bytes[bytes.length - 1] & ~usedMask) !== 0) {
      fail('EARTH_3DTILES_INVALID_AVAILABILITY_PADDING', label + ' trailing padding bits must be zero.');
    }
  }
  let count = 0;
  for (let i = 0; i < expectedBits; i++) if (readOgcSubtreeAvailability({ kind: 'bitstream', bytes, bitOffset: 0, bitLength: expectedBits }, i)) count++;
  if (value.availableCount !== undefined && (!Number.isSafeInteger(value.availableCount) || value.availableCount !== count)) {
    fail('EARTH_3DTILES_INVALID_AVAILABLE_COUNT', label + '.availableCount does not match the bitstream.');
  }
  return { kind: 'bitstream', bytes, bitOffset: 0, bitLength: expectedBits };
}
async function parseOgcSubtree(input, options = {}) {
  const scheme = options.subdivisionScheme;
  const arity = scheme === 'quadtree' ? 2 : scheme === 'octree' ? 3 : 0;
  if (!arity) fail('EARTH_3DTILES_INVALID_SUBDIVISION_SCHEME', 'Subtree parsing requires quadtree or octree.');
  const subtreeLevels = options.subtreeLevels;
  if (!Number.isSafeInteger(subtreeLevels) || subtreeLevels < 1 || subtreeLevels > 52) fail('EARTH_3DTILES_INVALID_SUBTREE_LEVELS', 'subtreeLevels must be a positive safe integer.');
  const contentCount = options.contentCount === undefined ? 0 : options.contentCount;
  if (!Number.isSafeInteger(contentCount) || contentCount < 0) fail('EARTH_3DTILES_INVALID_CONTENT_COUNT', 'contentCount must be a non-negative safe integer.');
  if (options.signal && options.signal.aborted) fail('EARTH_CANCELLED', 'Subtree parsing was cancelled.');
  const address = options.address;
  if (!address || address.subdivisionScheme !== scheme || !Number.isSafeInteger(address.level) || address.level < 0 ||
      !Number.isSafeInteger(address.x) || address.x < 0 || !Number.isSafeInteger(address.y) || address.y < 0 ||
      (arity === 3 && (!Number.isSafeInteger(address.z) || address.z < 0)) ||
      (arity === 2 && address.z !== undefined) || address.level % subtreeLevels !== 0) {
    fail('EARTH_3DTILES_SUBTREE_ADDRESS_REQUIRED', 'Subtree address must be a valid aligned address in the selected subdivision scheme.');
  }
  const addressLimit = 2 ** address.level;
  if (!Number.isSafeInteger(addressLimit) || address.x >= addressLimit || address.y >= addressLimit || (arity === 3 && address.z >= addressLimit)) {
    fail('EARTH_3DTILES_SUBTREE_ADDRESS_REQUIRED', 'Subtree address coordinates exceed their level bounds.');
  }
  const { json, binaryChunk } = parseSubtreeInput(input);
  if (!json || typeof json !== 'object' || Array.isArray(json)) fail('EARTH_3DTILES_INVALID_SUBTREE_JSON', 'Subtree JSON root must be an object.');
  if (!Array.isArray(json.bufferViews) && json.bufferViews !== undefined) fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER_VIEWS', 'bufferViews must be an array.');
  const buffers = await loadBuffers(json, binaryChunk, options);
  if (options.signal && options.signal.aborted) fail('EARTH_CANCELLED', 'Subtree parsing was cancelled.');
  const bufferViews = json.bufferViews || [];
  for (let i = 0; i < bufferViews.length; i++) {
    const view = bufferViews[i];
    if (!view || !Number.isSafeInteger(view.buffer) || view.buffer < 0 || view.buffer >= buffers.length) {
      fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER_VIEW', 'bufferView references an invalid buffer.', { bufferViewIndex: i });
    }
    const byteOffset = view.byteOffset === undefined ? 0 : view.byteOffset;
    positiveInteger(byteOffset, 'bufferView.byteOffset');
    positiveInteger(view.byteLength, 'bufferView.byteLength');
    const viewEnd = byteOffset + view.byteLength;
    if (!Number.isSafeInteger(viewEnd) || byteOffset % 8 !== 0 || viewEnd > buffers[view.buffer].byteLength) {
      fail('EARTH_3DTILES_INVALID_SUBTREE_BUFFER_VIEW', 'bufferView must be 8-byte aligned and within its buffer.', { bufferViewIndex: i });
    }
    view.byteOffset = byteOffset;
  }
  const n = BigInt(arity === 2 ? 4 : 8);
  let tileBits = 0n;
  for (let level = 0; level < subtreeLevels; level++) tileBits += n ** BigInt(level);
  const childBits = n ** BigInt(subtreeLevels);
  if (tileBits > BigInt(Number.MAX_SAFE_INTEGER) || childBits > BigInt(Number.MAX_SAFE_INTEGER)) {
    fail('EARTH_3DTILES_SUBTREE_TOO_LARGE', 'Subtree availability exceeds the safe integer range.');
  }
  const tileAvailability = makeAvailability(json.tileAvailability, Number(tileBits), bufferViews, buffers, 'tileAvailability');
  const childSubtreeAvailability = makeAvailability(json.childSubtreeAvailability, Number(childBits), bufferViews, buffers, 'childSubtreeAvailability');
  const maxAvailabilityBits = options.maxAvailabilityBits === undefined ? 10000000 : options.maxAvailabilityBits;
  if (!Number.isSafeInteger(maxAvailabilityBits) || maxAvailabilityBits < 1 || tileBits > BigInt(maxAvailabilityBits) || childBits > BigInt(maxAvailabilityBits)) {
    fail('EARTH_3DTILES_SUBTREE_TOO_LARGE', 'Subtree availability exceeds the configured parsing limit.');
  }
  let hasAvailableTile = false;
  for (let level = 0; level < subtreeLevels; level++) {
    const side = 2 ** level;
    for (let z = 0; z < (arity === 3 ? side : 1); z++) {
      for (let y = 0; y < side; y++) {
        for (let x = 0; x < side; x++) {
          const addressAtLevel = { subdivisionScheme: scheme, level, x, y, ...(arity === 3 ? { z } : {}) };
          const tileIndex = getOgcImplicitTileAvailabilityIndex(addressAtLevel, subtreeLevels);
          const tileAvailable = readOgcSubtreeAvailability(tileAvailability, tileIndex);
          if (tileAvailable) {
            hasAvailableTile = true;
            if (level > 0) {
              const parentAddress = { subdivisionScheme: scheme, level: level - 1, x: Math.floor(x / 2), y: Math.floor(y / 2), ...(arity === 3 ? { z: Math.floor(z / 2) } : {}) };
              const parentIndex = getOgcImplicitTileAvailabilityIndex(parentAddress, subtreeLevels);
              if (!readOgcSubtreeAvailability(tileAvailability, parentIndex)) {
                fail('EARTH_3DTILES_INVALID_TILE_AVAILABILITY_HIERARCHY', 'An available tile must have an available parent.', { address: addressAtLevel });
              }
            }
          }
        }
      }
    }
  }
  if (!hasAvailableTile) fail('EARTH_3DTILES_EMPTY_SUBTREE', 'Each subtree must contain at least one available tile.');
  let contentAvailability = [];
  if (contentCount === 0) {
    if (json.contentAvailability !== undefined) fail('EARTH_3DTILES_UNEXPECTED_CONTENT_AVAILABILITY', 'contentAvailability must be omitted when the implicit root has no content templates.');
  } else {
    if (!Array.isArray(json.contentAvailability) || json.contentAvailability.length !== contentCount) {
      fail('EARTH_3DTILES_CONTENT_AVAILABILITY_COUNT', 'contentAvailability must contain one entry per content template.');
    }
    contentAvailability = json.contentAvailability.map((entry, index) =>
      makeAvailability(entry, Number(tileBits), bufferViews, buffers, 'contentAvailability[' + index + ']'));
    for (let contentIndex = 0; contentIndex < contentAvailability.length; contentIndex++) {
      for (let level = 0; level < subtreeLevels; level++) {
        const side = 2 ** level;
        for (let z = 0; z < (arity === 3 ? side : 1); z++) {
          for (let y = 0; y < side; y++) {
            for (let x = 0; x < side; x++) {
              const tileAddress = { subdivisionScheme: scheme, level, x, y, ...(arity === 3 ? { z } : {}) };
              const index = getOgcImplicitTileAvailabilityIndex(tileAddress, subtreeLevels);
              if (readOgcSubtreeAvailability(contentAvailability[contentIndex], index) &&
                  !readOgcSubtreeAvailability(tileAvailability, index)) {
                fail('EARTH_3DTILES_INVALID_CONTENT_AVAILABILITY_HIERARCHY', 'Content cannot be available when its tile is unavailable.', { contentIndex, address: tileAddress });
              }
            }
          }
        }
      }
    }
  }
  const address = options.address;
  if (!address) fail('EARTH_3DTILES_SUBTREE_ADDRESS_REQUIRED', 'Subtree address is required.');
  const propertyTables = json.propertyTables === undefined ? [] : json.propertyTables;
  if (!Array.isArray(propertyTables)) fail('EARTH_3DTILES_INVALID_PROPERTY_TABLES', 'propertyTables must be an array.');
  const validateTableIndex = (index, label) => {
    if (!Number.isSafeInteger(index) || index < 0 || index >= propertyTables.length) {
      fail('EARTH_3DTILES_INVALID_PROPERTY_TABLE_INDEX', label + ' must reference an existing property table.');
    }
  };
  if (json.tileMetadata !== undefined) validateTableIndex(json.tileMetadata, 'tileMetadata');
  if (json.contentMetadata !== undefined) {
    if (!Array.isArray(json.contentMetadata) || json.contentMetadata.length !== contentCount) {
      fail('EARTH_3DTILES_INVALID_CONTENT_METADATA', 'contentMetadata must contain one entry per content template.');
    }
    for (let i = 0; i < json.contentMetadata.length; i++) {
      if (json.contentMetadata[i] !== null) validateTableIndex(json.contentMetadata[i], 'contentMetadata[' + i + ']');
    }
  }
  const subtreeMetadata = json.subtreeMetadata;
  if (subtreeMetadata !== undefined && (!subtreeMetadata || typeof subtreeMetadata.class !== 'string' ||
      !subtreeMetadata.properties || typeof subtreeMetadata.properties !== 'object' || Array.isArray(subtreeMetadata.properties))) {
    fail('EARTH_3DTILES_INVALID_SUBTREE_METADATA', 'subtreeMetadata requires a class identifier and properties object.');
  }
  return {
    address,
    tileAvailability,
    contentAvailability,
    childSubtreeAvailability,
    ...(propertyTables.length ? { propertyTables } : {}),
    ...(json.tileMetadata !== undefined ? { tileMetadata: json.tileMetadata } : {}),
    ...(json.contentMetadata !== undefined ? { contentMetadata: json.contentMetadata } : {}),
    ...(subtreeMetadata !== undefined ? { subtreeMetadata: { classId: subtreeMetadata.class, properties: JSON.parse(JSON.stringify(subtreeMetadata.properties)), ...(subtreeMetadata.extensions !== undefined ? { extensions: JSON.parse(JSON.stringify(subtreeMetadata.extensions)) } : {}), ...(subtreeMetadata.extras !== undefined ? { extras: JSON.parse(JSON.stringify(subtreeMetadata.extras)) } : {}) } } : {})
  };
}

module.exports = { EarthSubtreeError, parseOgcSubtree };
