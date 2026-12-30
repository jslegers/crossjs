'use strict';
var assert = require('assert');
var nativeOs = require('node:os');
var os = require('../../src/node/os.cjs');

describe('node.os native passthrough', function () {
  it('returns the native os module unchanged', function () {
    assert.strictEqual(os, nativeOs);
  });
  it('exposes native host facts without synthetic substitutions', function () {
    ['arch', 'cpus', 'endianness', 'EOL', 'freemem', 'homedir', 'hostname',
      'loadavg', 'networkInterfaces', 'platform', 'release', 'tmpdir',
      'totalmem', 'type', 'uptime', 'userInfo', 'version'].forEach(function (key) {
      assert.strictEqual(os[key], nativeOs[key]);
    });
    var cpus = os.cpus();
    assert.ok(Array.isArray(cpus));
    if (cpus.length) assert.deepStrictEqual(Object.keys(cpus[0]).sort(), ['model', 'speed', 'times']);
    assert.strictEqual(os.platform(), process.platform);
    assert.strictEqual(os.arch(), process.arch);
  });
});
