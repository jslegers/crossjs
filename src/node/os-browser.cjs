/**
 * Constrained OS metadata fallback for browser and worker builds.
 * Values that require operating-system access are explicit neutral sentinels.
 * @module node.os-browser
 */
'use strict';
var api = {
  EOL: '\n',
  constants: {},
  arch: function () { return 'unknown'; },
  platform: function () { return 'browser'; },
  type: function () { return 'Browser'; },
  release: function () { return ''; },
  hostname: function () { return ''; },
  homedir: function () { return '/'; },
  tmpdir: function () { return '/tmp'; },
  cpus: function () { return []; },
  totalmem: function () { return 0; },
  freemem: function () { return 0; },
  uptime: function () { return 0; },
  loadavg: function () { return [0, 0, 0]; },
  networkInterfaces: function () { return {}; },
  endianness: function () {
    var bytes = new Uint8Array(new Uint32Array([0x0a0b0c0d]).buffer);
    return bytes[0] === 0x0d ? 'LE' : 'BE';
  }
};
module.exports = api;
