/**
 * Explicitly unavailable terminal device APIs for browser and worker runtimes.
 * @module node.tty-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function ttyUnavailable() { throw unavailable(name); }; }
class ReadStream { constructor() { throw unavailable('ReadStream'); } }
class WriteStream { constructor() { throw unavailable('WriteStream'); } }
module.exports = {
  ReadStream, WriteStream, isatty: unsupported('isatty'),
  getColorDepth: unsupported('getColorDepth'), hasColors: unsupported('hasColors'),
  emitKeypressEvents: unsupported('emitKeypressEvents')
};
