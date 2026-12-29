'use strict';
var assert = require('assert');
var path = require('../../src/polyfills/node/path.cjs');
describe('node.path (POSIX subset)', function () {
  it('normalizes dot segments', function () { assert.strictEqual(path.normalize('/a/./b/../c'), '/a/c'); });
  it('joins and resolves', function () {
    assert.strictEqual(path.join('/a', 'b', '..', 'c'), '/a/c');
    assert.strictEqual(path.resolve('a', '../b'), '/b');
  });
  it('parses names and extensions', function () {
    assert.strictEqual(path.basename('/a/file.txt'), 'file.txt');
    assert.strictEqual(path.extname('/a/file.txt'), '.txt');
  });
  it('computes relative paths', function () { assert.strictEqual(path.relative('/a/b', '/a/c/d'), '../c/d'); });
});
