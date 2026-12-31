// GENERATED from src/es/object-classic.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ES2015 Object utility methods.
 * @module es.object.classic
 * @publicApi
 * Provides Object.assign, Object.is, Object.values and Object.entries fallbacks.
 */
function is(x,y){return x===y?(x!==0||1/x===1/y):(x!==x&&y!==y);}
function assign(target){if(target==null)throw new TypeError('Object.assign target must not be null or undefined');var out=Object(target);for(var s=1;s<arguments.length;s++){var source=arguments[s];if(source==null)continue;var from=Object(source),sourceKeys=keys(from);if(typeof Object.getOwnPropertySymbols==='function'){var symbols=Object.getOwnPropertySymbols(from);for(var j=0;j<symbols.length;j++){var symbol=symbols[j];if(Object.prototype.propertyIsEnumerable.call(from,symbol))sourceKeys.push(symbol);}}for(var i=0;i<sourceKeys.length;i++)out[sourceKeys[i]]=from[sourceKeys[i]];}return out;}
function keys(value){if(value==null)throw new TypeError('Object.keys called on null or undefined');var o=Object(value),out=[];for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))out.push(k);return out;}
function values(value){if(value==null)throw new TypeError('Object.values called on null or undefined');var o=Object(value),list=keys(o),out=[];for(var i=0;i<list.length;i++)out.push(o[list[i]]);return out;}
function entries(value){if(value==null)throw new TypeError('Object.entries called on null or undefined');var o=Object(value),list=keys(o),out=[];for(var i=0;i<list.length;i++)out.push([list[i],o[list[i]]]);return out;}
var methods={assign:assign,is:is,keys:keys,values:values,entries:entries};
function detect(g){return !!(g.Object&&g.Object.assign&&g.Object.is&&g.Object.keys&&g.Object.values&&g.Object.entries);}
function install(g){var O=g.Object;if(!O)return;var list=['assign','is','keys','values','entries'];for(var i=0;i<list.length;i++){var k=list[i];if(typeof O[k]!=='function')Object.defineProperty(O,k,{value:methods[k],configurable:true,writable:true});}}
module.exports={detect:detect,install:install,assign:assign,is:is,keys:keys,values:values,entries:entries};
})(module, module.exports);

export default module.exports;
export const { detect, install, assign, is, keys, values, entries } = module.exports;
