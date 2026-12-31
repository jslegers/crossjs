/** Explicitly unavailable Node VM context and code-execution APIs for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export class Script { constructor() { throw unavailable('Script'); } }
export class SourceTextModule { constructor() { throw unavailable('SourceTextModule'); } }
export class SyntheticModule { constructor() { throw unavailable('SyntheticModule'); } }
export const createContext = unsupported('createContext');
export const isContext = unsupported('isContext');
export const runInContext = unsupported('runInContext');
export const runInNewContext = unsupported('runInNewContext');
export const runInThisContext = unsupported('runInThisContext');
export const compileFunction = unsupported('compileFunction');
export const measureMemory = unsupported('measureMemory');
export const constants = Object.freeze({});
const api = { Script, SourceTextModule, SyntheticModule, createContext, isContext, runInContext,
  runInNewContext, runInThisContext, compileFunction, measureMemory, constants };
export default api;
