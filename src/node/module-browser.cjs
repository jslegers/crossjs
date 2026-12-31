/** Explicitly unavailable Node module-loader APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
class Module { constructor() { throw unavailable('Module'); } }
class SourceMap { constructor() { throw unavailable('SourceMap'); } }
module.exports = { Module, SourceMap, createRequire: unsupported('createRequire'),
  isBuiltin: unsupported('isBuiltin'), register: unsupported('register'),
  registerHooks: unsupported('registerHooks'), syncBuiltinESMExports: unsupported('syncBuiltinESMExports'),
  findSourceMap: unsupported('findSourceMap'), stripTypeScriptTypes: unsupported('stripTypeScriptTypes'),
  runMain: unsupported('runMain'), builtinModules: Object.freeze([]), constants: Object.freeze({}) };
