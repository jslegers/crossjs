'use strict';
var assert = require('assert');
var EventEmitter = require('../../src/polyfills/node/events.cjs');

describe('EventEmitter compatibility subset', function () {
  it('emits arguments and supports once', function () {
    var emitter = new EventEmitter();
    var calls = 0;
    emitter.once('data', function (value) { calls += value; });
    emitter.emit('data', 2);
    emitter.emit('data', 2);
    assert.strictEqual(calls, 2);
  });
});
