/**
 * Explicitly unavailable Node zlib compression APIs for browser and worker runtimes.
 * @module node.zlib-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function zlibUnavailable() { throw unavailable(name); }; }
const functions = [
  'createDeflate', 'createDeflateRaw', 'createGzip', 'createGunzip', 'createInflate',
  'createInflateRaw', 'createUnzip', 'deflate', 'deflateSync', 'deflateRaw',
  'deflateRawSync', 'gzip', 'gzipSync', 'gunzip', 'gunzipSync', 'inflate',
  'inflateSync', 'inflateRaw', 'inflateRawSync', 'unzip', 'unzipSync',
  'createBrotliCompress', 'createBrotliDecompress', 'brotliCompress',
  'brotliCompressSync', 'brotliDecompress', 'brotliDecompressSync',
  'createZstdCompress', 'createZstdDecompress', 'zstdCompress', 'zstdDecompress',
  'zstdCompressSync', 'zstdDecompressSync'
];
const classes = ['Zlib', 'Deflate', 'Inflate', 'Gzip', 'Gunzip', 'DeflateRaw',
  'InflateRaw', 'Unzip', 'BrotliCompress', 'BrotliDecompress', 'ZstdCompress', 'ZstdDecompress'];
const api = { constants: Object.freeze({}), codes: Object.freeze({}) };
for (const name of functions) api[name] = unsupported(name);
for (const name of classes) api[name] = class { constructor() { throw unavailable(name); } };
export const constants = api.constants;
export const codes = api.codes;
export const createDeflate = api.createDeflate;
export const createDeflateRaw = api.createDeflateRaw;
export const createGzip = api.createGzip;
export const createGunzip = api.createGunzip;
export const createInflate = api.createInflate;
export const createInflateRaw = api.createInflateRaw;
export const createUnzip = api.createUnzip;
export const deflate = api.deflate;
export const deflateSync = api.deflateSync;
export const deflateRaw = api.deflateRaw;
export const deflateRawSync = api.deflateRawSync;
export const gzip = api.gzip;
export const gzipSync = api.gzipSync;
export const gunzip = api.gunzip;
export const gunzipSync = api.gunzipSync;
export const inflate = api.inflate;
export const inflateSync = api.inflateSync;
export const inflateRaw = api.inflateRaw;
export const inflateRawSync = api.inflateRawSync;
export const unzip = api.unzip;
export const unzipSync = api.unzipSync;
export const createBrotliCompress = api.createBrotliCompress;
export const createBrotliDecompress = api.createBrotliDecompress;
export const brotliCompress = api.brotliCompress;
export const brotliCompressSync = api.brotliCompressSync;
export const brotliDecompress = api.brotliDecompress;
export const brotliDecompressSync = api.brotliDecompressSync;
export const createZstdCompress = api.createZstdCompress;
export const createZstdDecompress = api.createZstdDecompress;
export const zstdCompress = api.zstdCompress;
export const zstdDecompress = api.zstdDecompress;
export const zstdCompressSync = api.zstdCompressSync;
export const zstdDecompressSync = api.zstdDecompressSync;
export const Zlib = api.Zlib;
export const Deflate = api.Deflate;
export const Inflate = api.Inflate;
export const Gzip = api.Gzip;
export const Gunzip = api.Gunzip;
export const DeflateRaw = api.DeflateRaw;
export const InflateRaw = api.InflateRaw;
export const Unzip = api.Unzip;
export const BrotliCompress = api.BrotliCompress;
export const BrotliDecompress = api.BrotliDecompress;
export const ZstdCompress = api.ZstdCompress;
export const ZstdDecompress = api.ZstdDecompress;
export default api;
