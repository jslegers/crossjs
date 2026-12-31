/**
 * Shared compression facade. Codec selection and byte limits live in util.io.
 * @module runtime.compression
 * @publicApi
 */
'use strict';
const io = require('../io/index.cjs');
module.exports = {
  compress: (input, format = 'gzip', options = {}) => io.compressBytes(input, format, options),
  decompress: (input, format = 'gzip', options = {}) => io.decompressBytes(input, format, options)
};
