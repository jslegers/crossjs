// GENERATED from src/es/array-classic.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ES2015 Array static and search methods.
 * @module es.array.classic
 * @publicApi
 * Provides spec-oriented fallbacks for Array.from, Array.of, find and findIndex.
 */
function toLength(value) { var n=Number(value); if(n!==n||n<=0)return 0; if(n===Infinity)return Number.MAX_SAFE_INTEGER||9007199254740991; return Math.min(Math.floor(n),Number.MAX_SAFE_INTEGER||9007199254740991); }
function toObject(value,name) { if(value==null)throw new TypeError(name+' called on null or undefined'); return Object(value); }
function forEach(callback,thisArg){var o=toObject(this,'Array.prototype.forEach'),len=toLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(var i=0;i<len;i++)if(i in o)callback.call(thisArg,o[i],i,o);}
function map(callback,thisArg){var o=toObject(this,'Array.prototype.map'),len=toLength(o.length),out=new Array(len);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(var i=0;i<len;i++)if(i in o)out[i]=callback.call(thisArg,o[i],i,o);return out;}
function some(callback,thisArg){var o=toObject(this,'Array.prototype.some'),len=toLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(var i=0;i<len;i++)if(i in o&&callback.call(thisArg,o[i],i,o))return true;return false;}
function every(callback,thisArg){var o=toObject(this,'Array.prototype.every'),len=toLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(var i=0;i<len;i++)if(i in o&&!callback.call(thisArg,o[i],i,o))return false;return true;}
function indexOf(search,from){var o=toObject(this,'Array.prototype.indexOf'),len=toLength(o.length);if(!len)return -1;var i=Number(from)||0;i=i===Infinity?len:i===-Infinity?0:(i<0?Math.ceil(i):Math.floor(i));if(i<0)i=Math.max(len+i,0);for(;i<len;i++)if(i in o&&o[i]===search)return i;return -1;}
function lastIndexOf(search,from){var o=toObject(this,'Array.prototype.lastIndexOf'),len=toLength(o.length);if(!len)return -1;var i=from===undefined?len-1:Number(from);i=i===Infinity?len-1:i===-Infinity?-1:(i<0?Math.ceil(i):Math.floor(i));if(i<0)i=len+i;for(i=Math.min(i,len-1);i>=0;i--)if(i in o&&o[i]===search)return i;return -1;}
function reduce(callback){var o=toObject(this,'Array.prototype.reduce'),len=toLength(o.length),i=0,acc;if(typeof callback!=='function')throw new TypeError('callback must be a function');if(arguments.length>1)acc=arguments[1];else{while(i<len&&!(i in o))i++;if(i>=len)throw new TypeError('Reduce of empty array with no initial value');acc=o[i++];}for(;i<len;i++)if(i in o)acc=callback(acc,o[i],i,o);return acc;}
function reduceRight(callback){var o=toObject(this,'Array.prototype.reduceRight'),len=toLength(o.length),i=len-1,acc;if(typeof callback!=='function')throw new TypeError('callback must be a function');if(arguments.length>1)acc=arguments[1];else{while(i>=0&&!(i in o))i--;if(i<0)throw new TypeError('Reduce of empty array with no initial value');acc=o[i--];}for(;i>=0;i--)if(i in o)acc=callback(acc,o[i],i,o);return acc;}
function find(callback,thisArg) { var o=toObject(this,'Array.prototype.find'),len=toLength(o.length); if(typeof callback!=='function')throw new TypeError('callback must be a function'); for(var i=0;i<len;i++){var value=o[i];if(callback.call(thisArg,value,i,o))return value;} }
function findIndex(callback,thisArg) { var o=toObject(this,'Array.prototype.findIndex'),len=toLength(o.length); if(typeof callback!=='function')throw new TypeError('callback must be a function'); for(var i=0;i<len;i++){if(callback.call(thisArg,o[i],i,o))return i;} return -1; }
function from(source,mapFn,thisArg) { if(source==null)throw new TypeError('Array.from requires an array-like or iterable object'); var C=typeof this==='function'?this:Array, out, index=0, iteratorMethod=typeof Symbol==='function'&&source[Symbol.iterator]; if(mapFn!==undefined&&typeof mapFn!=='function')throw new TypeError('mapper must be a function'); if(iteratorMethod!=null){var iterator=iteratorMethod.call(source);if(iterator==null||typeof iterator.next!=='function')throw new TypeError('iterator is not an object');out=new C();while(true){var step=iterator.next();if(step==null||typeof step!=='object')throw new TypeError('iterator result is not an object');if(step.done)break;out[index]=mapFn?mapFn.call(thisArg,step.value,index):step.value;index++;}out.length=index;return out;} var o=Object(source),len=toLength(o.length);out=new C(len);for(;index<len;index++)out[index]=mapFn?mapFn.call(thisArg,o[index],index):o[index];out.length=len;return out; }
function of() { var C=typeof this==='function'?this:Array, out=new C(arguments.length);for(var i=0;i<arguments.length;i++)out[i]=arguments[i];out.length=arguments.length;return out; }
var methods={forEach:forEach,map:map,some:some,every:every,indexOf:indexOf,lastIndexOf:lastIndexOf,reduce:reduce,reduceRight:reduceRight,find:find,findIndex:findIndex};
var staticMethods={from:from,of:of,isArray:function(value){return Object.prototype.toString.call(value)==='[object Array]';}};
function detect(g){if(!g.Array||!g.Array.prototype)return false;var proto=['forEach','map','some','every','indexOf','lastIndexOf','reduce','reduceRight','find','findIndex'],statics=['from','of','isArray'];for(var i=0;i<proto.length;i++)if(typeof g.Array.prototype[proto[i]]!=='function')return false;for(var j=0;j<statics.length;j++)if(typeof g.Array[statics[j]]!=='function')return false;return true;}
function install(g){var A=g.Array;if(!A)return;var proto=['forEach','map','some','every','indexOf','lastIndexOf','reduce','reduceRight','find','findIndex'],statics=['from','of','isArray'];for(var i=0;i<proto.length;i++){var k=proto[i];if(typeof A.prototype[k]!=='function')Object.defineProperty(A.prototype,k,{value:methods[k],configurable:true,writable:true});}for(var j=0;j<statics.length;j++){var name=statics[j];if(typeof A[name]!=='function')Object.defineProperty(A,name,{value:staticMethods[name],configurable:true,writable:true});}}
module.exports={detect:detect,install:install,methods:methods,staticMethods:staticMethods,find:find,findIndex:findIndex,from:from,of:of};
})(module, module.exports);

export default module.exports;
export const { detect, install, methods, staticMethods, find, findIndex, from, of } = module.exports;
