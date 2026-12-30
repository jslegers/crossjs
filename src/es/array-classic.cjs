/** ES2015 Array static and search installers; algorithms live in util/array. @module es.array.classic @publicApi */
'use strict';
var array=require('../util/array.cjs'),methods=array.arrayClassicMethods,staticMethods=array.arrayClassicStaticMethods;
function detect(g){if(!g.Array||!g.Array.prototype)return false;var p=Object.keys(methods),s=Object.keys(staticMethods);for(var i=0;i<p.length;i++)if(typeof g.Array.prototype[p[i]]!=='function')return false;for(var j=0;j<s.length;j++)if(typeof g.Array[s[j]]!=='function')return false;return true;}
function install(g){var A=g.Array;if(!A)return;Object.keys(methods).forEach(function(k){if(typeof A.prototype[k]!=='function')Object.defineProperty(A.prototype,k,{value:methods[k],configurable:true,writable:true});});Object.keys(staticMethods).forEach(function(k){if(typeof A[k]!=='function')Object.defineProperty(A,k,{value:staticMethods[k],configurable:true,writable:true});});}
module.exports={detect:detect,install:install,methods:methods,staticMethods:staticMethods,find:methods.find,findIndex:methods.findIndex,from:staticMethods.from,of:staticMethods.of};
