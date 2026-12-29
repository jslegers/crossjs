'use strict';

/**
 * Standalone archive and compression codecs.
 * @publicApi
 * @module io
 */
const zip = require('./zip.cjs');
const bzip2 = require('./bzip2.cjs');
module.exports = { ...zip, ...bzip2 };
