// GENERATED from src/es/array-to-reversed.cjs by scripts/generate-esm.cjs. Do not edit.
import ____array from '../util/array.mjs';
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/** Array.prototype.toReversed installer; implementation is shared in util/array. @publicApi */
var array=____array,method=array.arrayToReversedMethod;
function toReversed(receiver){return array.arrayToReversedMethod.call(receiver);}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.toReversed==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'toReversed',{value:method,configurable:true,writable:true});return g.Array.prototype.toReversed;}
module.exports={toReversed:toReversed,detect:detect,install:install};
})(module, module.exports);

export default module.exports;
export const { toReversed, detect, install } = module.exports;
