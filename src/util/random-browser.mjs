// Browser/edge implementation; secure byte generation stays provider-owned.
import { secureRandomBytes } from './crypto.mjs';
import sharedRandom from '../shared/random.mjs';

const module = { exports: {} };
(function (module, exports) {
const { DEFAULT_ALPHABET, customRandom } = sharedRandom;
function secureBytes(n) {
  return secureRandomBytes(n);
}
function customAlphabet(alphabet, size = 21) {
  return customRandom(secureBytes, alphabet, size);
}
function nanoid(size = 21) {
  return customAlphabet(DEFAULT_ALPHABET, size)();
}
module.exports = { DEFAULT_ALPHABET, secureBytes, customRandom, customAlphabet, nanoid };
})(module, module.exports);

export default module.exports;
export const { DEFAULT_ALPHABET, secureBytes, customRandom, customAlphabet, nanoid } = module.exports;
