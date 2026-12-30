// GENERATED from src/util/random.cjs by scripts/generate-esm.cjs. Do not edit.
import * as __node_crypto from 'node:crypto';
import ____crypto from './crypto.mjs';
const module = { exports: {} };
(function (module, exports) {
const { secureRandomBytes } = ____crypto;
/**
 * Standalone random utilities.
 * @publicApi
 * @module util.random
 */
const DEFAULT_ALPHABET='_-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function secureBytes(n){if(typeof globalThis!=='undefined'&&globalThis.crypto&&typeof globalThis.crypto.getRandomValues==='function')return secureRandomBytes(n,globalThis.crypto);if(true)return __node_crypto.randomBytes(n);throw new Error('Secure random source unavailable');}catch(error){if(true)return __node_crypto.randomBytes(n);throw error;}}
function customRandom(randomBytes,alphabet=DEFAULT_ALPHABET,size=21){if(typeof randomBytes!=='function')throw new TypeError('randomBytes must be a function');const chars=Array.from(alphabet);if(chars.length<2||chars.length>256||new Set(chars).size!==chars.length)throw new RangeError('alphabet must have 2–256 unique characters');if(!Number.isSafeInteger(size)||size<1)throw new RangeError('size must be positive');const mask=2**Math.ceil(Math.log2(chars.length))-1,step=Math.ceil(1.6*mask*size/chars.length);return()=>{let id='';while(id.length<size){const bytes=randomBytes(Math.max(step,size-id.length));if(!bytes||typeof bytes.length!=='number')throw new TypeError('randomBytes must return bytes');for(let i=0;i<bytes.length&&id.length<size;i++){const k=bytes[i]&mask;if(k<chars.length)id+=chars[k];}}return id;};}
function customAlphabet(alphabet,size=21){return customRandom(secureBytes,alphabet,size);} function nanoid(size=21){return customAlphabet(DEFAULT_ALPHABET,size)();}
module.exports={DEFAULT_ALPHABET,secureBytes,customRandom,customAlphabet,nanoid};
})(module, module.exports);

export default module.exports;
export const { DEFAULT_ALPHABET, secureBytes, customRandom, customAlphabet, nanoid } = module.exports;
