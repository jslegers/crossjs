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
  it('does not interpret listener return values as removal instructions', function () {
    var emitter = new EventEmitter(), calls = 0;
    emitter.on('tick', function () { calls++; return true; });
    emitter.emit('tick'); emitter.emit('tick');
    assert.strictEqual(calls, 2);
    assert.strictEqual(emitter.listenerCount('tick'), 1);
  });
  it('emits listener lifecycle events and captures rejected promises when requested', async function () {
    var emitter = EventEmitter.createFallback({ captureRejections: true });
    var added = [], removed = [], errors = [];
    emitter.on('newListener', function (name, listener) { if (name === 'work') added.push(listener); });
    emitter.on('removeListener', function (name, listener) { if (name === 'work') removed.push(listener); });
    function work() { return Promise.reject(new Error('async failure')); }
    emitter.on('work', work);
    emitter.on('error', function (error) { errors.push(error.message); });
    emitter.emit('work');
    emitter.removeListener('work', work);
    await new Promise(function (resolve) { setTimeout(resolve, 0); });
    assert.deepStrictEqual(added, [work]);
    assert.deepStrictEqual(removed, [work]);
    assert.deepStrictEqual(errors, ['async failure']);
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
