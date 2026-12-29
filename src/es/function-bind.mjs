// GENERATED from src/es/function-bind.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * ES5 Function.prototype.bind fallback.
 * @module es.function.bind
 * @publicApi
 * Preserves bound arguments and constructor invocation semantics where possible.
 */
function bind(thisArg){var target=this;if(typeof target!=='function')throw new TypeError('Function.prototype.bind called on incompatible receiver');var leading=Array.prototype.slice.call(arguments,1);function bound(){var args=leading.concat(Array.prototype.slice.call(arguments));if(this instanceof bound){var result=target.apply(this,args);return result!==null&&(typeof result==='object'||typeof result==='function')?result:this;}return target.apply(thisArg,args);}if(target.prototype){function Empty(){}Empty.prototype=target.prototype;bound.prototype=new Empty();Empty.prototype=null;}return bound;}
function detect(g){return !!(g.Function&&g.Function.prototype&&typeof g.Function.prototype.bind==='function');}
function install(g){if(g.Function&&typeof g.Function.prototype.bind!=='function')Object.defineProperty(g.Function.prototype,'bind',{value:bind,configurable:true,writable:true});}
module.exports={detect:detect,install:install,bind:bind};
})(module, module.exports);

export default module.exports;
export const { detect, install, bind } = module.exports;
