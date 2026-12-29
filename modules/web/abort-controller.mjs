// GENERATED from src/polyfills/web/abort-controller.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * AbortController and AbortSignal fallback.
 *
 * Exports AbortController and AbortSignal implementations including abort, any and timeout helpers.
 * @module web.abort-controller
 * @publicApi
 */

function AbortSignal() { this.aborted=false; this.reason=undefined; this.onabort=null; this._listeners=[]; this._dependents=[]; }
AbortSignal.prototype.addEventListener=function(type,callback,options){if(type!=='abort'||!callback)return;var once=!!(options&&options.once);if(!this._listeners.some(function(x){return x.callback===callback;}))this._listeners.push({callback:callback,once:once});};
AbortSignal.prototype.removeEventListener=function(type,callback){if(type==='abort')this._listeners=this._listeners.filter(function(x){return x.callback!==callback;});};
AbortSignal.prototype.dispatchEvent=function(event){if(!event||event.type!=='abort')throw new TypeError('Invalid event');var list=this._listeners.slice();for(var i=0;i<list.length;i++){var item=list[i];if(item.once)this.removeEventListener('abort',item.callback);try{if(typeof item.callback==='function')item.callback.call(this,event);else if(item.callback&&typeof item.callback.handleEvent==='function')item.callback.handleEvent.call(item.callback,event);}catch(e){setTimeout(function(){throw e;},0);}}if(typeof this.onabort==='function')this.onabort.call(this,event);return !event.defaultPrevented;};
AbortSignal.prototype.throwIfAborted=function(){if(this.aborted)throw this.reason;};
AbortSignal.prototype._abort=function(reason){if(this.aborted)return;this.aborted=true;this.reason=reason===undefined?makeAbortError():reason;var self=this,pending=this._dependents.filter(function(d){return !d.aborted;});
  this._dependents=[];
  pending.forEach(function(d){d.aborted=true;d.reason=self.reason;});
  [this].concat(pending).forEach(function(signal){signal.dispatchEvent({type:'abort',target:signal,currentTarget:signal,bubbles:false,cancelable:false,defaultPrevented:false});});
};
function makeAbortError(){var e;try{e=new DOMException('The operation was aborted','AbortError');}catch(_){e=new Error('The operation was aborted');e.name='AbortError';}return e;}
function AbortController(){this.signal=new AbortSignal();}
AbortController.prototype.abort=function(reason){this.signal._abort(reason);};
AbortSignal.abort=function(reason){var c=new AbortController();c.abort(reason);return c.signal;};
AbortSignal.timeout=function(milliseconds){var c=new AbortController(),ms=Number(milliseconds);if(!isFinite(ms)||ms<0||ms>0x7FFFFFFF)throw new RangeError('Invalid timeout');var timer=setTimeout(function(){var e;try{e=new DOMException('The operation timed out','TimeoutError');}catch(_){e=new Error('The operation timed out');e.name='TimeoutError';}c.abort(e);},ms);if(timer&&typeof timer.unref==='function')timer.unref();return c.signal;};
// Composite signals follow the original sources, not other composites, so events fire in creation order
// and every dependent is marked aborted before any listener runs.
AbortSignal.any=function(signals){
  if(!signals||typeof signals[Symbol.iterator]!=='function')throw new TypeError('Argument must be iterable');
  var list=Array.from(signals),result=new AbortSignal(),sources=[];
  list.forEach(function(s){if(!s||typeof s.aborted!=='boolean'||typeof s.addEventListener!=='function')throw new TypeError('Expected AbortSignal');});
  for(var i=0;i<list.length;i++){if(list[i].aborted){result._abort(list[i].reason);return result;}}
  list.forEach(function(s){(s._sources||[s]).forEach(function(x){if(sources.indexOf(x)<0)sources.push(x);});});
  result._sources=sources;
  sources.forEach(function(source){
    if(source._dependents){source._dependents.push(result);return;}
    // A signal from another implementation can only be observed through its events.
    source.addEventListener('abort',function(){result._abort(source.reason);},{once:true});
  });
  return result;
};
exports.AbortController=AbortController;exports.AbortSignal=AbortSignal;
exports.install=function(g){if(!g.AbortController)g.AbortController=AbortController;if(!g.AbortSignal)g.AbortSignal=AbortSignal;};
exports.detect=function(g){return !!(g.AbortController&&g.AbortSignal&&g.AbortSignal.abort&&g.AbortSignal.any&&g.AbortSignal.timeout);};
})(module, module.exports);

export default module.exports;
export const { AbortController, AbortSignal, detect, install } = module.exports;
