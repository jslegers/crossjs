// GENERATED from src/util/io/portable.cjs by scripts/generate-esm.cjs. Do not edit.
import _____bytes from '../bytes.mjs';
import _____errors from '../errors.mjs';
const module = { exports: {} };
(function (module, exports) {

/**
 * Portable serialization, CSV and byte-oriented I/O helpers.
 * @publicApi
 * @module util.io
 */

const { toUint8Array, concatUint8Arrays } = _____bytes;
const { ParseError } = _____errors;

const UTF8 = 'utf-8';

/**
 * Encode a string as UTF-8 bytes.
 * @publicApi
 * @module util.io
 * @function encodeText
 * @param {string} value
 * @param {object} [options]
 * @returns {Uint8Array}
 */
function encodeText(value, options = {}) {
  const encoding = options.encoding || UTF8;
  if (!/^utf-?8$/i.test(encoding)) throw new RangeError('TextEncoder only supports UTF-8');
  return new TextEncoder().encode(String(value));
}

/**
 * Decode bytes into text.
 * @publicApi
 * @module util.io
 * @function decodeText
 * @param {ArrayBuffer | ArrayBufferView} value
 * @param {object} [options]
 * @returns {string}
 */
function decodeText(value, options = {}) {
  const { encoding = UTF8, fatal = false, ignoreBOM = false } = options;
  return new TextDecoder(encoding, { fatal, ignoreBOM }).decode(toUint8Array(value));
}

/**
 * Serialize a value as JSON text.
 * @publicApi
 * @module util.io
 * @function encodeJSON
 * @param {unknown} value
 * @param {object} [options]
 * @returns {string}
 */
function encodeJSON(value, options = {}) {
  const { space = 0, replacer = null } = options;
  const text = JSON.stringify(value, replacer, space);
  if (text === undefined) throw new TypeError('Value is not JSON serializable');
  return text;
}

/**
 * Parse JSON text or UTF-8 bytes.
 * @publicApi
 * @module util.io
 * @function decodeJSON
 * @param {string | ArrayBuffer | ArrayBufferView} input
 * @param {object} [options]
 * @returns {unknown}
 */
function decodeJSON(input, options = {}) {
  const { reviver = undefined } = options;
  const text = typeof input === 'string' ? input : decodeText(input);
  try {
    return JSON.parse(text, reviver);
  } catch (error) {
    throw new ParseError(`Invalid JSON: ${error.message}`, { cause: error });
  }
}

/**
 * Serialize a value as UTF-8 JSON bytes.
 * @publicApi
 * @module util.io
 * @function encodeJSONBytes
 * @param {unknown} value
 * @param {object} [options]
 * @returns {Uint8Array}
 */
function encodeJSONBytes(value, options = {}) {
  return encodeText(encodeJSON(value, options));
}

/**
 * Parse JSON from UTF-8 bytes.
 * @publicApi
 * @module util.io
 * @function decodeJSONBytes
 * @param {ArrayBuffer | ArrayBufferView} value
 * @param {object} [options]
 * @returns {unknown}
 */
function decodeJSONBytes(value, options = {}) {
  return decodeJSON(value, options);
}

/**
 * Detect a likely delimiter from the first CSV record.
 * @publicApi
 * @module util.io
 * @function detectDelimiter
 * @param {string} text
 * @param {string[]} candidates?
 * @returns {string}
 */
function detectDelimiter(text, candidates = [',', '\t', ';', '|']) {
  const line = String(text).replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0] || '';
  let best = candidates[0], bestCount = -1;
  for (const delimiter of candidates) {
    let count = 0, quoted = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') {
        if (quoted && line[i + 1] === '"') i++;
        else quoted = !quoted;
      } else if (!quoted && line.startsWith(delimiter, i)) {
        count++; i += delimiter.length - 1;
      }
    }
    if (count > bestCount) { best = delimiter; bestCount = count; }
  }
  return best;
}

/**
 * Parse CSV text into rows or header-keyed records.
 * @publicApi
 * @module util.io
 * @function parseCSV
 * @param {string} input
 * @param {object} [options]
 * @returns {Array<object | unknown[]>}
 */
function parseCSV(input, options = {}) {
  const {
    delimiter = 'auto', quote = '"', headers = true, skipEmptyLines = true,
    dynamicTyping = false, trim = false, comment = null
  } = options;
  const text = String(input).replace(/^\uFEFF/, '');
  const sep = delimiter === 'auto' ? detectDelimiter(text) : delimiter;
  if (typeof sep !== 'string' || sep.length === 0) throw new TypeError('delimiter must be a non-empty string');
  if (typeof quote !== 'string' || quote.length !== 1) throw new TypeError('quote must be a single character');
  const rows = [];
  let row = [], field = '', quoted = false, atFieldStart = true;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === quote) {
        if (text[i + 1] === quote) { field += quote; i++; }
        else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === quote && atFieldStart) { quoted = true; atFieldStart = false; continue; }
    if (text.startsWith(sep, i)) {
      row.push(trim ? field.trim() : field); field = ''; atFieldStart = true; i += sep.length - 1; continue;
    }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(trim ? field.trim() : field); field = ''; atFieldStart = true;
      if (!(skipEmptyLines && row.length === 1 && row[0] === '') && !(comment && String(row[0]).startsWith(comment))) rows.push(row);
      row = []; continue;
    }
    field += ch; atFieldStart = false;
  }
  if (quoted) throw new SyntaxError('Unterminated quoted CSV field');
  row.push(trim ? field.trim() : field);
  if (!(skipEmptyLines && row.length === 1 && row[0] === '') && !(comment && String(row[0]).startsWith(comment))) rows.push(row);
  if (!headers) return dynamicTyping ? rows.map(values => values.map(coerceCSVValue)) : rows;
  if (!rows.length) return [];
  const names = rows.shift().map(name => trim ? name.trim() : name);
  return rows.map(values => {
    const record = {};
    for (let i = 0; i < names.length; i++) record[names[i]] = dynamicTyping ? coerceCSVValue(values[i] ?? '') : (values[i] ?? '');
    return record;
  });
}

/**
 * @param {string} value
 * @returns {unknown}
 */
function coerceCSVValue(value) {
  if (value === '') return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(value)) {
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  return value;
}

/**
 * Serialize rows or records as CSV text.
 * @publicApi
 * @module util.io
 * @function stringifyCSV
 * @param {Array<object | unknown[]>} data
 * @param {object} [options]
 * @returns {string}
 */
function stringifyCSV(data, options = {}) {
  const {
    delimiter = ',', quote = '"', newline = '\n', headers = true,
    columns = null, nullValue = '', formulaEscape = false
  } = options;
  if (!Array.isArray(data)) throw new TypeError('CSV data must be an array');
  if (typeof delimiter !== 'string' || delimiter.length === 0 || typeof quote !== 'string' || quote.length !== 1) throw new TypeError('Invalid delimiter or quote');
  const objectRows = data.length > 0 && data.some(row => row !== null && typeof row === 'object' && !Array.isArray(row));
  const keys = columns ? Array.from(columns, String) : objectRows
    ? Array.from(new Set(data.flatMap(row => row && typeof row === 'object' ? Object.keys(row) : [])))
    : [];
  const rows = [];
  if (headers && objectRows) rows.push(keys);
  else if (headers && !objectRows && keys.length) rows.push(keys);
  for (const item of data) {
    const values = objectRows ? keys.map(key => item == null ? nullValue : item[key]) : (Array.isArray(item) ? item : [item]);
    rows.push(values.map(value => {
      let text = value == null ? nullValue : value instanceof Date ? value.toISOString() : String(value);
      if (formulaEscape && /^[\s]*[=+@\-]/.test(text)) text = `'${text}`;
      return text;
    }));
  }
  return rows.map(row => row.map(value => {
    const text = String(value);
    return text.includes(delimiter) || text.includes(quote) || /[\r\n]/.test(text) || /^\s|\s$/.test(text)
      ? quote + text.split(quote).join(quote + quote) + quote : text;
  }).join(delimiter)).join(newline);
}

/**
 * Yield byte chunks from a buffer, Blob, Response, ReadableStream or async iterable.
 * @publicApi
 * @module util.io
 * @function streamBytes
 * @param {unknown} source
 * @param {object} [options]
 * @returns {AsyncGenerator<Uint8Array>}
 */
async function* streamBytes(source, options = {}) {
  const { signal, chunkSize = 65536 } = options;
  if (!Number.isInteger(chunkSize) || chunkSize < 1) throw new RangeError('chunkSize must be a positive integer');
  if (signal?.aborted) throw signal.reason ?? new Error('The operation was aborted');
  if (source instanceof ArrayBuffer || ArrayBuffer.isView(source)) {
    const bytes = toUint8Array(source);
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      if (signal?.aborted) throw signal.reason ?? new Error('The operation was aborted');
      yield bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
    }
    return;
  }
  if (typeof Blob !== 'undefined' && source instanceof Blob) {
    yield* streamBytes(source.stream(), { signal, chunkSize });
    return;
  }
  if (typeof Response !== 'undefined' && source instanceof Response) {
    if (!source.body) return;
    yield* streamBytes(source.body, { signal, chunkSize });
    return;
  }
  if (source && typeof source.getReader === 'function') {
    const reader = source.getReader();
    let completed = false;
    let cancellation;
    const cancelReader = reason => {
      if (!cancellation) {
        try {
          // Cancellation of a TransformStream pipeline can remain pending while
          // its writable side is backpressured. Start cancellation, but do not
          // make generator cleanup wait for that promise.
          cancellation = Promise.resolve(reader.cancel(reason));
          cancellation.catch(() => {});
        } catch (_) {
          cancellation = Promise.resolve();
        }
      }
      return cancellation;
    };
    const abort = () => { cancelReader(signal.reason); };
    signal?.addEventListener('abort', abort, { once: true });
    try {
      while (true) {
        if (signal?.aborted) throw signal.reason ?? new Error('The operation was aborted');
        const { done, value } = await reader.read();
        if (signal?.aborted) throw signal.reason ?? new Error('The operation was aborted');
        if (done) { completed = true; break; }
        if (value != null) yield toUint8Array(value);
      }
    } finally {
      signal?.removeEventListener('abort', abort);
      if (!completed) cancelReader(signal?.reason);
      reader.releaseLock();
    }
    return;
  }
  if (source && typeof source[Symbol.asyncIterator] === 'function') {
    for await (const chunk of source) {
      if (signal?.aborted) throw signal.reason ?? new Error('The operation was aborted');
      yield toUint8Array(chunk);
    }
    return;
  }
  throw new TypeError('Unsupported byte source');
}

/**
 * Collect a byte source into one Uint8Array.
 * @publicApi
 * @module util.io
 * @function collectBytes
 * @param {unknown} source
 * @param {object} [options]
 * @returns {Promise<Uint8Array>}
 */
async function collectBytes(source, options = {}) {
  const { maxBytes = Infinity, signal, chunkSize } = options;
  if (!(maxBytes === Infinity || (Number.isSafeInteger(maxBytes) && maxBytes >= 0))) throw new RangeError('maxBytes must be a non-negative safe integer or Infinity');
  const chunks = []; let size = 0;
  for await (const chunk of streamBytes(source, { signal, chunkSize })) {
    size += chunk.byteLength;
    if (size > maxBytes) throw new RangeError(`Input exceeds maxBytes (${maxBytes})`);
    chunks.push(chunk);
  }
  return concatUint8Arrays(chunks);
}

/**
 * Read bytes from a URL, Response, Blob, stream or byte buffer.
 * @publicApi
 * @module util.io
 * @function readBytes
 * @param {unknown} source
 * @param {object} [options]
 * @returns {Promise<Uint8Array>}
 */
async function readBytes(source, options = {}) {
  if (typeof source === 'string' || source instanceof URL) {
    const fetcher = options.fetch || globalThis.fetch;
    if (typeof fetcher !== 'function') throw new Error('Fetch is not available in this runtime');
    const requestInit = { ...(options.requestInit || {}) };
    if (options.signal && !requestInit.signal) requestInit.signal = options.signal;
    const response = await fetcher(String(source), requestInit);
    if (!response.ok) throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    return collectBytes(response, options);
  }
  if (typeof Response !== 'undefined' && source instanceof Response) {
    if (!source.ok) throw new Error(`Request failed: ${source.status} ${source.statusText}`);
    return collectBytes(source, options);
  }
  return collectBytes(source, options);
}

/**
 * Read and decode text from a supported byte source.
 * @publicApi
 * @module util.io
 * @function readText
 * @param {unknown} source
 * @param {object} [options]
 * @returns {Promise<string>}
 */
async function readText(source, options = {}) {
  const { encoding = UTF8, fatal = false, ignoreBOM = false } = options;
  return new TextDecoder(encoding, { fatal, ignoreBOM }).decode(await readBytes(source, options));
}

/**
 * Load JSON from a supported byte source.
 * @publicApi
 * @module util.io
 * @function loadJSON
 * @param {unknown} source
 * @param {object} [options]
 * @returns {Promise<unknown>}
 */
async function loadJSON(source, options = {}) {
  const { reviver, ...readOptions } = options;
  return decodeJSON(await readText(source, readOptions), { reviver });
}

/**
 * Load CSV from a supported byte source.
 * @publicApi
 * @module util.io
 * @function loadCSV
 * @param {unknown} source
 * @param {object} [options]
 * @returns {Promise<Array<object | unknown[]>>}
 */
async function loadCSV(source, options = {}) {
  const { encoding = UTF8, ...csvOptions } = options;
  return parseCSV(await readText(source, { ...options, encoding }), csvOptions);
}

/**
 * Serialize JSON as UTF-8 bytes.
 * @publicApi
 * @module util.io
 * @function saveJSON
 * @param {unknown} value
 * @param {object} [options]
 * @returns {Uint8Array}
 */
function saveJSON(value, options = {}) {
  const { space = 2, replacer } = options;
  return encodeJSONBytes(value, { space, replacer });
}

/**
 * Serialize CSV as UTF-8 bytes.
 * @publicApi
 * @module util.io
 * @function saveCSV
 * @param {Array<object | unknown[]>} data
 * @param {object} [options]
 * @returns {Uint8Array}
 */
function saveCSV(data, options = {}) {
  return encodeText(stringifyCSV(data, options));
}

/**
 * Encode text as UTF-8 bytes.
 * @publicApi
 * @module util.io
 * @function writeText
 * @param {string} value
 * @param {object} [options]
 * @returns {Uint8Array}
 */
function writeText(value, options = {}) {
  return encodeText(value, options);
}

/**
 * Copy an ArrayBuffer or view into a standalone Uint8Array.
 * @publicApi
 * @module util.io
 * @function writeBytes
 * @param {ArrayBuffer | ArrayBufferView} value
 * @returns {Uint8Array}
 */
function writeBytes(value) {
  return new Uint8Array(toUint8Array(value));
}

/**
 * Detect self-identifying compression formats.
 * @publicApi
 * @module util.io
 * @function detectCompression
 * @param {ArrayBuffer | ArrayBufferView} input
 * @returns {'GZIP'|'ZSTD'|null}
 */
function detectCompression(input) {
  const bytes = toUint8Array(input);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b && bytes[2] === 8) return 'GZIP';
  if (bytes[0] === 0x28 && bytes[1] === 0xb5 && bytes[2] === 0x2f && bytes[3] === 0xfd) return 'ZSTD';
  return null;
}

function compressionCodec(codec) {
  const name = String(codec || 'gzip').toUpperCase().replace(/[-_]/g, '');
  const aliases = { GZ: 'GZIP', ZLIB: 'ZLIB', DEFLATE: 'DEFLATE', DEFLATERAW: 'DEFLATERAW', RAWDEFLATE: 'DEFLATERAW', LZ4RAW: 'LZ4RAW', BR: 'BROTLI', ZST: 'ZSTD', ZSTANDARD: 'ZSTD' };
  return aliases[name] || name;
}

function compressionZlib() {
  try {
    return typeof process !== 'undefined' && typeof process.getBuiltinModule === 'function'
      ? process.getBuiltinModule('node:zlib') : null;
  } catch (_) { return null; }
}


function snappyOutputLength(input) {
  let length = 0, shift = 0;
  for (let i = 0; i < input.length && i < 5; i++) {
    const byte = input[i]; length |= (byte & 0x7f) << shift;
    if (byte < 128) return length >>> 0;
    shift += 7;
  }
  throw new Error('Invalid Snappy length header');
}
function decompressSnappy(input, expectedLength) {
  const outputLength = expectedLength == null ? snappyOutputLength(input) : expectedLength;
  if (!Number.isSafeInteger(outputLength) || outputLength < 0) throw new RangeError('Invalid Snappy output length');
  const output = new Uint8Array(outputLength);
  let pos = 0;
  while (pos < input.length && input[pos++] >= 128) {}
  if (pos > input.length) throw new Error('Invalid Snappy length header');
  let out = 0;
  while (pos < input.length) {
    const tag = input[pos++], type = tag & 3;
    if (type === 0) {
      let length = (tag >>> 2) + 1;
      if (length > 60) {
        const size = length - 60;
        if (size > 4 || pos + size > input.length) throw new Error('Invalid Snappy literal length');
        length = 0;
        for (let i = 0; i < size; i++) length |= input[pos++] << (8 * i);
        length++;
      }
      if (pos + length > input.length || out + length > output.length) throw new Error('Snappy literal exceeds buffer');
      output.set(input.subarray(pos, pos + length), out); pos += length; out += length;
      continue;
    }
    let length, offset;
    if (type === 1) {
      if (pos >= input.length) throw new Error('Truncated Snappy copy');
      length = ((tag >>> 2) & 7) + 4; offset = input[pos++] | ((tag & 0xe0) << 3);
    } else if (type === 2) {
      if (pos + 2 > input.length) throw new Error('Truncated Snappy copy');
      length = (tag >>> 2) + 1; offset = input[pos] | (input[pos + 1] << 8); pos += 2;
    } else {
      if (pos + 4 > input.length) throw new Error('Truncated Snappy copy');
      length = (tag >>> 2) + 1; offset = (input[pos] | (input[pos + 1] << 8) | (input[pos + 2] << 16) | (input[pos + 3] << 24)) >>> 0; pos += 4;
    }
    if (!offset || offset > out || out + length > output.length) throw new Error('Invalid Snappy back-reference');
    for (let i = 0; i < length; i++) { output[out] = output[out - offset]; out++; }
  }
  if (out !== output.length) throw new Error('Snappy output length mismatch');
  return output;
}
function lz4Block(input, output, start) {
  let i = 0, out = start;
  while (i < input.length) {
    const token = input[i++];
    let literals = token >>> 4;
    if (literals === 15) { let n; do { if (i >= input.length) throw new Error('Truncated LZ4 literal length'); n = input[i++]; literals += n; } while (n === 255); }
    if (i + literals > input.length || out + literals > output.length) throw new Error('LZ4 literal exceeds buffer');
    output.set(input.subarray(i, i + literals), out); i += literals; out += literals;
    if (i === input.length) break;
    if (i + 2 > input.length) throw new Error('Truncated LZ4 offset');
    const offset = input[i] | (input[i + 1] << 8); i += 2;
    if (!offset || offset > out) throw new Error('Invalid LZ4 offset');
    let match = token & 15;
    if (match === 15) { let n; do { if (i >= input.length) throw new Error('Truncated LZ4 match length'); n = input[i++]; match += n; } while (n === 255); }
    match += 4;
    if (out + match > output.length) throw new Error('LZ4 match exceeds output buffer');
    for (let j = 0; j < match; j++) { output[out] = output[out - offset]; out++; }
  }
  return out - start;
}
function decompressLz4Raw(input, outputLength) {
  if (!Number.isSafeInteger(outputLength) || outputLength < 0) throw new TypeError('LZ4 requires outputLength');
  const output = new Uint8Array(outputLength), written = lz4Block(input, output, 0);
  if (written !== outputLength) throw new Error('LZ4 output length mismatch');
  return output;
}
function decompressLz4(input, outputLength) {
  if (!Number.isSafeInteger(outputLength) || outputLength < 0) throw new TypeError('LZ4 requires outputLength');
  try {
    const output = new Uint8Array(outputLength);
    let i = 0, out = 0;
    while (i + 8 <= input.length) {
      const expectedOut = (input[i] * 0x1000000) + (input[i + 1] << 16) + (input[i + 2] << 8) + input[i + 3];
      const expectedIn = (input[i + 4] * 0x1000000) + (input[i + 5] << 16) + (input[i + 6] << 8) + input[i + 7]; i += 8;
      if (expectedIn < 0 || i + expectedIn > input.length || out + expectedOut > output.length) throw new Error('Not Hadoop LZ4');
      const count = lz4Block(input.subarray(i, i + expectedIn), output, out);
      if (count !== expectedOut) throw new Error('Not Hadoop LZ4');
      i += expectedIn; out += expectedOut;
    }
    if (i === input.length && out === outputLength) return output;
  } catch (_) {}
  return decompressLz4Raw(input, outputLength);
}

async function transformBytes(input, format, direction, options = {}) {
  const bytes = toUint8Array(input);
  let codec = compressionCodec(format);
  if (codec === 'AUTO') codec = detectCompression(bytes) || 'UNCOMPRESSED';
  if (codec === 'UNCOMPRESSED') return new Uint8Array(bytes);
  // An injected realm is authoritative: do not silently fall back to the host Node codecs.
  const runtimeGlobal = options.global || globalThis;
  const zlib = options.global ? null : compressionZlib();
  const method = direction === 'compress' ? 'compress' : 'decompress';
  const nodeMethods = {
    GZIP: ['gzipSync', 'gunzipSync'],
    ZLIB: ['deflateSync', 'inflateSync'],
    DEFLATE: ['deflateRawSync', 'inflateRawSync'],
    DEFLATERAW: ['deflateRawSync', 'inflateRawSync'],
    BROTLI: ['brotliCompressSync', 'brotliDecompressSync'],
    ZSTD: ['zstdCompressSync', 'zstdDecompressSync']
  };
  if (codec === 'SNAPPY' || codec === 'LZ4' || codec === 'LZ4RAW') {
    const expectedLength = codec === 'SNAPPY'
      ? (options.outputLength == null ? snappyOutputLength(bytes) : options.outputLength)
      : options.outputLength;
    if (options.maxBytes != null && expectedLength != null && expectedLength > options.maxBytes) {
      throw new RangeError('Output exceeds maxBytes (' + options.maxBytes + ')');
    }
    const output = codec === 'SNAPPY' ? decompressSnappy(bytes, expectedLength) : codec === 'LZ4' ? decompressLz4(bytes, expectedLength) : decompressLz4Raw(bytes, expectedLength);
    if (options.maxBytes != null && output.byteLength > options.maxBytes) throw new RangeError('Output exceeds maxBytes (' + options.maxBytes + ')');
    return output;
  }
  const pair = nodeMethods[codec];
  if (!pair) throw new RangeError('Unsupported compression codec: ' + format);
  if (codec === 'DEFLATERAW' && !zlib && !options.global && typeof process !== 'undefined' && process.versions && process.versions.node) {
    const zlibSpecifier = 'node:zlib';
    const nodeZlib = await import(zlibSpecifier);
    const method = pair[direction === 'compress' ? 0 : 1];
    if (typeof nodeZlib[method] === 'function') {
      const zlibOptions = { ...(options.zlib || {}) };
      if (direction === 'decompress' && options.maxBytes != null) zlibOptions.maxOutputLength = options.maxBytes;
      const result = nodeZlib[method](bytes, zlibOptions);
      const output = new Uint8Array(result.buffer, result.byteOffset, result.byteLength);
      if (options.maxBytes != null && output.byteLength > options.maxBytes) throw new RangeError('Output exceeds maxBytes (' + options.maxBytes + ')');
      return new Uint8Array(output);
    }
  }
  if (zlib && typeof zlib[pair[direction === 'compress' ? 0 : 1]] === 'function') {
    const zlibOptions = { ...(options.zlib || {}) };
    if (direction === 'decompress' && options.maxBytes != null) zlibOptions.maxOutputLength = options.maxBytes;
    const result = zlib[pair[direction === 'compress' ? 0 : 1]](bytes, zlibOptions);
    const output = new Uint8Array(result.buffer, result.byteOffset, result.byteLength);
    if (options.maxBytes != null && output.byteLength > options.maxBytes) throw new RangeError('Output exceeds maxBytes (' + options.maxBytes + ')');
    return new Uint8Array(output);
  }
  const streamFormat = codec === 'GZIP' ? 'gzip' : codec === 'DEFLATE' || codec === 'ZLIB' ? 'deflate' : codec === 'DEFLATERAW' ? 'deflate-raw' : null;
  const Constructor = direction === 'compress' ? runtimeGlobal.CompressionStream : runtimeGlobal.DecompressionStream;
  if (!streamFormat || typeof Constructor !== 'function') throw new Error(codec + ' ' + method + ' is not supported in this runtime');
  const BlobConstructor = runtimeGlobal.Blob || (options.global ? null : globalThis.Blob);
  if (typeof BlobConstructor !== 'function') throw new Error(codec + ' ' + method + ' is not supported in this runtime');
  const stream = new BlobConstructor([bytes]).stream().pipeThrough(new Constructor(streamFormat));
  return collectBytes(stream, options);
}

/**
 * Compress bytes using a native CompressionStream format.
 * @publicApi
 * @module util.io
 * @function compressBytes
 * @param {ArrayBuffer | ArrayBufferView} input
 * @param {string} format
 * @param {object} [options]
 * @returns {Promise<Uint8Array>}
 */
function compressBytes(input, format = 'gzip', options = {}) {
  return transformBytes(input, format, 'compress', options);
}

/**
 * Decompress bytes using a native DecompressionStream format.
 * @publicApi
 * @module util.io
 * @function decompressBytes
 * @param {ArrayBuffer | ArrayBufferView} input
 * @param {string} format
 * @param {object} [options]
 * @returns {Promise<Uint8Array>}
 */
function decompressBytes(input, format = 'gzip', options = {}) {
  return transformBytes(input, format, 'decompress', options);
}

/**
 * Create asynchronous text, byte, JSON and CSV helpers around an injected filesystem adapter.
 * @publicApi
 * @module util.io
 * @function createFileAdapter
 * @param {object} fs
 * @returns {object}
 */
function createFileAdapter(fs) {
  if (!fs || typeof fs.readFile !== 'function' || typeof fs.writeFile !== 'function') throw new TypeError('File adapter requires readFile and writeFile methods');
  return Object.freeze({
    async readBytes(path, options) { return writeBytes(await fs.readFile(path, options)); },
    async readText(path, options = {}) { return decodeText(await fs.readFile(path), options); },
    async readJSON(path, options = {}) { return decodeJSON(await fs.readFile(path), options); },
    async readCSV(path, options = {}) { return parseCSV(decodeText(await fs.readFile(path), options), options); },
    async writeBytes(path, data, options) { return fs.writeFile(path, writeBytes(data), options); },
    async writeText(path, data, options = {}) { return fs.writeFile(path, encodeText(data, options), options); },
    async writeJSON(path, data, options = {}) { return fs.writeFile(path, saveJSON(data, options), options); },
    async writeCSV(path, data, options = {}) { return fs.writeFile(path, saveCSV(data, options), options); }
  });
}

module.exports = {
  encodeText, decodeText, encodeJSON, decodeJSON, encodeJSONBytes, decodeJSONBytes,
  detectDelimiter, parseCSV, stringifyCSV, streamBytes, collectBytes, readBytes,
  readText, loadJSON, loadCSV, saveJSON, saveCSV, writeText, writeBytes,
  compressBytes, decompressBytes, detectCompression, createFileAdapter
};
})(module, module.exports);

export default module.exports;
export const { encodeText, decodeText, encodeJSON, decodeJSON, encodeJSONBytes, decodeJSONBytes, detectDelimiter, parseCSV, stringifyCSV, streamBytes, collectBytes, readBytes, readText, loadJSON, loadCSV, saveJSON, saveCSV, writeText, writeBytes, compressBytes, decompressBytes, detectCompression, createFileAdapter } = module.exports;
