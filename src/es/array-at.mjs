// GENERATED from src/es/array-at.cjs by scripts/generate-esm.cjs. Do not edit.
import ____array from '../util/array.mjs';
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * Array.prototype.at fallback. Installs a negative-index-aware at(index) fallback for array-like receivers.
 * @module es.array.at
 * @publicApi
 */
var array=____array,original,at=array.__polyfillMethods.at;
exports.detect=function(g){return !!(g.Array&&g.Array.prototype&&g.Array.prototype.at);};
exports.install=function(g){if(!g.Array||g.Array.prototype.at)return;original=g.Array.prototype.at;Object.defineProperty(g.Array.prototype,'at',{configurable:true,writable:true,value:at});};
exports.uninstall=function(g){if(g.Array&&g.Array.prototype.at===at){if(original)g.Array.prototype.at=original;else delete g.Array.prototype.at;}};
exports.at=at;
})(module, module.exports);

export default module.exports;
export const { detect, install, uninstall, at } = module.exports;
