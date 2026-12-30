// GENERATED from src/node/events.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Node-compatible EventEmitter adapter. Native Node semantics are used in
 * Node.js; browsers and workers receive a compatible core fallback.
 * @module node.events
 * @publicApi
 */
'use strict';
var Native = null;
try { if (typeof process !== 'undefined' && process.versions && process.versions.node) Native = require('node:events').EventEmitter; } catch (_) {}
function Fallback(options) {
  options = options || {};
  this._events = Object.create(null);
  this._maxListeners = Fallback.defaultMaxListeners;
  this._captureRejections = options.captureRejections === true;
}
Fallback.defaultMaxListeners = 10;
Fallback.prototype._list = function (name, create) {
  var key = typeof name === 'symbol' ? name : String(name);
  if (!Object.prototype.hasOwnProperty.call(this._events, key) && create) this._events[key] = [];
  return this._events[key];
};
Fallback.prototype._add = function (name, listener, prepend) {
  if (typeof listener !== 'function') throw new TypeError('The listener must be a function');
  if (name !== 'newListener') this.emit('newListener', name, listener.listener || listener);
  var list = this._list(name, true);
  if (prepend) list.unshift(listener); else list.push(listener);
  var max = this._maxListeners;
  if (max > 0 && list.length > max && !list.warned) {
    list.warned = true;
    var warning = new Error('Possible EventEmitter memory leak detected. ' + list.length + ' ' + String(name) + ' listeners added.');
    warning.name = 'MaxListenersExceededWarning'; warning.emitter = this; warning.type = name; warning.count = list.length;
    if (typeof process !== 'undefined' && process.emitWarning) process.emitWarning(warning);
    else if (typeof console !== 'undefined' && console.warn) console.warn(warning);
  }
  return this;
};
Fallback.prototype.on = Fallback.prototype.addListener = function (name, fn) { return this._add(name, fn, false); };
Fallback.prototype.prependListener = function (name, fn) { return this._add(name, fn, true); };
Fallback.prototype._once = function (name, fn, prepend) {
  if (typeof fn !== 'function') throw new TypeError('The listener must be a function');
  var emitter = this, fired = false;
  function wrapped() { if (fired) return; fired = true; emitter.removeListener(name, wrapped); return fn.apply(emitter, arguments); }
  wrapped.listener = fn;
  return prepend ? this.prependListener(name, wrapped) : this.on(name, wrapped);
};
Fallback.prototype.once = function (name, fn) { return this._once(name, fn, false); };
Fallback.prototype.prependOnceListener = function (name, fn) { return this._once(name, fn, true); };
Fallback.prototype.emit = function (name) {
  var list = this._list(name, false), args = Array.prototype.slice.call(arguments, 1);
  if (!list || !list.length) { if (name === 'error') throw (args[0] instanceof Error ? args[0] : new Error('Unhandled error event')); return false; }
  list.slice().forEach(function (listener) {
    var result = listener.apply(this, args);
    if (this._captureRejections && result && typeof result.then === 'function') result.then(undefined, function (error) { this.emit('error', error); }.bind(this));
  }, this);
  return true;
};
Fallback.prototype.removeListener = function (name, fn) {
  var list = this._list(name, false);
  if (!list) return this;
  for (var i = list.length - 1; i >= 0; i--) if (list[i] === fn || list[i].listener === fn) {
    var removed = list.splice(i, 1)[0];
    if (!list.length) delete this._events[typeof name === 'symbol' ? name : String(name)];
    if (name !== 'removeListener') this.emit('removeListener', name, removed.listener || removed);
    break;
  }
  return this;
};
Fallback.prototype.off = Fallback.prototype.removeListener;
Fallback.prototype.removeAllListeners = function (name) {
  var self = this;
  if (name === undefined) { this.eventNames().forEach(function (key) { self.removeAllListeners(key); }); return this; }
  var list = this._list(name, false);
  if (list) list.slice().reverse().forEach(function (fn) { self.removeListener(name, fn); });
  return this;
};
Fallback.prototype.listeners = function (name) { return (this._list(name, false) || []).map(function (fn) { return fn.listener || fn; }); };
Fallback.prototype.rawListeners = function (name) { return (this._list(name, false) || []).slice(); };
Fallback.prototype.listenerCount = function (name, fn) {
  var list = this._list(name, false) || [];
  return fn ? list.filter(function (item) { return item === fn || item.listener === fn; }).length : list.length;
};
Fallback.prototype.eventNames = function () { return typeof Reflect === 'object' ? Reflect.ownKeys(this._events) : Object.keys(this._events); };
Fallback.prototype.setMaxListeners = function (n) {
  if (typeof n !== 'number' || n < 0 || !Number.isFinite(n)) throw new RangeError('The value of "n" is out of range. It must be a non-negative number.');
  this._maxListeners = n; return this;
};
Fallback.prototype.getMaxListeners = function () { return this._maxListeners; };
Fallback.prototype.defineEvent = function (name) { this._list(name, true); return this; };
Fallback.prototype.defineEvents = function (names) { for (var i = 0; i < names.length; i++) this.defineEvent(names[i]); return this; };
Fallback.prototype.getListeners = function (name) {
  if (!(name instanceof RegExp)) return this.listeners(name);
  var result = Object.create(null), names = this.eventNames();
  for (var i = 0; i < names.length; i++) { name.lastIndex = 0; if (name.test(String(names[i]))) result[names[i]] = this.listeners(names[i]); }
  return result;
};
Fallback.prototype.addListeners = function (name, listeners) {
  if (name && typeof name === 'object' && !(name instanceof RegExp)) { var keys = Object.keys(name); for (var i = 0; i < keys.length; i++) this.addListeners(keys[i], name[keys[i]]); return this; }
  var list = Array.isArray(listeners) ? listeners : [listeners]; for (var j = 0; j < list.length; j++) this.on(name, list[j]); return this;
};
Fallback.prototype.removeListeners = function (name, listeners) {
  if (name && typeof name === 'object' && !(name instanceof RegExp)) { var keys = Object.keys(name); for (var i = 0; i < keys.length; i++) this.removeListeners(keys[i], name[keys[i]]); return this; }
  var list = Array.isArray(listeners) ? listeners : [listeners]; for (var j = 0; j < list.length; j++) this.removeListener(name, list[j]); return this;
};
Fallback.prototype.emitEvent = function (name, args) {
  if (name instanceof RegExp) { var names = this.eventNames(); for (var i = 0; i < names.length; i++) { name.lastIndex = 0; if (name.test(String(names[i]))) this.emit.apply(this, [names[i]].concat(args || [])); } return this; }
  this.emit.apply(this, [name].concat(args || [])); return this;
};
function EventEmitter(options) {
  if (!(this instanceof EventEmitter)) return new EventEmitter(options);
  if (Native) return Reflect.construct(Native, [options], EventEmitter);
  Fallback.call(this, options);
}
EventEmitter.prototype = Object.create(Native ? Native.prototype : Fallback.prototype);
EventEmitter.prototype.constructor = EventEmitter;
if (Native) Object.setPrototypeOf(EventEmitter, Native);
EventEmitter.createFallback = function (options) { return new Fallback(options); };
EventEmitter.EventEmitter = EventEmitter;
module.exports = EventEmitter;
})(module, module.exports);

export default module.exports;
export const EventEmitter = module.exports;
