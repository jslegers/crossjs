// GENERATED from src/es/array-to-sorted.cjs by scripts/generate-esm.cjs. Do not edit.
import ____array from '../util/array.mjs';
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/** Array.prototype.toSorted installer; implementation is shared in util/array. @publicApi */
var array=____array,method=array.arrayToSortedMethod;
function toSorted(receiver,compareFn){return array.arrayToSortedMethod.call(receiver,compareFn);}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.toSorted==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'toSorted',{value:method,configurable:true,writable:true});return g.Array.prototype.toSorted;}
module.exports={toSorted:toSorted,detect:detect,install:install};
})(module, module.exports);

export default module.exports;
export const { toSorted, detect, install } = module.exports;
