// GENERATED from src/polyfills/node/process.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Process compatibility adapter.
 *
 * Exports a constrained process facade for browser/runtime compatibility; host process semantics are not emulated.
 * @module node.process
 * @publicApi
 */

var root=typeof globalThis!=='undefined'?globalThis:typeof self!=='undefined'?self:{};
module.exports=root.process||{env:{},argv:[],platform:'browser',version:'',versions:{},cwd:function(){return '/';},nextTick:function(fn){var a=Array.prototype.slice.call(arguments,1);Promise.resolve().then(function(){fn.apply(null,a);});}, hrtime:function(prev){var n=Date.now(),s=Math.floor(n/1000),ns=(n%1000)*1e6;if(prev){s-=prev[0];ns-=prev[1];if(ns<0){s--;ns+=1e9;}}return [s,ns];}, uptime:function(){return 0;}, browser:true};
})(module, module.exports);

export default module.exports;
