// GENERATED from src/io/zip.cjs by scripts/generate-esm.cjs. Do not edit.
import _____util_bytes from '../util/bytes.mjs';
import _____util_io from '../util/io.mjs';
const module = { exports: {} };
(function (module, exports) {

/**
 * ZIP container support. The record layout and streaming/CRC validation
 * approach are informed by JSZip; DEFLATE interoperability follows pako's
 * zlib-compatible raw-DEFLATE contract. No JSZip or pako runtime code is used.
 */
const { toUint8Array, concatUint8Arrays } = _____util_bytes;
const { compressBytes, decompressBytes } = _____util_io;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });
const LOCAL = 0x04034b50, CENTRAL = 0x02014b50, END = 0x06054b50;
const U32_MAX = 0xffffffff;

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
/**
 * Compute the ZIP/IEEE CRC-32 checksum.
 * @publicApi
 * @module io.zip
 * @function crc32
 * @param {ArrayBuffer | ArrayBufferView} input
 * @returns {number}
 */
function crc32(input) {
  const bytes = toUint8Array(input);
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}
function checkRange(bytes, offset, length, label) {
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset + length > bytes.length) {
    throw new Error('Invalid ZIP: truncated ' + label);
  }
}
function u16(view, offset) { return view.getUint16(offset, true); }
function u32(view, offset) { return view.getUint32(offset, true); }
function put16(view, offset, value) { view.setUint16(offset, value, true); }
function put32(view, offset, value) { view.setUint32(offset, value >>> 0, true); }
function asBytes(value) {
  if (typeof value === 'string') return textEncoder.encode(value);
  return new Uint8Array(toUint8Array(value));
}
function safeName(name) {
  const value = String(name).replace(/\\/g, '/');
  if (!value || value.startsWith('/') || /^[A-Za-z]:/.test(value) || value.split('/').some(part => part === '..')) {
    throw new TypeError('ZIP entry name must be a safe relative path');
  }
  return value;
}

/**
 * Create a ZIP archive from an object or array of `{ name, data }` entries.
 * @publicApi
 * @module io.zip
 * @function createZip
 * @param {Record<string, ArrayBuffer | ArrayBufferView | string> | Array<{name:string,data:ArrayBuffer | ArrayBufferView | string}>} entries
 * @param {object} [options]
 * @returns {Promise<Uint8Array>}
 */
async function createZip(entries, options = {}) {
  const list = Array.isArray(entries) ? entries : Object.entries(entries || {}).map(([name, data]) => ({ name, data }));
  if (list.length > 0xffff) throw new RangeError('ZIP64 archives are not supported (too many entries)');
  const defaultMethod = String(options.compression || 'STORE').toUpperCase();
  if (defaultMethod !== 'STORE' && defaultMethod !== 'DEFLATE') throw new RangeError('ZIP compression must be STORE or DEFLATE');
  const locals = [], centrals = [];
  let offset = 0;
  for (const entry of list) {
    const rawName = String(entry.name);
    const name = safeName(entry.directory && !rawName.endsWith('/') ? rawName + '/' : rawName);
    const nameBytes = textEncoder.encode(name);
    if (nameBytes.length > 0xffff) throw new RangeError('ZIP entry name is too long');
    const input = asBytes(entry.data == null ? new Uint8Array(0) : entry.data);
    const methodName = String(entry.compression || defaultMethod).toUpperCase();
    if (methodName !== 'STORE' && methodName !== 'DEFLATE') throw new RangeError('Unsupported ZIP compression: ' + methodName);
    const method = methodName === 'STORE' ? 0 : 8;
    const packed = method === 0 ? input : await compressBytes(input, 'deflate-raw', { zlib: options.zlib });
    if (input.length > U32_MAX || packed.length > U32_MAX || offset > U32_MAX) throw new RangeError('ZIP64 archives are not supported');
    const checksum = crc32(input);
    const local = new Uint8Array(30 + nameBytes.length + packed.length);
    const lv = new DataView(local.buffer);
    put32(lv, 0, LOCAL); put16(lv, 4, 20); put16(lv, 6, 0x0800); put16(lv, 8, method);
    put16(lv, 10, 0); put16(lv, 12, 0x21); put32(lv, 14, checksum); put32(lv, 18, packed.length); put32(lv, 22, input.length);
    put16(lv, 26, nameBytes.length); put16(lv, 28, 0);
    local.set(nameBytes, 30); local.set(packed, 30 + nameBytes.length);
    locals.push(local);
    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    put32(cv, 0, CENTRAL); put16(cv, 4, 0x031e); put16(cv, 6, 20); put16(cv, 8, 0x0800);
    put16(cv, 10, method); put16(cv, 12, 0); put16(cv, 14, 0x21); put32(cv, 16, checksum); put32(cv, 20, packed.length); put32(cv, 24, input.length);
    put16(cv, 28, nameBytes.length); put16(cv, 30, 0); put16(cv, 32, 0); put16(cv, 34, 0);
    put32(cv, 38, entry.directory ? 0x10 : 0); put32(cv, 42, offset);
    central.set(nameBytes, 46); centrals.push(central);
    offset += local.length;
  }
  const centralBytes = concatUint8Arrays(centrals);
  if (centralBytes.length > U32_MAX || offset > U32_MAX) throw new RangeError('ZIP64 archives are not supported');
  const comment = textEncoder.encode(String(options.comment || ''));
  if (comment.length > 0xffff) throw new RangeError('ZIP comment is too long');
  const end = new Uint8Array(22 + comment.length), ev = new DataView(end.buffer);
  put32(ev, 0, END); put16(ev, 4, 0); put16(ev, 6, 0); put16(ev, 8, list.length); put16(ev, 10, list.length);
  put32(ev, 12, centralBytes.length); put32(ev, 16, offset); put16(ev, 20, comment.length); end.set(comment, 22);
  return concatUint8Arrays([...locals, centralBytes, end]);
}

/**
 * Parse a ZIP central directory. Entry data is extracted lazily with `extract()`.
 * @publicApi
 * @module io.zip
 * @function readZip
 * @param {ArrayBuffer | ArrayBufferView} input
 * @param {object} [options]
 * @returns {object}
 */
function readZip(input, options = {}) {
  const bytes = toUint8Array(input), view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const maxEntries = options.maxEntries == null ? 10000 : options.maxEntries;
  const maxEntryBytes = options.maxEntryBytes == null ? 256 * 1024 * 1024 : options.maxEntryBytes;
  if (!Number.isSafeInteger(maxEntries) || maxEntries < 0 || !Number.isSafeInteger(maxEntryBytes) || maxEntryBytes < 0) throw new RangeError('Invalid ZIP limits');
  const min = Math.max(0, bytes.length - 22 - 0xffff);
  let endOffset = -1;
  for (let i = bytes.length - 22; i >= min; i--) if (u32(view, i) === END) { endOffset = i; break; }
  if (endOffset < 0) throw new Error('Invalid ZIP: end of central directory not found');
  checkRange(bytes, endOffset, 22, 'end record');
  const disk = u16(view, endOffset + 4), centralDisk = u16(view, endOffset + 6);
  const diskCount = u16(view, endOffset + 8), count = u16(view, endOffset + 10);
  const centralSize = u32(view, endOffset + 12), centralOffset = u32(view, endOffset + 16);
  const commentLength = u16(view, endOffset + 20);
  if (disk || centralDisk || diskCount !== count) throw new Error('Multi-disk ZIP archives are not supported');
  if (count === 0xffff || centralSize === U32_MAX || centralOffset === U32_MAX) throw new Error('ZIP64 archives are not supported');
  if (count > maxEntries) throw new RangeError('ZIP entry count exceeds maxEntries');
  checkRange(bytes, endOffset + 22, commentLength, 'archive comment');
  checkRange(bytes, centralOffset, centralSize, 'central directory');
  const comment = textDecoder.decode(bytes.subarray(endOffset + 22, endOffset + 22 + commentLength));
  const entries = [];
  let cursor = centralOffset;
  for (let index = 0; index < count; index++) {
    checkRange(bytes, cursor, 46, 'central entry');
    if (u32(view, cursor) !== CENTRAL) throw new Error('Invalid ZIP: central directory signature mismatch');
    const flags = u16(view, cursor + 8), method = u16(view, cursor + 10);
    const checksum = u32(view, cursor + 16), compressedSize = u32(view, cursor + 20), size = u32(view, cursor + 24);
    const nameLength = u16(view, cursor + 28), extraLength = u16(view, cursor + 30), entryCommentLength = u16(view, cursor + 32);
    const localOffset = u32(view, cursor + 42), total = 46 + nameLength + extraLength + entryCommentLength;
    checkRange(bytes, cursor, total, 'central entry fields');
    if (flags & 1) throw new Error('Encrypted ZIP entries are not supported');
    if (flags & 0x40) throw new Error('Strongly encrypted ZIP entries are not supported');
    if (method !== 0 && method !== 8) throw new Error('Unsupported ZIP compression method: ' + method);
    if (size > maxEntryBytes) throw new RangeError('ZIP entry exceeds maxEntryBytes');
    const name = textDecoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
    const entry = {
      name, method: method === 0 ? 'STORE' : 'DEFLATE', crc32: checksum,
      compressedSize, uncompressedSize: size, directory: name.endsWith('/') || (u32(view, cursor + 38) & 0x10) !== 0,
      async extract(extractOptions = {}) {
        checkRange(bytes, localOffset, 30, 'local header');
        if (u32(view, localOffset) !== LOCAL) throw new Error('Invalid ZIP: local header signature mismatch');
        const localNameLength = u16(view, localOffset + 26), localExtraLength = u16(view, localOffset + 28);
        const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
        checkRange(bytes, dataOffset, compressedSize, 'entry data');
        if (dataOffset + compressedSize > centralOffset) throw new Error('Invalid ZIP: entry data overlaps the central directory');
        const packed = bytes.subarray(dataOffset, dataOffset + compressedSize);
        const outputLimit = extractOptions.maxBytes == null ? maxEntryBytes : extractOptions.maxBytes;
        if (!Number.isSafeInteger(outputLimit) || outputLimit < 0) throw new RangeError('maxBytes must be a non-negative safe integer');
        if (size > outputLimit) throw new RangeError('ZIP entry exceeds maxBytes');
        const inflateLimit = Math.max(1, Math.min(outputLimit, size));
        const result = method === 0 ? new Uint8Array(packed) : await decompressBytes(packed, 'deflate-raw', { maxBytes: inflateLimit, outputLength: size });
        if (result.length !== size) throw new Error('ZIP entry size mismatch: ' + name);
        if (options.checkCRC !== false && crc32(result) !== checksum) throw new Error('ZIP entry CRC32 mismatch: ' + name);
        return result;
      }
    };
    entries.push(entry);
    cursor += total;
  }
  return { entries, comment, async extract(name, extractOptions) {
    const entry = entries.find(item => item.name === name);
    if (!entry) throw new Error('ZIP entry not found: ' + name);
    return entry.extract(extractOptions);
  }};
}

module.exports = { crc32, createZip, readZip };
})(module, module.exports);

export default module.exports;
export const { crc32, createZip, readZip } = module.exports;
