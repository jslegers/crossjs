/**
 * Explicitly unavailable terminal REPL APIs for browser and worker runtimes.
 * @module node.repl-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function replUnavailable() { throw unavailable(name); }; }
class REPLServer { constructor() { throw unavailable('REPLServer'); } }
class Recoverable { constructor() { throw unavailable('Recoverable'); } }
module.exports = { REPLServer, Recoverable, start: unsupported('start'), writer: unsupported('writer'),
  builtinModules: Object.freeze([]) };
