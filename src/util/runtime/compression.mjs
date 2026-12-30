// Runtime compression delegates to the canonical utility codec implementation.
import io from '../io/index.mjs';
export const compress = (input, format = 'gzip', options = {}) => io.compressBytes(input, format, options);
export const decompress = (input, format = 'gzip', options = {}) => io.decompressBytes(input, format, options);
export default { compress, decompress };
