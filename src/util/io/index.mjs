// GENERATED from src/io/index.cjs by scripts/generate-esm.cjs. Do not edit.
import ____zip from './zip.mjs';
import ____bzip2 from './bzip2.mjs';
const module = { exports: {} };
(function (module, exports) {

/**
 * Standalone archive and compression codecs.
 * @publicApi
 * @module io
 */
const zip = ____zip;
const bzip2 = ____bzip2;
module.exports = { ...zip, ...bzip2 };
})(module, module.exports);

export default module.exports;
export const { crc32, createZip, readZip, decompressBzip2 } = module.exports;
