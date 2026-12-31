'use strict';
var assert = require('assert');
var crossjs = require('../../index.cjs');

describe('CrossJS core', function () {
  it('detects native features without throwing', function () {
    assert.strictEqual(typeof crossjs.detect(), 'object');
  });
  it('installs selected polyfills into an isolated realm-like object', function () {
    function FakeArray() {}
    FakeArray.prototype = {};
    var realm = { Array: FakeArray, Object: Object, String: String, Promise: Promise };
    crossjs.install({ global: realm, features: ['es.array.at'] });
    assert.strictEqual(typeof realm.Array.prototype.at, 'function');
    assert.strictEqual(realm.Array.prototype.at.call([10, 20], -1), 20);
  });
  it('rejects unknown feature names', function () {
    assert.throws(function () { crossjs.install({ features: ['not.real'] }); }, /Unknown CrossJS feature/);
  });
  it('exposes capability information', function () {
    assert.ok(crossjs.capabilities().native);
  });
});
