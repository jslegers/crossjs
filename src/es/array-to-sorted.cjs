'use strict';
/** Array.prototype.toSorted installer; implementation is shared in util/array. @publicApi */
var array=require('../util/array.cjs'),method=array.arrayToSortedMethod;
function toSorted(receiver,compareFn){return array.arrayToSortedMethod.call(receiver,compareFn);}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.toSorted==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'toSorted',{value:method,configurable:true,writable:true});return g.Array.prototype.toSorted;}
module.exports={toSorted:toSorted,detect:detect,install:install};
