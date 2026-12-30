/**
 * Explicitly unavailable terminal REPL APIs for browser and worker runtimes.
 * @module node.repl-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function replUnavailable() { throw unavailable(name); }; }
export class REPLServer { constructor() { throw unavailable('REPLServer'); } }
export class Recoverable { constructor() { throw unavailable('Recoverable'); } }
export const start = unsupported('start');
export const writer = unsupported('writer');
export const builtinModules = Object.freeze([]);
const api = { REPLServer, Recoverable, start, writer, builtinModules };
export default api;
