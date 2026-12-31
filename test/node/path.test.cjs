'use strict';
var assert = require('assert');
var nativePath = require('node:path');
var path = require('../../src/node/path.cjs');

describe('node.path native passthrough', function () {
  it('preserves the complete native path API and platform namespaces', function () {
    assert.strictEqual(path, nativePath);
    assert.strictEqual(path.posix, nativePath.posix);
    assert.strictEqual(path.win32, nativePath.win32);
    assert.strictEqual(path.sep, nativePath.sep);
    assert.strictEqual(path.delimiter, nativePath.delimiter);
  });

  it('matches native POSIX behavior for normalization, joining and resolution', function () {
    var cases = ['', '.', '..', '../a/../../b', '/a//b/../c/', '//server/share'];
    cases.forEach(function (value) {
      assert.strictEqual(path.posix.normalize(value), nativePath.posix.normalize(value));
    });
    assert.strictEqual(path.posix.join('/a', 'b', '..', 'c'), '/a/c');
    assert.strictEqual(path.posix.resolve('/a', '../b'), '/b');
    assert.strictEqual(path.posix.relative('/a/b', '/a/c/d'), '../c/d');
  });

  it('matches native POSIX parsing and formatting edge cases', function () {
    ['/a/file.txt', '.profile', 'archive.tar.gz', '/', 'a/..', 'file.'].forEach(function (value) {
      assert.deepStrictEqual(path.posix.parse(value), nativePath.posix.parse(value));
    });
    var parsed = { root: '/', dir: '/tmp', base: 'file.txt', ext: '.txt', name: 'file' };
    assert.strictEqual(path.posix.format(parsed), nativePath.posix.format(parsed));
    assert.strictEqual(path.posix.basename('/a/file.txt', '.txt'), 'file');
    assert.strictEqual(path.posix.extname('.profile'), '');
  });

  it('matches native Windows drive, UNC and mixed-separator semantics', function () {
    var samples = ['C:\\foo\\..\\bar\\', 'C:/foo/bar', '\\\\server\\share\\folder\\..', '\\foo\\bar', 'foo/bar'];
    samples.forEach(function (value) {
      assert.strictEqual(path.win32.normalize(value), nativePath.win32.normalize(value));
      assert.strictEqual(path.win32.isAbsolute(value), nativePath.win32.isAbsolute(value));
      assert.deepStrictEqual(path.win32.parse(value), nativePath.win32.parse(value));
    });
    assert.strictEqual(path.win32.join('C:\\a', 'b', '..', 'c'), nativePath.win32.join('C:\\a', 'b', '..', 'c'));
    assert.strictEqual(path.win32.relative('C:\\a\\b', 'C:\\a\\c\\d'), nativePath.win32.relative('C:\\a\\b', 'C:\\a\\c\\d'));
  });

  it('preserves native validation errors', function () {
    assert.throws(function () { path.join('a', null); }, TypeError);
    assert.throws(function () { path.basename(1); }, TypeError);
  });
});
