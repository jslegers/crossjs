/**
 * Explicitly unavailable Node zlib compression APIs for browser and worker runtimes.
 * @module node.zlib-browser
 */
'use strict';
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
module.exports = api;
