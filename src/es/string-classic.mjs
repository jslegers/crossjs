// GENERATED from src/es/string-classic.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ES2015 String static and prototype methods.
 * @module es.string.classic
 * @publicApi
 * Provides Unicode-aware code-point helpers and common String prototype fallbacks.
 */
function fromCodePoint(){var out='';for(var i=0;i<arguments.length;i++){var cp=Number(arguments[i]);if(!isFinite(cp)||Math.floor(cp)!==cp||cp<0||cp>1114111)throw new RangeError('Invalid code point');if(cp<=65535)out+=String.fromCharCode(cp);else{cp-=65536;out+=String.fromCharCode((cp>>10)+55296,(cp%1024)+56320);}}return out;}
function codePointAt(pos){if(this==null)throw new TypeError('String.prototype.codePointAt called on null or undefined');var s=String(this),n=Number(pos),i=n!==n||n===0?0:!isFinite(n)?n:(n<0?Math.ceil(n):Math.floor(n));if(i<0||i>=s.length)return undefined;var first=s.charCodeAt(i);if(first>=55296&&first<=56319&&i+1<s.length){var second=s.charCodeAt(i+1);if(second>=56320&&second<=57343)return (first-55296)*1024+second-56320+65536;}return first;}
function trim(){if(this==null)throw new TypeError('String.prototype.trim called on null or undefined');return String(this).replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g,'');}
function trimStart(){if(this==null)throw new TypeError('String.prototype.trimStart called on null or undefined');return String(this).replace(/^[\s\uFEFF\xA0]+/g,'');}
function trimEnd(){if(this==null)throw new TypeError('String.prototype.trimEnd called on null or undefined');return String(this).replace(/[\s\uFEFF\xA0]+$/g,'');}
function startsWith(search,pos){if(this==null)throw new TypeError('String method called on null or undefined');var s=String(this),q=String(search);if(search instanceof RegExp)throw new TypeError('search must not be a RegExp');var i=Math.min(Math.max(Number(pos)||0,0),s.length);return s.slice(i,i+q.length)===q;}
function endsWith(search,end){if(this==null)throw new TypeError('String method called on null or undefined');var s=String(this),q=String(search);if(search instanceof RegExp)throw new TypeError('search must not be a RegExp');var i=end===undefined?s.length:Math.min(Math.max(Number(end)||0,0),s.length);return s.slice(i-q.length,i)===q;}
function includes(search,pos){if(this==null)throw new TypeError('String method called on null or undefined');if(search instanceof RegExp)throw new TypeError('search must not be a RegExp');return String(this).indexOf(String(search),Math.max(Number(pos)||0,0))!==-1;}
function repeat(count){if(this==null)throw new TypeError('String.prototype.repeat called on null or undefined');var n=Number(count);n=n!==n||n===0?0:(n<0?Math.ceil(n):Math.floor(n));if(n<0||n===Infinity)throw new RangeError('Invalid count');var s=String(this),out='';while(n){if(n%2)out+=s;n=Math.floor(n/2);if(n)s+=s;}return out;}
var methods={codePointAt:codePointAt,trim:trim,trimStart:trimStart,trimEnd:trimEnd,startsWith:startsWith,endsWith:endsWith,includes:includes,repeat:repeat};
function detect(g){if(!g.String||typeof g.String.fromCodePoint!=='function')return false;var list=['codePointAt','trim','trimStart','trimEnd','startsWith','endsWith','includes','repeat'];for(var i=0;i<list.length;i++)if(typeof g.String.prototype[list[i]]!=='function')return false;return true;}
function install(g){if(!g.String)return;if(typeof g.String.fromCodePoint!=='function')Object.defineProperty(g.String,'fromCodePoint',{value:fromCodePoint,configurable:true,writable:true});var list=['codePointAt','trim','trimStart','trimEnd','startsWith','endsWith','includes','repeat'];for(var i=0;i<list.length;i++){var k=list[i];if(typeof g.String.prototype[k]!=='function')Object.defineProperty(g.String.prototype,k,{value:methods[k],configurable:true,writable:true});}}
module.exports={detect:detect,install:install,fromCodePoint:fromCodePoint,methods:methods};
})(module, module.exports);

export default module.exports;
export const { detect, install, fromCodePoint, methods } = module.exports;
