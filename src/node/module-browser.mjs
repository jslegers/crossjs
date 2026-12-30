/** Explicitly unavailable Node module-loader APIs for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export class Module { constructor() { throw unavailable('Module'); } }
export class SourceMap { constructor() { throw unavailable('SourceMap'); } }
export const createRequire = unsupported('createRequire');
export const isBuiltin = unsupported('isBuiltin');
export const register = unsupported('register');
export const registerHooks = unsupported('registerHooks');
export const syncBuiltinESMExports = unsupported('syncBuiltinESMExports');
export const findSourceMap = unsupported('findSourceMap');
export const stripTypeScriptTypes = unsupported('stripTypeScriptTypes');
export const runMain = unsupported('runMain');
export const builtinModules = Object.freeze([]);
export const constants = Object.freeze({});
const api = { Module, SourceMap, createRequire, isBuiltin, register, registerHooks,
  syncBuiltinESMExports, findSourceMap, stripTypeScriptTypes, runMain, builtinModules, constants };
export default api;
