// GENERATED from src/node/events.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Node-compatible EventEmitter adapter.
 *
 * Provides Node-style listener ordering, one-shot listeners, error handling,
 * listener lifecycle events, max-listener warnings and inspection methods.
 * Additional legacy bulk-listener helpers are retained for compatibility.
 * @module node.events
 * @publicApi
 */
function EventEmitter(options) {
  if (!(this instanceof EventEmitter)) return new EventEmitter(options);
  options = options || {};
  this._events = Object.create(null);
  this._maxListeners = EventEmitter.defaultMaxListeners;
  this._captureRejections = options.captureRejections === true;
}
EventEmitter.defaultMaxListeners = 10;
function keyOf(name) { return typeof name === 'symbol' ? name : String(name); }
EventEmitter.prototype._list = function (name, create) {
  var key = keyOf(name);
  if (!Object.prototype.hasOwnProperty.call(this._events, key) && create) this._events[key] = [];
  return this._events[key];
};
EventEmitter.prototype._add = function (name, listener, prepend) {
  if (typeof listener !== 'function') throw new TypeError('The listener must be a function');
  if (name !== 'newListener') this.emit('newListener', name, listener.listener || listener);
  var list = this._list(name, true);
  if (prepend) list.unshift(listener); else list.push(listener);
  var max = this._maxListeners;
  if (max > 0 && list.length > max && !list.warned) {
    list.warned = true;
    var warning = new Error('Possible EventEmitter memory leak detected. ' + list.length + ' ' + String(name) + ' listeners added.');
    warning.name = 'MaxListenersExceededWarning'; warning.emitter = this; warning.type = name; warning.count = list.length;
    if (typeof process !== 'undefined' && typeof process.emitWarning === 'function') process.emitWarning(warning);
    else if (typeof console !== 'undefined' && typeof console.warn === 'function') console.warn(warning);
  }
  return this;
};
EventEmitter.prototype.on = EventEmitter.prototype.addListener = function (name, fn) { return this._add(name, fn, false); };
EventEmitter.prototype.prependListener = function (name, fn) { return this._add(name, fn, true); };
EventEmitter.prototype._once = function (name, fn, prepend) {
  if (typeof fn !== 'function') throw new TypeError('The listener must be a function');
  var emitter = this, fired = false;
  function wrapped() { if (fired) return; fired = true; emitter.removeListener(name, wrapped); return fn.apply(emitter, arguments); }
  wrapped.listener = fn;
  return prepend ? this.prependListener(name, wrapped) : this.on(name, wrapped);
};
EventEmitter.prototype.once = function (name, fn) { return this._once(name, fn, false); };
EventEmitter.prototype.prependOnceListener = function (name, fn) { return this._once(name, fn, true); };
EventEmitter.prototype.emit = function (name) {
  var list = this._list(name, false), args = Array.prototype.slice.call(arguments, 1);
  if (name === 'error' && EventEmitter.errorMonitor) {
    var monitors = this._list(EventEmitter.errorMonitor, false);
    if (monitors) monitors.slice().forEach(function (listener) { listener.apply(this, args); }, this);
  }
  if (!list || !list.length) {
    if (name === 'error') throw (args[0] instanceof Error ? args[0] : new Error('Unhandled error event'));
    return false;
  }
  var snapshot = list.slice();
  for (var i = 0; i < snapshot.length; i++) {
    var result = snapshot[i].apply(this, args);
    if (this._captureRejections && name !== 'error' && result && typeof result.then === 'function') {
      (function (emitter, eventName, promise) {
        promise.then(undefined, function (error) {
          var symbol = typeof Symbol === 'function' && Symbol.for ? Symbol.for('nodejs.rejection') : null;
          if (symbol && typeof emitter[symbol] === 'function') emitter[symbol](error, eventName);
          else emitter.emit('error', error);
        });
      })(this, name, result);
    }
  }
  return true;
};
EventEmitter.prototype.removeListener = function (name, fn) {
  var list = this._list(name, false);
  if (!list) return this;
  for (var i = list.length - 1; i >= 0; i--) if (list[i] === fn || list[i].listener === fn) {
    var removed = list.splice(i, 1)[0];
    if (!list.length) delete this._events[keyOf(name)];
    if (name !== 'removeListener') this.emit('removeListener', name, removed.listener || removed);
    break;
  }
  return this;
};
EventEmitter.prototype.off = EventEmitter.prototype.removeListener;
EventEmitter.prototype.removeAllListeners = function (name) {
  var self = this;
  if (name === undefined) { this.eventNames().forEach(function (key) { self.removeAllListeners(key); }); return this; }
  var list = this._list(name, false);
  if (list) list.slice().reverse().forEach(function (fn) { self.removeListener(name, fn); });
  return this;
};
EventEmitter.prototype.listeners = function (name) { return (this._list(name, false) || []).map(function (fn) { return fn.listener || fn; }); };
EventEmitter.prototype.rawListeners = function (name) { return (this._list(name, false) || []).slice(); };
EventEmitter.prototype.listenerCount = function (name, fn) {
  var list = this._list(name, false) || [];
  return fn ? list.filter(function (item) { return item === fn || item.listener === fn; }).length : list.length;
};
EventEmitter.listenerCount = function (emitter, name) { return emitter.listenerCount(name); };
EventEmitter.prototype.eventNames = function () { return typeof Reflect === 'object' ? Reflect.ownKeys(this._events) : Object.keys(this._events); };
EventEmitter.prototype.setMaxListeners = function (n) {
  if (typeof n !== 'number' || n < 0 || !Number.isFinite(n)) throw new RangeError('The value of "n" is out of range. It must be a non-negative number.');
  this._maxListeners = n; return this;
};
EventEmitter.prototype.getMaxListeners = function () { return this._maxListeners; };
EventEmitter.getEventListeners = function (emitter, name) { return emitter.listeners(name); };
EventEmitter.getMaxListeners = function (emitter) { return emitter.getMaxListeners(); };
EventEmitter.setMaxListeners = function (n) {
  if (typeof n !== 'number' || n < 0 || !Number.isFinite(n)) throw new RangeError('The value of "n" is out of range. It must be a non-negative number.');
  EventEmitter.defaultMaxListeners = n;
};
EventEmitter.errorMonitor = typeof Symbol === 'function' ? Symbol.for('events.errorMonitor') : undefined;
EventEmitter.captureRejectionSymbol = typeof Symbol === 'function' ? Symbol.for('nodejs.rejection') : undefined;
EventEmitter.prototype.defineEvent = function (name) { this._list(name, true); return this; };
EventEmitter.prototype.defineEvents = function (names) { for (var i = 0; i < names.length; i++) this.defineEvent(names[i]); return this; };
EventEmitter.prototype.getListeners = function (name) {
  if (!(name instanceof RegExp)) return this.listeners(name);
  var result = Object.create(null), names = this.eventNames();
  for (var i = 0; i < names.length; i++) { name.lastIndex = 0; if (name.test(String(names[i]))) result[names[i]] = this.listeners(names[i]); }
  return result;
};
EventEmitter.prototype.addListeners = function (name, listeners) {
  if (name && typeof name === 'object' && !(name instanceof RegExp)) { var keys = Object.keys(name); for (var i = 0; i < keys.length; i++) this.addListeners(keys[i], name[keys[i]]); return this; }
  var list = Array.isArray(listeners) ? listeners : [listeners]; for (var j = 0; j < list.length; j++) this.on(name, list[j]); return this;
};
EventEmitter.prototype.removeListeners = function (name, listeners) {
  if (name && typeof name === 'object' && !(name instanceof RegExp)) { var keys = Object.keys(name); for (var i = 0; i < keys.length; i++) this.removeListeners(keys[i], name[keys[i]]); return this; }
  var list = Array.isArray(listeners) ? listeners : [listeners]; for (var j = 0; j < list.length; j++) this.removeListener(name, list[j]); return this;
};
EventEmitter.prototype.emitEvent = function (name, args) {
  if (name instanceof RegExp) { var names = this.eventNames(); for (var i = 0; i < names.length; i++) { name.lastIndex = 0; if (name.test(String(names[i]))) this.emit.apply(this, [names[i]].concat(args || [])); } return this; }
  this.emit.apply(this, [name].concat(args || [])); return this;
};
EventEmitter.createFallback = function (options) { return new EventEmitter(options); };
EventEmitter.EventEmitter = EventEmitter;
module.exports = EventEmitter;
})(module, module.exports);

export default module.exports;
export const EventEmitter = module.exports;
