// GENERATED from src/polyfills/node/events.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * EventEmitter compatibility subset.
 *
 * Exports an EventEmitter class with listener registration, once, prepend, removal and event inspection methods.
 * @module node.events
 * @publicApi
 */

function EventEmitter() { if (!(this instanceof EventEmitter)) return new EventEmitter(); this._events = Object.create(null); this._maxListeners = EventEmitter.defaultMaxListeners; }
EventEmitter.defaultMaxListeners = 10;
// Symbols stay distinct keys; String() would merge symbols with equal descriptions.
function toKey(name) { return typeof name === 'symbol' ? name : String(name); }
EventEmitter.prototype._list = function (name, create) { var key = toKey(name); if (!this._events[key] && create) this._events[key] = []; return this._events[key]; };
EventEmitter.prototype.on = EventEmitter.prototype.addListener = function (name, fn) { if (typeof fn !== 'function') throw new TypeError('The listener must be a function'); var a=this._list(name,true); a.push(fn); if (this._maxListeners > 0 && a.length > this._maxListeners && typeof console !== 'undefined' && console.warn) console.warn('Possible EventEmitter memory leak detected.'); return this; };
EventEmitter.prototype.prependListener = function (name, fn) { if(typeof fn!=='function') throw new TypeError('The listener must be a function'); this._list(name,true).unshift(fn); return this; };
EventEmitter.prototype.once = function (name, fn) { return this._once(name,fn,false); };
EventEmitter.prototype.prependOnceListener = function (name, fn) { return this._once(name,fn,true); };
EventEmitter.prototype._once = function(name,fn,prepend) { if(typeof fn!=='function') throw new TypeError('The listener must be a function'); var self=this, fired=false; function wrap(){ if(fired)return; fired=true; self.removeListener(name,wrap); return fn.apply(self,arguments); } wrap.listener=fn; return prepend?this.prependListener(name,wrap):this.on(name,wrap); };
EventEmitter.prototype.emit = function (name) {
  var a = this._events[toKey(name)], n = arguments.length, args = new Array(n > 1 ? n - 1 : 0);
  for (var i = 1; i < n; i++) args[i - 1] = arguments[i];
  if (!a || !a.length) { if (name === 'error') throw (args[0] instanceof Error ? args[0] : new Error('Unhandled error event')); return false; }
  // A single listener needs no defensive copy.
  if (a.length === 1) a[0].apply(this, args);
  else { var copy = a.slice(); for (var j = 0; j < copy.length; j++) copy[j].apply(this, args); }
  return true;
};
EventEmitter.prototype.removeListener = function(name,fn){ var a=this._list(name,false); if(!a)return this; for(var i=a.length-1;i>=0;i--) if(a[i]===fn||a[i].listener===fn){var removed=a.splice(i,1)[0];if(!a.length)delete this._events[toKey(name)];this.emit('removeListener',name,removed.listener||removed);break;} return this; };
EventEmitter.prototype.off=EventEmitter.prototype.removeListener;
EventEmitter.prototype.removeAllListeners=function(name){var self=this;if(name===undefined){this.eventNames().forEach(function(k){self.removeAllListeners(k);});return this;} var a=this._list(name,false); if(a) a.slice().reverse().forEach(function(fn){self.removeListener(name,fn);}); return this;};
EventEmitter.prototype.listeners=function(n){return (this._list(n,false)||[]).map(function(f){return f.listener||f;});};
EventEmitter.prototype.rawListeners=function(n){return (this._list(n,false)||[]).slice();};
EventEmitter.prototype.listenerCount=function(n,fn){var a=this._list(n,false)||[];return fn?a.filter(function(f){return f===fn||f.listener===fn;}).length:a.length;};
EventEmitter.listenerCount=function(e,n){return e.listenerCount(n);};
EventEmitter.prototype.eventNames=function(){return typeof Reflect==='object'?Reflect.ownKeys(this._events):Object.keys(this._events);};
EventEmitter.prototype.setMaxListeners=function(n){if(typeof n!=='number'||n<0||!isFinite(n))throw new RangeError('max listeners must be a non-negative number');this._maxListeners=n;return this;};
EventEmitter.prototype.getMaxListeners=function(){return this._maxListeners;};
EventEmitter.prototype.listenersCount=EventEmitter.prototype.listenerCount;
module.exports=EventEmitter;
})(module, module.exports);

export default module.exports;
export const EventEmitter = module.exports;
