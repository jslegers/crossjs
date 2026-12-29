// GENERATED from src/polyfills/node/readline.cjs by scripts/generate-esm.cjs. Do not edit.
import __events from './events.mjs';
import __string_decoder from './string-decoder.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Node.js readline compatibility subset.
 *
 * Provides line-oriented input, prompt/question helpers and async iteration.
 * Terminal key bindings, cursor editing, completers and full TTY behavior are
 * intentionally outside this implementation.
 * @module node.readline
 * @publicApi
 */
var EventEmitter = __events;
var StringDecoder = __string_decoder.StringDecoder;

function Interface(options) {
  if (!(this instanceof Interface)) return new Interface(options);
  EventEmitter.call(this);
  if (!options || !options.input) throw new TypeError('input stream is required');
  this.input = options.input;
  this.output = options.output || null;
  this.terminal = !!options.terminal;
  this.crlfDelay = options.crlfDelay === Infinity ? Infinity : Math.max(0, Number(options.crlfDelay) || 100);
  this.historySize = Math.max(0, Number(options.historySize) || 0);
  this.history = [];
  this._prompt = options.prompt == null ? '> ' : String(options.prompt);
  this._decoder = new StringDecoder(options.encoding || 'utf8');
  this._line = '';
  this._skipLF = false;
  this._closed = false;
  this.closed = false;
  this._paused = false;
  this._queue = [];
  this._iteratorActive = false;
  this._waiters = [];
  this._question = [];
  this._inputHandlers = null;
  this._attach();
}
Interface.prototype = Object.create(EventEmitter.prototype);
Interface.prototype.constructor = Interface;
Interface.prototype._attach = function () {
  var self = this, input = this.input;
  if (input && typeof input.on === 'function') {
    var data = function (chunk) { self._consume(chunk); };
    var end = function () { self._finish(); };
    var error = function (err) { self._fail(err); };
    var close = function () { self._finish(); };
    input.on('data', data); input.once ? input.once('end', end) : input.on('end', end);
    input.once ? input.once('close', close) : input.on('close', close);
    input.once ? input.once('error', error) : input.on('error', error);
    this._inputHandlers = { data: data, end: end, error: error, close: close };
    if (typeof input.resume === 'function') input.resume();
    return;
  }
  if (input && typeof input.getReader === 'function') {
    (async function () {
      var reader = input.getReader();
      try { while (true) { var item = await reader.read(); if (item.done) break; self._consume(item.value); } self._finish(); }
      catch (error) { self._fail(error); }
      finally { try { reader.releaseLock(); } catch (_) {} }
    })();
    return;
  }
  if (input && typeof Symbol === 'function' && Symbol.asyncIterator && input[Symbol.asyncIterator]) {
    (async function () { try { for await (var chunk of input) self._consume(chunk); self._finish(); } catch (error) { self._fail(error); } })();
    return;
  }
  throw new TypeError('input must be a readable or async-iterable stream');
};
Interface.prototype._decode = function (chunk) {
  if (typeof chunk === 'string') return chunk;
  if (chunk && typeof chunk.length === 'number') return this._decoder.write(chunk);
  return String(chunk);
};
Interface.prototype._consume = function (chunk) {
  if (this._closed || this._paused) return;
  var text = this._decode(chunk);
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (this._skipLF) { this._skipLF = false; if (ch === '\n') continue; }
    if (ch === '\r') { this._emitLine(); this._skipLF = true; }
    else if (ch === '\n') this._emitLine();
    else this._line += ch;
  }
};
Interface.prototype._emitLine = function () {
  var line = this._line; this._line = '';
  if (this.historySize && line) {
    var old = this.history.indexOf(line); if (old !== -1) this.history.splice(old, 1);
    this.history.unshift(line); if (this.history.length > this.historySize) this.history.length = this.historySize;
  }
  var question = this._question.shift();
  if (question) question(line);
  if (this._waiters.length) this._waiters.shift()({ value: line, done: false });
  else if (this._iteratorActive) this._queue.push(line);
  this.emit('line', line);
};
Interface.prototype._finish = function () {
  if (this._closed) return;
  var tail = this._decoder.end();
  if (tail) this._consume(tail);
  if (this._line.length) this._emitLine();
  this.close();
};
Interface.prototype._fail = function (error) {
  if (this._closed) return;
  this._error = error instanceof Error ? error : new Error(String(error));
  var waiters = this._waiters.splice(0); waiters.forEach(function (resolve) { resolve({ error: this._error }); }, this);
  this.emit('error', this._error);
  this.close();
};
Interface.prototype._write = function (value) {
  if (this.output && typeof this.output.write === 'function') this.output.write(String(value));
};
Interface.prototype.setPrompt = function (prompt) { this._prompt = String(prompt); };
Interface.prototype.getPrompt = function () { return this._prompt; };
Interface.prototype.prompt = function () { this._write(this._prompt); };
Interface.prototype.write = function (data) { this._consume(data); };
Interface.prototype.question = function (query, options, callback) {
  if (typeof options === 'function') { callback = options; options = undefined; }
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  if (this._closed) throw new Error('Interface is closed');
  var self = this, signal = options && options.signal, wrapped = callback, abort;
  if (signal && signal.aborted) return;
  if (signal && signal.addEventListener) {
    wrapped = function (answer) { signal.removeEventListener('abort', abort); callback(answer); };
    wrapped._onClose = function () { signal.removeEventListener('abort', abort); };
    abort = function () {
      var index = self._question.indexOf(wrapped);
      if (index !== -1) self._question.splice(index, 1);
      /* Cancellation removes the pending question without invoking its callback. */
    };
    signal.addEventListener('abort', abort, { once: true });
  }
  this._write(query); this._question.push(wrapped);
};
Interface.prototype.pause = function () {
  if (!this._closed && !this._paused) { this._paused = true; if (this.input && this.input.pause) this.input.pause(); this.emit('pause'); }
  return this;
};
Interface.prototype.resume = function () {
  if (!this._closed && this._paused) { this._paused = false; if (this.input && this.input.resume) this.input.resume(); this.emit('resume'); }
  return this;
};
Interface.prototype.close = function () {
  if (this._closed) return;
  this._closed = true;
  this.closed = true;
  if (this._inputHandlers && this.input) {
    var h = this._inputHandlers;
    var remove = this.input.removeListener || this.input.off;
    if (remove) { remove.call(this.input, 'data', h.data); remove.call(this.input, 'end', h.end); remove.call(this.input, 'error', h.error); remove.call(this.input, 'close', h.close); }
    this._inputHandlers = null;
  }
  var pending = this._question.splice(0);
  pending.forEach(function (callback) { if (typeof callback._onClose === 'function') callback._onClose(new Error('Interface closed')); });
  var waiters = this._waiters.splice(0); waiters.forEach(function (resolve) { resolve({ value: undefined, done: true }); });
  this.emit('close');
};
Interface.prototype[Symbol.asyncIterator] = function () {
  var self = this;
  self._iteratorActive = true;
  return {
    next: function () {
      if (self._queue.length) return Promise.resolve({ value: self._queue.shift(), done: false });
      if (self._error) return Promise.reject(self._error);
      if (self._closed) return Promise.resolve({ value: undefined, done: true });
      return new Promise(function (resolve) { self._waiters.push(resolve); }).then(function (item) {
        if (item && item.error) throw item.error;
        return item;
      });
    },
    return: function () { self.close(); return Promise.resolve({ value: undefined, done: true }); },
    [Symbol.asyncIterator]: function () { return this; }
  };
};
function createInterface(options, output, completer, terminal) {
  if (arguments.length > 1 || !options || !options.input) options = { input: options, output: output, completer: completer, terminal: terminal };
  return new Interface(options);
}
function PromiseInterface(options) { Interface.call(this, options); }
PromiseInterface.prototype = Object.create(Interface.prototype);
PromiseInterface.prototype.constructor = PromiseInterface;
PromiseInterface.prototype.question = function (query, options) {
  var self = this;
  options = options || {};
  if (self._closed) return Promise.reject(new Error('Interface is closed'));
  return new Promise(function (resolve, reject) {
    var signal = options.signal, abort;
    if (signal && signal.aborted) { reject(signal.reason || new Error('The operation was aborted')); return; }
    abort = function () {
      var index = self._question.indexOf(done);
      if (index !== -1) self._question.splice(index, 1);
      reject(signal.reason || new Error('The operation was aborted'));
    };
    function done(answer) {
      if (signal && abort) signal.removeEventListener('abort', abort);
      resolve(answer);
    }
    done._onClose = function (error) {
      if (signal && abort) signal.removeEventListener('abort', abort);
      reject(error);
    };
    if (signal && signal.addEventListener) signal.addEventListener('abort', abort, { once: true });
    self._write(query); self._question.push(done);
  });
};
function createPromiseInterface(options) { return new PromiseInterface(options); }
var promises = { Interface: PromiseInterface, createInterface: createPromiseInterface };
module.exports = { Interface: Interface, createInterface: createInterface, promises: promises };
})(module, module.exports);

export default module.exports;
export const { Interface, createInterface, promises } = module.exports;
