'use strict';
var assert = require('assert');
var EventEmitter = require('../../src/node/events.cjs');

describe('EventEmitter compatibility subset', function () {
  it('emits arguments and supports once', function () {
    var emitter = new EventEmitter();
    var calls = 0;
    emitter.once('data', function (value) { calls += value; });
    emitter.emit('data', 2);
    emitter.emit('data', 2);
    assert.strictEqual(calls, 2);
  });
  it('supports prepending, listener inspection and regex emission', function () {
    var emitter = new EventEmitter(), calls = [];
    function first(value) { calls.push('first:' + value); }
    function last(value) { calls.push('last:' + value); }
    emitter.defineEvents(['data:one', 'data:two']);
    emitter.on('data:one', last).prependListener('data:one', first);
    emitter.on('data:two', last);
    assert.deepStrictEqual(emitter.listeners('data:one'), [first, last]);
    emitter.emitEvent(/^data:/, ['x']);
    assert.deepStrictEqual(calls, ['first:x', 'last:x', 'last:x']);
  });
  it('supports bulk listener registration and removal', function () {
    var emitter = new EventEmitter(), calls = 0;
    function listener() { calls++; }
    emitter.addListeners({ alpha: [listener], beta: listener });
    emitter.emit('alpha'); emitter.emit('beta');
    emitter.removeListeners({ alpha: listener, beta: [listener] });
    emitter.emit('alpha'); emitter.emit('beta');
    assert.strictEqual(calls, 2);
    assert.deepStrictEqual(emitter.eventNames(), []);
  });
  it('removes listeners when they return the configured once value', function () {
    var emitter = new EventEmitter(), calls = 0;
    emitter.on('tick', function () { calls++; return true; });
    emitter.emit('tick'); emitter.emit('tick');
    assert.strictEqual(calls, 1);
    emitter.setOnceReturnValue(false).on('other', function () { calls++; return false; });
    emitter.emit('other'); emitter.emit('other');
    assert.strictEqual(calls, 2);
  });
  it('keeps listener snapshots stable while listeners remove themselves', function () {
    var emitter = new EventEmitter(), calls = [];
    function first() { calls.push('first'); emitter.removeListener('tick', second); }
    function second() { calls.push('second'); }
    emitter.on('tick', first).on('tick', second);
    emitter.emit('tick');
    assert.deepStrictEqual(calls, ['first', 'second']);
    assert.strictEqual(emitter.listenerCount('tick'), 1);
  });
});
