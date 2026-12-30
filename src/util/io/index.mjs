// GENERATED from src/util/io/index.cjs by scripts/generate-esm.cjs. Do not edit.
import ____portable from './portable.mjs';
import ____zip from './zip.mjs';
import ____bzip2 from './bzip2.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Portable serialization, CSV, byte I/O, archive and compression helpers.
 * @publicApi
 * @module util.io
 */
const portable = ____portable;
const zip = ____zip;
const bzip2 = ____bzip2;
module.exports = { ...portable, ...zip, ...bzip2 };
})(module, module.exports);

export default module.exports;
export const { encodeText, decodeText, encodeJSON, decodeJSON, encodeJSONBytes, decodeJSONBytes, detectDelimiter, parseCSV, stringifyCSV, streamBytes, collectBytes, readBytes, readText, loadJSON, loadCSV, saveJSON, saveCSV, writeText, writeBytes, compressBytes, decompressBytes, detectCompression, createFileAdapter, crc32, createZip, readZip, decompressBzip2, gltf } = module.exports;
