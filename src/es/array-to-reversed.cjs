'use strict';
/** Array.prototype.toReversed installer; implementation is shared in util/array. @publicApi */
var array=require('../util/array.cjs'),method=array.arrayToReversedMethod;
function toReversed(receiver){return array.arrayToReversedMethod.call(receiver);}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.toReversed==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'toReversed',{value:method,configurable:true,writable:true});return g.Array.prototype.toReversed;}
module.exports={toReversed:toReversed,detect:detect,install:install};
