// Generated from src/util/io/index.cjs.
import portable from '../io.mjs';
import zip from './zip.mjs';
import bzip2 from './bzip2.mjs';
const module = { exports: { ...portable, ...zip, ...bzip2 } };
export default module.exports;
export const { encodeText, decodeText, encodeJSON, decodeJSON, encodeJSONBytes, decodeJSONBytes, detectDelimiter, parseCSV, stringifyCSV, streamBytes, collectBytes, readBytes, readText, loadJSON, loadCSV, saveJSON, saveCSV, writeText, writeBytes, compressBytes, decompressBytes, detectCompression, createFileAdapter, crc32, createZip, readZip, decompressBzip2 } = module.exports;
