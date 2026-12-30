/** Explicitly unavailable Node VM context and code-execution APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
class Script { constructor() { throw unavailable('Script'); } }
class SourceTextModule { constructor() { throw unavailable('SourceTextModule'); } }
class SyntheticModule { constructor() { throw unavailable('SyntheticModule'); } }
module.exports = { Script, SourceTextModule, SyntheticModule,
  createContext: unsupported('createContext'), isContext: unsupported('isContext'),
  runInContext: unsupported('runInContext'), runInNewContext: unsupported('runInNewContext'),
  runInThisContext: unsupported('runInThisContext'), compileFunction: unsupported('compileFunction'),
  measureMemory: unsupported('measureMemory'), constants: Object.freeze({}) };
