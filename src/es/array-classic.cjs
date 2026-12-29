/**
 * ES2015 Array static and search methods.
 * @module es.array.classic
 * @publicApi
 * Provides spec-oriented fallbacks for Array.from, Array.of, find and findIndex.
 */
'use strict';
function toLength(value) { var n=Number(value); if(n!==n||n<=0)return 0; if(n===Infinity)return Number.MAX_SAFE_INTEGER||9007199254740991; return Math.min(Math.floor(n),Number.MAX_SAFE_INTEGER||9007199254740991); }
function toObject(value,name) { if(value==null)throw new TypeError(name+' called on null or undefined'); return Object(value); }
function find(callback,thisArg) { var o=toObject(this,'Array.prototype.find'),len=toLength(o.length); if(typeof callback!=='function')throw new TypeError('callback must be a function'); for(var i=0;i<len;i++){var value=o[i];if(callback.call(thisArg,value,i,o))return value;} }
function findIndex(callback,thisArg) { var o=toObject(this,'Array.prototype.findIndex'),len=toLength(o.length); if(typeof callback!=='function')throw new TypeError('callback must be a function'); for(var i=0;i<len;i++){if(callback.call(thisArg,o[i],i,o))return i;} return -1; }
function from(source,mapFn,thisArg) { if(source==null)throw new TypeError('Array.from requires an array-like or iterable object'); var C=typeof this==='function'?this:Array, out, index=0, iteratorMethod=typeof Symbol==='function'&&source[Symbol.iterator]; if(mapFn!==undefined&&typeof mapFn!=='function')throw new TypeError('mapper must be a function'); if(iteratorMethod!=null){var iterator=iteratorMethod.call(source);if(iterator==null||typeof iterator.next!=='function')throw new TypeError('iterator is not an object');out=new C();while(true){var step=iterator.next();if(step==null||typeof step!=='object')throw new TypeError('iterator result is not an object');if(step.done)break;out[index]=mapFn?mapFn.call(thisArg,step.value,index):step.value;index++;}out.length=index;return out;} var o=Object(source),len=toLength(o.length);out=new C(len);for(;index<len;index++)out[index]=mapFn?mapFn.call(thisArg,o[index],index):o[index];out.length=len;return out; }
function of() { var C=typeof this==='function'?this:Array, out=new C(arguments.length);for(var i=0;i<arguments.length;i++)out[i]=arguments[i];out.length=arguments.length;return out; }
var methods={find:find,findIndex:findIndex,from:from,of:of};
function detect(g){return !!(g.Array&&g.Array.prototype&&g.Array.prototype.find&&g.Array.prototype.findIndex&&g.Array.from&&g.Array.of);}
function install(g){var A=g.Array;if(!A)return;Object.keys(methods).forEach(function(k){var target=k==='from'||k==='of'?A:A.prototype;if(typeof target[k]!=='function')Object.defineProperty(target,k,{value:methods[k],configurable:true,writable:true});});}
module.exports={detect:detect,install:install,find:find,findIndex:findIndex,from:from,of:of};
