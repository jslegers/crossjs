// GENERATED from src/es/array-with.cjs by scripts/generate-esm.cjs. Do not edit.
import ____array from '../util/array.mjs';
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/** Array.prototype.with installer; implementation is shared in util/array. @publicApi */
var array=____array,method=array.__polyfillMethods.with;
function withIndex(receiver,index,value){return array.arrayWithIndex(receiver,index,value);}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.with==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'with',{value:method,configurable:true,writable:true});return g.Array.prototype.with;}
module.exports={withIndex:withIndex,detect:detect,install:install};
})(module, module.exports);

export default module.exports;
export const { withIndex, detect, install } = module.exports;
