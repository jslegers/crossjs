'use strict';
/** Array.prototype.with installer; implementation is shared in util/array. @publicApi */
var array=require('../util/array.cjs'),method=array.__polyfillMethods.with;
function withIndex(receiver,index,value){return array.arrayWithIndex(receiver,index,value);}
function detect(g){return !!(g.Array&&g.Array.prototype&&typeof g.Array.prototype.with==='function');}
function install(g){g=g||globalThis;if(!g.Array||!g.Array.prototype)return;if(!detect(g))Object.defineProperty(g.Array.prototype,'with',{value:method,configurable:true,writable:true});return g.Array.prototype.with;}
module.exports={withIndex:withIndex,detect:detect,install:install};
