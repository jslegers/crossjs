// GENERATED from src/shared/random.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Host-neutral random identifier primitives.
 * Secure entropy acquisition belongs to environment/provider adapters.
 * @publicApi
 * @module shared.random
 */
const DEFAULT_ALPHABET = '_-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function customRandom(randomBytes, alphabet = DEFAULT_ALPHABET, size = 21) {
  if (typeof randomBytes !== 'function') throw new TypeError('randomBytes must be a function');
  const chars = Array.from(alphabet);
  if (chars.length < 2 || chars.length > 256 || new Set(chars).size !== chars.length) {
    throw new RangeError('alphabet must have 2–256 unique characters');
  }
  if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('size must be positive');
  const mask = 2 ** Math.ceil(Math.log2(chars.length)) - 1;
  const step = Math.ceil(1.6 * mask * size / chars.length);
  return () => {
    let id = '';
    while (id.length < size) {
      const bytes = randomBytes(Math.max(step, size - id.length));
      if (!bytes || typeof bytes.length !== 'number') throw new TypeError('randomBytes must return bytes');
      for (let i = 0; i < bytes.length && id.length < size; i++) {
        const index = bytes[i] & mask;
        if (index < chars.length) id += chars[index];
      }
    }
    return id;
  };
}

module.exports = { DEFAULT_ALPHABET, customRandom };
})(module, module.exports);

export default module.exports;
export const { DEFAULT_ALPHABET, customRandom } = module.exports;
