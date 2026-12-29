// GENERATED from src/node/util.cjs by scripts/generate-esm.cjs. Do not edit.
import ____util_almostnode from './util-almostnode.mjs';
import ____util_parse_args from './util-parse-args.mjs';
import ____util_mime from './util-mime.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Node util compatibility subset.
 *
 * Exports selected formatting, inspection, type and callback utility helpers.
 * @module node.util
 * @publicApi
 */

exports.inherits=function(ctor,superCtor){if(typeof superCtor!=='function'||typeof ctor!=='function')throw new TypeError('Constructor arguments must be functions');ctor.super_=superCtor;ctor.prototype=Object.create(superCtor.prototype,{constructor:{value:ctor,writable:true,configurable:true}});};
exports.isArray=Array.isArray;exports.isBuffer=function(v){return !!(v&&v.constructor&&v.constructor.isBuffer&&v.constructor.isBuffer(v));};exports.isDeepStrictEqual=function(a,b){if(Object.is(a,b))return true;if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;var ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(function(k){return Object.prototype.hasOwnProperty.call(b,k)&&exports.isDeepStrictEqual(a[k],b[k]);});};
exports.format=function(f){var args=Array.prototype.slice.call(arguments,1),i=0;if(typeof f!=='string')return [f].concat(args).map(String).join(' ');return f.replace(/%[sdifjoO%]/g,function(t){if(t==='%%')return '%';if(i>=args.length)return t;var v=args[i++];if(t==='%s')return String(v);if(t==='%d'||t==='%i'||t==='%f')return String(Number(v));if(t==='%j')try{return JSON.stringify(v);}catch(_){return '[Circular]';}return String(v);})+(i<args.length?' '+args.slice(i).join(' '):'');};
exports.deprecate=function(fn,msg){var warned=false;return function(){if(!warned){warned=true;if(typeof console!=='undefined'&&console.warn)console.warn(msg);}return fn.apply(this,arguments);};};exports.debuglog=function(){return function(){};};exports.types={isDate:function(v){return v instanceof Date;},isRegExp:function(v){return v instanceof RegExp;},isPromise:function(v){return !!v&&typeof v.then==='function';}};
// Added from vendored sources; the definitions above take precedence.
var extras=____util_almostnode;Object.keys(extras).forEach(function(k){if(!(k in exports))exports[k]=extras[k];});
exports.parseArgs=____util_parse_args.parseArgs;
var mime=____util_mime;exports.MIMEType=mime.MIMEType;exports.MIMEParams=mime.MIMEParams;
})(module, module.exports);

export default module.exports;
