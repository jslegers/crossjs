// GENERATED from src/es/number-math.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ES2015 Number predicates and Math methods.
 * @module es.number-math
 * @publicApi
 * Adds non-coercing Number predicates and selected ES2015 Math functions.
 */
var numberMethods={isNaN:function(v){return typeof v==='number'&&v!==v;},isFinite:function(v){return typeof v==='number'&&v!==Infinity&&v!==-Infinity&&v===v;},isInteger:function(v){return typeof v==='number'&&isFinite(v)&&Math.floor(v)===v;},isSafeInteger:function(v){return typeof v==='number'&&isFinite(v)&&Math.floor(v)===v&&Math.abs(v)<=9007199254740991;}};
var mathMethods={sign:function(x){x=Number(x);return x===0||x!==x?x:x>0?1:-1;},trunc:function(x){x=Number(x);return x!==x||x===0||x===Infinity||x===-Infinity?x:(x<0?Math.ceil(x):Math.floor(x));},imul:function(a,b){var ah=(a>>>16)&65535,al=a&65535,bh=(b>>>16)&65535,bl=b&65535;return (al*bl+(((ah*bl+al*bh)<<16)>>>0))|0;},log2:function(x){return Math.log(x)/Math.LN2;},log10:function(x){return Math.log(x)/Math.LN10;},cbrt:function(x){x=Number(x);if(x===0||!isFinite(x))return x;var y=Math.pow(Math.abs(x),1/3);return x<0?-y:y;},clz32:function(x){x=Number(x)>>>0;return x?32-x.toString(2).length:32;},fround:function(x){return new Float32Array([x])[0];},hypot:function(){var max=0,sum=0;for(var i=0;i<arguments.length;i++){var n=Math.abs(Number(arguments[i]));if(n===Infinity)return Infinity;if(n>max){sum=sum*(max/n)*(max/n)+1;max=n;}else if(n!==0)sum+=(n/max)*(n/max);}return max===0?0:max*Math.sqrt(sum);}};
function detect(g){return !!(g.Number&&g.Number.isNaN&&g.Number.isFinite&&g.Number.isInteger&&g.Number.isSafeInteger&&g.Math&&['sign','trunc','imul','log2','log10','cbrt','clz32','fround','hypot'].every(function(k){return typeof g.Math[k]==='function';}));}
function install(g){if(g.Number)['isNaN','isFinite','isInteger','isSafeInteger'].forEach(function(k){if(typeof g.Number[k]!=='function')Object.defineProperty(g.Number,k,{value:numberMethods[k],configurable:true,writable:true});});if(g.Math)['sign','trunc','imul','log2','log10','cbrt','clz32','fround','hypot'].forEach(function(k){if(typeof g.Math[k]!=='function')Object.defineProperty(g.Math,k,{value:mathMethods[k],configurable:true,writable:true});});}
module.exports={detect:detect,install:install,number:numberMethods,math:mathMethods};
})(module, module.exports);

export default module.exports;
export const { detect, install, number, math } = module.exports;
