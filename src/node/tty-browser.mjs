/**
 * Explicitly unavailable terminal device APIs for browser and worker runtimes.
 * @module node.tty-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function ttyUnavailable() { throw unavailable(name); }; }
export class ReadStream { constructor() { throw unavailable('ReadStream'); } }
export class WriteStream { constructor() { throw unavailable('WriteStream'); } }
export const isatty = unsupported('isatty');
export const getColorDepth = unsupported('getColorDepth');
export const hasColors = unsupported('hasColors');
export const emitKeypressEvents = unsupported('emitKeypressEvents');
const api = { ReadStream, WriteStream, isatty, getColorDepth, hasColors, emitKeypressEvents };
export default api;
