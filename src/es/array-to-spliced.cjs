'use strict';
/** Array.prototype.toSpliced installer; implementation is shared in util/array. @publicApi */
var array=require('../util/array.cjs'),method=array.__polyfillMethods.toSpliced;
function toSpliced(receiver){return array.arrayToSpliced.apply(null,[receiver].concat(Array.prototype.slice.call(arguments,1)));}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.toSpliced==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'toSpliced',{value:method,configurable:true,writable:true});return g.Array.prototype.toSpliced;}
module.exports={toSpliced:toSpliced,detect:detect,install:install};
